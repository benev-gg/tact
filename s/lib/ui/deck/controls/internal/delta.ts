
import {deepEqual, obmap} from "@e280/stz"
import {Bindings} from "../../../../input/types.js"
import {Expression} from "../../../../input/expression.js"
import {isExpression} from "../../../../input/investigate/is-expression.js"

export type BindingDelta = Record<string, Expression>

function mapBindings(
		bindings: Bindings,
		map: (path: string, value: Expression) => Expression,
		path: string[] = [],
	): Bindings {
	if (isExpression(bindings))
		return map(JSON.stringify(path), bindings)

	return obmap(bindings, (child, key) =>
		mapBindings(child, map, [...path, key as string]))
}

export function diffBindings(stock: Bindings, edited: Bindings): BindingDelta {
	const defaults: BindingDelta = {}
	const delta: BindingDelta = {}
	mapBindings(stock, (path, value) => (defaults[path] = value))
	mapBindings(edited, (path, value) => {
		if (!deepEqual(value, defaults[path]))
			delta[path] = value
		return value
	})
	return delta
}

export function applyBindingDelta(stock: Bindings, delta: BindingDelta): Bindings {
	return mapBindings(stock, (path, value) =>
		Object.hasOwn(delta, path) ? delta[path] : value)
}
