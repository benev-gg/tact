
import {given} from "@e280/stz"
import {applyDelta} from "./delta.js"
import {ControlsData} from "./data.js"
import {Profile, ProfileKey} from "../../types.js"
import {Bindings, Rebindings} from "../../../../input/types.js"
import {Controller} from "../../../../input/controller.js"

export function getPreset<B extends Bindings>(data: ControlsData<B>, key?: ProfileKey) {
	const {presets, fallback} = data.profiles
	key ??= fallback.key
	const preset = presets.get(key)
	return preset
		? {key, preset}
		: fallback
}

export function getProfile<B extends Bindings>(
		data: ControlsData<B>,
		profileKey?: ProfileKey,
	): Profile<B> {

	const custom = given(profileKey, key => data.profiles.customs.get(key))

	if (custom) {
		const {preset} = getPreset(data, custom.basedOn)
		const bindings = applyDelta(preset.bindings, custom.delta)
		return {...custom, bindings}
	}
	else {
		const {preset} = getPreset(data, profileKey)
		const bindings = preset.bindings as any as Rebindings<B>
		return {...preset, bindings}
	}
}

export async function assignProfile<B extends Bindings>(
		data: ControlsData<B>,
		controller: Controller,
		profileKey: ProfileKey,
	) {

	const {kvs, controllers, assignments} = data
	controller.bindings = getProfile(data, profileKey).bindings
	assignments.set(controller, profileKey)

	await given(controllers.get(controller)?.handle, async handle => {
		data.preferences.set(handle, profileKey)
		await kvs.preferences.set(handle, profileKey)
	})
}

