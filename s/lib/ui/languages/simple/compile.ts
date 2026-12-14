
import type {Expression} from "../../../input/expression.js"
import type {SimpleButton, SimpleExpression} from "./types.js"

function compileButton([code, modifiers, timing]: SimpleButton): Expression {
	const keys = (["ctrl", "alt", "shift", "meta"] as const)
		.filter(key => modifiers?.[key])
	const chord: Expression = ["*", ["mod", ...keys], code]

	if (timing?.[0] === "tap") return ["taps", 1, timing[1], chord]
	if (timing?.[0] === "hold") return ["held", timing[1], chord]
	return chord
}

export function compileSimpleExpression([, ...buttons]: SimpleExpression): Expression {
	const compiled = buttons.map(compileButton)
	if (compiled.length === 0) return null
	if (compiled.length === 1) return compiled[0]
	return ["max", ...compiled]
}
