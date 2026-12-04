
import {signal} from "@e280/strata"
import {collect, deepEqual, got, setEntries} from "@e280/stz"

import {ProfileKey} from "../types.js"
import {Profiles} from "./internal/profiles.js"
import {Bindings} from "../../../input/types.js"
import {makeControlsData} from "./internal/data.js"
import {firstPreset} from "../utils/first-preset.js"
import {Assignments} from "./internal/assignments.js"
import {Controller} from "../../../input/controller.js"
import {ControllerMeta, ControlsOptions} from "./types.js"
import {normalizeDelta, resolveDeltaProfile} from "./internal/delta.js"
import {countExpressions} from "../../../input/investigate/count-expressions.js"

export class Controls<B extends Bindings = any> {
	#data
	profiles
	assignments
	readonly presets

	#$selected

	constructor(options: ControlsOptions<B>) {
		this.#data = makeControlsData(options)
		this.profiles = new Profiles(this.#data)
		this.assignments = new Assignments(this.#data)
		this.presets = options.presets
		this.#$selected = signal<ProfileKey>(firstPreset(options.presets).key)
	}

	get on() {
		return this.#data.subby.on
	}

	get selectedProfileKey() {
		return this.#$selected.get()
	}

	async setSelectedProfileKey(key: ProfileKey) {
		this.#$selected.set(key)
		await this.#data.kvs.selectedProfile.set(key)
	}

	async load() {
		const {kvs, controllers, preferences, profiles: {customs, presets, fallback}} = this.#data
		let changed = false

		customs.clear()
		for (const [key, profile] of await collect(kvs.profiles)) {
			if (!("delta" in profile)) {
				customs.set(key, profile)
				continue
			}

			const basedOn = presets.has(profile.basedOn) ? profile.basedOn : fallback.key
			const stock = got(presets.get(basedOn))
			const delta = normalizeDelta(stock.bindings, profile.delta)

			if (countExpressions(delta) === 0) {
				await kvs.profiles.delete(key)
				changed = true
				continue
			}

			if (!deepEqual(delta, profile.delta)) {
				await kvs.profiles.set(key, {...profile, delta})
				changed = true
			}

			customs.set(key, resolveDeltaProfile(stock, {...profile, basedOn, delta}))
		}

		preferences.clear()
		setEntries(preferences, await collect(kvs.preferences))

		const selected = await kvs.selectedProfile.get()
		this.#$selected(
			(selected && this.profiles.has(selected))
				? selected
				: this.fallbackProfileKey
		)

		for (const controller of controllers.keys())
			this.#rebind(controller)

		if (changed)
			this.#data.subby.publish()
	}

	get controllers() {
		return [...this.#data.controllers.keys()]
	}

	get fallbackProfileKey() {
		return this.#data.profiles.fallback.key
	}

	meta(controller: Controller) {
		return this.#data.controllers.get(controller)
	}

	attach(controller: Controller, meta: Omit<ControllerMeta, "id">) {
		const id = this.#data.idCounter.next()
		this.#data.controllers.set(controller, {...meta, id})
		this.#rebind(controller)
	}

	detach(controller: Controller) {
		this.#data.controllers.delete(controller)
		this.#data.assignments.delete(controller)
	}

	#rebind(controller: Controller) {
		const {preferences, assignments, controllers} = this.#data
		const meta = got(controllers.get(controller))

		const wanted = assignments.get(controller)
			?? preferences.get(meta.handle)
			?? meta.defaultProfileKey

		const profileKey = this.profiles.has(wanted)
			? wanted
			: this.fallbackProfileKey

		controller.bindings = this.profiles.get(profileKey).bindings
		assignments.set(controller, profileKey)
	}
}

