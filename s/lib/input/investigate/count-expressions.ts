
import {Bindings} from "../types.js"
import {isExpression} from "./is-expression.js"

export function countExpressions(bindings: Bindings): number {
	if (isExpression(bindings))
		return 1

	let count = 0
	for (const child of Object.values(bindings))
		count += countExpressions(child)
	return count
}

