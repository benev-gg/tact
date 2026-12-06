
import {RMap} from "@e280/strata"
import {got, IdCounter, setEntries, subby} from "@e280/stz"

import {Bindings} from "../../../../input/types.js"
import {Controller} from "../../../../input/controller.js"
import {Custom, Preset, Profile, ProfileKey} from "../../types.js"
import {ControllerHandle, ControllerMeta, ControlsOptions} from "../types.js"

export type ControlsData<B extends Bindings> = (
	ReturnType<typeof makeControlsData<B>>
)

export function makeControlsData<B extends Bindings>(options: ControlsOptions<B>) {
	const {presets} = options
	const fallbackKey = got(Object.keys(presets)[0], "missing presets")
	const fallbackPreset = got(presets[fallbackKey])
	const bindings = fallbackPreset.bindings

	const kv = options.kv.scope("controls")

	const profiles = {
		presets: new RMap<ProfileKey, Preset<B>>(),
		customs: new RMap<ProfileKey, Custom>(),
		fallback: {key: fallbackKey, preset: fallbackPreset},
	}

	setEntries(profiles.presets, Object.entries(presets))

	return {
		subby: subby(),

		kv,
		presets,
		bindings,
		idCounter: new IdCounter(),

		profiles,

		controllers: new RMap<Controller, ControllerMeta>(),
		assignments: new RMap<Controller, ProfileKey>(),
		preferences: new RMap<ControllerHandle, ProfileKey>(),

		kvs: {
			profiles: kv.scope<Custom>("profiles"),
			preferences: kv.scope<ProfileKey>("preferences"),
			selectedProfile: kv.cell<ProfileKey>("selectedProfile"),
		},
	}
}

