
import {obmap} from "@e280/stz"
import type {Bindings, Rebindings} from "../../../../input/types.js"
import {isExpression} from "../../../../input/investigate/is-expression.js"

export function normalizeDelta(bindings: Bindings, delta: Bindings): Bindings {
	function recurse(b: Bindings, d: Bindings): Bindings | undefined {
		if (isExpression(b))
			return isExpression(d) ? d : undefined

		if (isExpression(d))
			return undefined

		const entries: [string, Bindings][] = []

		for (const [key, child] of Object.entries(d)) {
			if (!Object.hasOwn(b, key))
				continue

			const normalized = recurse(b[key], child)

			if (normalized !== undefined)
				entries.push([key, normalized])
		}

		return entries.length
			? Object.fromEntries(entries)
			: undefined
	}

	const normalized = recurse(bindings, delta)
	return normalized === undefined ? {} : normalized
}

export function applyDelta<B extends Bindings>(bindings: B, delta: Bindings): Rebindings<B> {
	if (isExpression(bindings))
		return (isExpression(delta) ? delta : bindings) as Rebindings<B>

	if (isExpression(delta))
		return bindings as any as Rebindings<B>

	return obmap(bindings, (child, key) =>
		Object.hasOwn(delta, key)
			? applyDelta(child, delta[key])
			: child
	) as Rebindings<B>
}

