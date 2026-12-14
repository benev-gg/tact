
import {deepEqual, got} from "@e280/stz"

import {ControlsData} from "./data.js"
import {normalizeDelta} from "./delta.js"
import {Custom, ProfileKey} from "../../types.js"
import {assignProfile, getProfile, resolveCustom} from "./fns.js"
import {BindingTree, compileBindings} from "../../language.js"
import {Expression} from "../../../../input/expression.js"
import {makeId} from "../../../../utils/make-id.js"

export class Profiles<B extends BindingTree<E>, E = Expression> {
	#data

	constructor(data: ControlsData<B, E>) {
		this.#data = data
	}

	#normalizeCustom(custom: Custom<E>): Custom<E> {
		const preset = this.#data.profiles.presets.get(custom.basedOn)
		const delta = preset
			? normalizeDelta<E>(preset.bindings, custom.delta, this.#data.language.isExpression)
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

	async create(custom: Custom<E>) {
		const key: ProfileKey = makeId()
		custom = this.#normalizeCustom(custom)
		this.#data.profiles.customs.set(key, custom)
		await this.#data.kvs.customs.set(key, custom)
		this.#data.subby.publish()
		return key
	}

	async clone(profileKey: ProfileKey) {
		const {label, delta, basedOn = profileKey} = this.get(profileKey)
		return this.create({basedOn, delta, label: `${label} copy`})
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
			delta: BindingTree<E> | undefined
			label: string
		}>) {

		const {kvs, assignments, profiles: {customs}} = this.#data
		const staleCustom = got(customs.get(profileKey), "missing custom profile")

		const freshCustom = this.#normalizeCustom({
			...staleCustom,
			...changes,
		})

		if (!deepEqual(staleCustom.delta, freshCustom.delta)) {
			const controllers = [...assignments]
				.filter(([, key]) => key === profileKey)
				.map(([controller]) => controller)
			if (controllers.length) {
				const {bindings: resolved} = resolveCustom(this.#data, freshCustom)
				const bindings = compileBindings(resolved as BindingTree<E>, this.#data.language)
				for (const controller of controllers)
					controller.bindings = bindings
			}
		}

		customs.set(profileKey, freshCustom)
		await kvs.customs.set(profileKey, freshCustom)
		this.#data.subby.publish()
	}
}

