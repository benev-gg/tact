
import {given} from "@e280/stz"
import {applyDelta} from "./delta.js"
import {ControlsData} from "./data.js"
import {Custom, Profile, ProfileKey} from "../../types.js"
import {Controller} from "../../../../input/controller.js"
import {BindingShape, BindingTree, compileBindings} from "../../language.js"

export function getPreset<B extends BindingTree<E>, E>(data: ControlsData<B, E>, key?: ProfileKey) {
	const {presets, fallback} = data.profiles
	key ??= fallback.key
	const preset = presets.get(key)
	return preset
		? {key, preset}
		: fallback
}

export function getProfile<B extends BindingTree<E>, E>(
		data: ControlsData<B, E>,
		profileKey?: ProfileKey,
	): Profile<B, E> {

	const custom = given(profileKey, key => data.profiles.customs.get(key))

	if (custom)
		return resolveCustom(data, custom)

	const {preset} = getPreset(data, profileKey)
	const bindings = preset.bindings as BindingShape<B, E, E>
	return {...preset, bindings}
}

export function resolveCustom<B extends BindingTree<E>, E>(
		data: ControlsData<B, E>,
		custom: Custom<E>,
	): Profile<B, E> {

	const {preset} = getPreset(data, custom.basedOn)
	const bindings = applyDelta<B, E>(preset.bindings, custom.delta, data.language.isExpression)
	return {...custom, bindings}
}

export function compileProfile<B extends BindingTree<E>, E>(
		data: ControlsData<B, E>,
		profileKey: ProfileKey,
	) {

	const {bindings} = getProfile(data, profileKey)
	return compileBindings(bindings as BindingTree<E>, data.language)
}

export async function assignProfile<B extends BindingTree<E>, E>(
		data: ControlsData<B, E>,
		controller: Controller,
		profileKey: ProfileKey,
	) {

	const {kvs, controllers, assignments} = data
	controller.bindings = compileProfile(data, profileKey)
	assignments.set(controller, profileKey)

	await given(controllers.get(controller)?.handle, async handle => {
		data.preferences.set(handle, profileKey)
		await kvs.preferences.set(handle, profileKey)
	})
}

