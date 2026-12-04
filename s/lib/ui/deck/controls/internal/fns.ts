
import {given} from "@e280/stz"
import {ControlsData} from "./data.js"
import {resolveDeltaProfile} from "./delta.js"
import {Profile, ProfileKey} from "../../types.js"
import {Bindings} from "../../../../input/types.js"
import {Controller} from "../../../../input/controller.js"

export function getStockProfile<B extends Bindings>(data: ControlsData<B>, key?: ProfileKey) {
	const {presets, fallback} = data.profiles
	key ??= fallback.key
	const profile = presets.get(key)
	return profile ? {key, profile} : fallback
}

export function getProfile<B extends Bindings>(
		data: ControlsData<B>,
		profileKey?: ProfileKey,
	): Profile<B> & {delta?: Bindings} {

	const custom = given(profileKey, key => data.profiles.customs.get(key))
	const stock = getStockProfile(data, custom ? custom.basedOn : profileKey).profile
	if (custom)
		return resolveDeltaProfile(stock, custom)
	return stock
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

