
import {got} from "@e280/stz"

import {ControlsData} from "./data.js"
import {ProfileKey} from "../../types.js"
import {DeltaProfile} from "./delta.js"
import {Bindings} from "../../../../input/types.js"
import {assignProfile, getProfile, getStockProfile} from "./fns.js"
import {isCompatible} from "../../../../input/investigate/is-compatible.js"

export class Profiles<B extends Bindings> {
	#data

	constructor(data: ControlsData<B>) {
		this.#data = data
	}

	#ensureStockCompatible(key: ProfileKey) {
		const stock = getStockProfile(this.#data, key)
		if (!isCompatible(stock.profile.bindings, this.#data.bindings))
			throw new Error("incompatible bindings")
		return stock.key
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

	async create(key: ProfileKey, profile: DeltaProfile) {
		const {kvs, profiles} = this.#data
		const basedOn = this.#ensureStockCompatible(profile.basedOn)
		const custom = {...structuredClone(profile), basedOn}
		profiles.customs.set(key, custom)
		await kvs.profiles.set(key, custom)
		this.#data.subby.publish()
	}

	async clone(key: ProfileKey, basedOn: ProfileKey) {
		const {label, delta = {}} = this.get(basedOn)
		const baseKey = this.#data.profiles.customs.get(basedOn)?.basedOn ?? basedOn
		await this.create(key, {basedOn: baseKey, delta, label: `${label} copy`})
	}

	async delete(profileKey: ProfileKey) {
		const {kvs, assignments, profiles: {customs, fallback}} = this.#data
		customs.delete(profileKey)
		await kvs.profiles.delete(profileKey)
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
		const staleProfile = got(customs.get(profileKey), "missing custom profile")

		if (changes.delta !== undefined)
			this.#ensureStockCompatible(staleProfile.basedOn)

		const {delta = staleProfile.delta} = changes
		const freshProfile = {...staleProfile, ...changes, delta: structuredClone(delta)}

		customs.set(profileKey, freshProfile)

		for (const [controller, controllerKey] of assignments) {
			if (controllerKey === profileKey)
				controller.bindings = this.get(profileKey).bindings
		}

		await kvs.profiles.set(profileKey, freshProfile)
		this.#data.subby.publish()
	}
}

