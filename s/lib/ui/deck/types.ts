
import {Hub} from "./hub.js"
import {Controls} from "./controls/controls.js"
import {Bindings, Rebindings} from "../../input/types.js"

export type PlayerId = number
export type ProfileKey = string

export type Preset<B extends Bindings = any> = {
	label: string
	bindings: B
}

export type Custom = {
	label: string
	basedOn: string
	delta: Bindings
}

export type Profile<B extends Bindings = any> = {
	label: string
	bindings: Rebindings<B>
	basedOn?: string
	delta?: Bindings
}

export type Labels = Record<string, string>
export type Presets<B extends Bindings> = Record<ProfileKey, Preset<B>>

export type Deck<B extends Bindings = any> = {
	hub: Hub<B>
	maxPlayers: number
	controls: Controls<B>
	labels?: Labels
	dispose: () => void
}

export const asDeck = <B extends Bindings>(deck: Deck<B>) => deck
export const asPresets = <B extends Bindings>(presets: Presets<B>) => presets

