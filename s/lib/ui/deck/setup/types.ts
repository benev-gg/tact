
import {Kv} from "@e280/kv"
import {Labels, Presets} from "../types.js"
import {BindingTree} from "../language.js"
import {Expression} from "../../../input/expression.js"
import {LanguageOption} from "../utils/language-option.js"

export type SetupParams<B extends BindingTree<E>, E = Expression> = LanguageOption<E> & {
	maxPlayers: number
	presets: Presets<B>
	kv?: Kv
	labels?: Labels
	namespace?: string
	broadcastChannel?: BroadcastChannel
}
