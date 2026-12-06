
import {got} from "@e280/stz"

import {ControlsData} from "./data.js"
import {normalizeDelta} from "./delta.js"
import {Custom, ProfileKey} from "../../types.js"
import {assignProfile, getProfile} from "./fns.js"
import {Bindings} from "../../../../input/types.js"
import {makeId} from "../../../../utils/make-id.js"

export class Profiles<B extends Bindings> {
	#data

	constructor(data: ControlsData<B>) {
		this.#data = data
	}

	#normalizeCustom(custom: Custom): Custom {
		const preset = this.#data.profiles.presets.get(custom.basedOn)
		const delta = preset
			? normalizeDelta(preset.bindings, custom.delta)
			: custom.delta
		return structuredClone({...custom, delta})
	}

	get presets() {
		return [...this.#data.profiles.presets]
	}

	get customs() {
		return [...this.#data.profiles.customs]
	}

	has(profileKey: string) {
		return (
			this.#data.profiles.customs.has(profileKey) ||
			this.#data.profiles.presets.has(profileKey)
		)
	}

	isPreset(profileKey: string) {
		return this.#data.profiles.presets.has(profileKey)
	}

	get(profileKey?: ProfileKey) {
		return getProfile(this.#data, profileKey)
	}

	async create(custom: Custom) {
		const key: ProfileKey = makeId()
		custom = this.#normalizeCustom(custom)
		this.#data.profiles.customs.set(key, custom)
		await this.#data.kvs.customs.set(key, custom)
		this.#data.subby.publish()
		return key
	}

	async clone(basedOn: ProfileKey) {
		const {label, delta = {}} = this.get(basedOn)
		const baseKey = this.#data.profiles.customs.get(basedOn)?.basedOn ?? basedOn
		return this.create({basedOn: baseKey, delta, label: `${label} copy`})
	}

	async delete(profileKey: ProfileKey) {
		const {kvs, assignments, profiles: {customs, fallback}} = this.#data
		customs.delete(profileKey)
		await kvs.customs.delete(profileKey)
		for (const [controller, controllerKey] of assignments)
			if (controllerKey === profileKey)
				await assignProfile(this.#data, controller, fallback.key)
		this.#data.subby.publish()
	}

	async update(profileKey: ProfileKey, changes: Partial<{
			delta: Bindings
			label: string
		}>) {

		const {kvs, assignments, profiles: {customs}} = this.#data
		const staleCustom = got(customs.get(profileKey), "missing custom profile")
		const {delta = staleCustom.delta} = changes

		const freshCustom = this.#normalizeCustom({
			...staleCustom,
			...changes,
			delta,
		})

		customs.set(profileKey, freshCustom)

		for (const [controller, controllerKey] of assignments) {
			if (controllerKey === profileKey)
				controller.bindings = this.get(profileKey).bindings
		}

		await kvs.customs.set(profileKey, freshCustom)
		this.#data.subby.publish()
	}
}

