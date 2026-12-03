
import {obmap} from "@e280/stz"

import {Bindings} from "../../../../input/types.js"
import type {Profile, ProfileKey} from "../../types.js"
import {Expression} from "../../../../input/expression.js"
import {isExpression} from "../../../../input/investigate/is-expression.js"

export type BindingDelta = Record<string, Expression>

export type DeltaProfile = {
	label: string
	basedOn: ProfileKey
	delta: BindingDelta
}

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

/** Build custom bindings from stock defaults and saved overrides. */
export function applyDelta(stock: Bindings, delta: BindingDelta): Bindings {
	return mapBindings(stock, (path, value) =>
		Object.hasOwn(delta, path) ? delta[path] : value)
}

/** Build a full profile from its stock profile and saved delta. */
export function resolveDeltaProfile<B extends Bindings>(stock: Profile<B>, profile: DeltaProfile): Profile<B> {
	return {
		label: profile.label,
		basedOn: profile.basedOn,
		bindings: applyDelta(stock.bindings, profile.delta) as B,
	}
}

/** Keep overrides whose binding paths still exist. */
export function normalizeDelta(bindings: Bindings, delta: BindingDelta): BindingDelta {
	const filtered: BindingDelta = {}
	mapBindings(bindings, (path, value) => {
		if (Object.hasOwn(delta, path))
			filtered[path] = delta[path]
		return value
	})
	return filtered
}

