
import {RMap} from "@e280/strata"
import {IdCounter, setEntries, subby} from "@e280/stz"

import {BindingTree} from "../../language.js"
import {getLanguage} from "../../utils/language-option.js"
import {firstPreset} from "../../utils/first-preset.js"
import {deckNamespace, languagePartition} from "../../utils/namespace.js"
import {Custom, Preset, ProfileKey} from "../../types.js"
import {Controller} from "../../../../input/controller.js"
import {ControllerHandle, ControllerMeta, ControlsOptions} from "../types.js"

export type ControlsData<B extends BindingTree<E>, E> = (
	ReturnType<typeof makeControlsData<B, E>>
)

export function makeControlsData<B extends BindingTree<E>, E>(options: ControlsOptions<B, E>) {
	const {presets} = options
	const {key, profile: preset} = firstPreset(presets)
	const language = getLanguage<E>(options)
	const partition = languagePartition(deckNamespace(options.namespace), language.name)
	const store = partition
		? options.kv.scope(encodeURIComponent(partition).replaceAll(".", "%2E"))
		: options.kv
	const kv = store.scope("controls")

	const profiles = {
		presets: new RMap<ProfileKey, Preset<B>>(),
		customs: new RMap<ProfileKey, Custom<E>>(),
		fallback: {key, preset},
	}

	setEntries(profiles.presets, Object.entries(presets))

	return {
		subby: subby(),

		language,
		idCounter: new IdCounter(),

		profiles,

		controllers: new RMap<Controller, ControllerMeta>(),
		assignments: new RMap<Controller, ProfileKey>(),
		preferences: new RMap<ControllerHandle, ProfileKey>(),

		kvs: {
			customs: kv.scope<Custom<E>>("customs"),
			preferences: kv.scope<ProfileKey>("preferences"),
			selectedProfile: kv.cell<ProfileKey>("selectedProfile"),
		},
	}
}

