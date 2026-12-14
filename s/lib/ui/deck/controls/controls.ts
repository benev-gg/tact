
import {signal} from "@e280/strata"
import {collect, deepEqual, setEntries} from "@e280/stz"

import {ProfileKey} from "../types.js"
import {Profiles} from "./internal/profiles.js"
import {BindingTree} from "../language.js"
import {compileProfile} from "./internal/fns.js"
import {Expression} from "../../../input/expression.js"
import {makeControlsData} from "./internal/data.js"
import {Assignments} from "./internal/assignments.js"
import {Controller} from "../../../input/controller.js"
import {ControllerMeta, ControlsOptions} from "./types.js"

export class Controls<const B extends BindingTree<E> = any, E = Expression> {
	#data
	profiles
	assignments
	readonly presets

	#$selected
	#loading = Promise.resolve()

	constructor(options: ControlsOptions<B, E>) {
		this.#data = makeControlsData<B, E>(options)
		this.profiles = new Profiles(this.#data)
		this.assignments = new Assignments(this.#data)
		this.presets = options.presets
		this.#$selected = signal<ProfileKey>(this.fallbackProfileKey)
	}

	get language() {
		return this.#data.language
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
		this.#data.subby.publish()
	}

	load() {
		const load = () => this.#load()
		this.#loading = this.#loading.then(load, load)
		return this.#loading
	}

	async #load() {
		const {kvs, controllers, assignments, preferences, profiles: {customs}} = this.#data

		const freshCustoms = await collect(kvs.customs)
		const freshPreferences = await collect(kvs.preferences)
		const selected = await kvs.selectedProfile.get()

		const changed = new Set(freshCustoms
			.filter(([key, custom]) => {
				const previous = customs.get(key)
				return previous?.basedOn !== custom.basedOn || !deepEqual(previous.delta, custom.delta)
			})
			.map(([key]) => key))

		customs.clear()
		setEntries(customs, freshCustoms)

		preferences.clear()
		setEntries(preferences, freshPreferences)

		this.#$selected(
			(selected && this.profiles.has(selected))
				? selected
				: this.fallbackProfileKey
		)

		for (const [controller, meta] of controllers) {
			const key = this.#profileKey(meta)
			if (key !== assignments.get(controller) || changed.has(key)) {
				controller.bindings = compileProfile(this.#data, key)
				assignments.set(controller, key)
			}
		}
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
		const {assignments, controllers, idCounter} = this.#data
		const key = this.#profileKey(meta, assignments.get(controller))
		controller.bindings = compileProfile(this.#data, key)
		controllers.set(controller, {...meta, id: idCounter.next()})
		assignments.set(controller, key)
	}

	detach(controller: Controller) {
		this.#data.controllers.delete(controller)
		this.#data.assignments.delete(controller)
	}

	#profileKey(meta: Omit<ControllerMeta, "id">, assigned?: ProfileKey) {
		const wanted = assigned ?? this.#data.preferences.get(meta.handle) ?? meta.defaultProfileKey
		return this.profiles.has(wanted) ? wanted : this.fallbackProfileKey
	}
}
