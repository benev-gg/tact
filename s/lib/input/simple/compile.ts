
import {obmap} from "@e280/stz"

import type {Bindings} from "../types.js"
import type {Expression} from "../expression.js"
import type {SimpleButton, SimpleBindings, CompiledSimpleBindings} from "./types.js"

function compileButton([code, modifiers, timing]: SimpleButton): Expression {
	const keys = (["ctrl", "alt", "shift", "meta"] as const)
		.filter(key => modifiers?.[key])
	const chord: Expression = ["*", ["mod", ...keys], code]

	if (timing?.[0] === "tap") return ["taps", 1, timing[1], chord]
	if (timing?.[0] === "hold") return ["held", timing[1], chord]
	return chord
}

function compile(bindings: SimpleBindings) {
	return obmap(bindings, (value): Bindings => {
		if (!Array.isArray(value)) return compile(value)
		const buttons = value.map(compileButton)
		if (buttons.length === 0) return null
		if (buttons.length === 1) return buttons[0]
		return ["max", ...buttons]
	})
}

export function compileSimpleBindings<B extends SimpleBindings>(bindings: B) {
	return compile(bindings) as CompiledSimpleBindings<B>
}

