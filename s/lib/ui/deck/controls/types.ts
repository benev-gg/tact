
import {Kv} from "@e280/kv"
import {Content} from "@e280/sly"

import {BindingTree} from "../language.js"
import {Expression} from "../../../input/expression.js"
import {LanguageOption} from "../utils/language-option.js"
import {ProfileKey, Presets} from "../types.js"

export type ControllerHandle = string

export type ControllerMeta = {
	id: number
	icon: Content
	handle: ControllerHandle
	name: string
	tooltip: string
	defaultProfileKey: ProfileKey
}

export type ControlsOptions<B extends BindingTree<E>, E = Expression> = LanguageOption<E> & {
	kv: Kv
	presets: Presets<B>
	namespace?: string
}

