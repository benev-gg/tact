
import {Hub} from "./hub.js"
import {Controls} from "./controls/controls.js"
import {Bindings} from "../../input/types.js"
import {Expression} from "../../input/expression.js"
import {BindingShape, BindingTree} from "./language.js"

export type PlayerId = number
export type ProfileKey = string

export type Preset<B = BindingTree<Expression>> = {
	label: string
	bindings: B
}

export type Custom<E = Expression> = {
	label: string
	basedOn: string
	delta: BindingTree<E> | undefined
}

export type Profile<B = BindingTree<Expression>, E = Expression> = {
	label: string
	bindings: BindingShape<B, E, E>
	basedOn?: string
	delta?: BindingTree<E>
}

export type Labels = Record<string, string>
export type Presets<B> = Record<ProfileKey, Preset<B>>

export type Deck<B extends BindingTree<E> = any, E = Expression> = {
	hub: Hub<BindingShape<B, E, Expression>>
	maxPlayers: number
	controls: Controls<B, E>
	labels?: Labels
	dispose: () => void
}

export const asDeck = <B extends BindingTree<E>, E = Expression>(deck: Deck<B, E>) => deck
export const asPresets = <B extends Bindings>(presets: Presets<B>) => presets
