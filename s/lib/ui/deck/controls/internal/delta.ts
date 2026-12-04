
import {obmap} from "@e280/stz"

import {Bindings} from "../../../../input/types.js"
import type {Profile, ProfileKey} from "../../types.js"
import {isExpression} from "../../../../input/investigate/is-expression.js"
import {countExpressions} from "../../../../input/investigate/count-expressions.js"

export type BindingDelta = Bindings

export type DeltaProfile = {
	label: string
	basedOn: ProfileKey
	delta: BindingDelta
}

/** Build custom bindings from stock defaults and saved overrides. */
export function applyDelta(stock: Bindings, delta: BindingDelta): Bindings {
	if (isExpression(stock))
		return isExpression(delta) ? delta : stock
	if (isExpression(delta))
		return stock

	return obmap(stock, (child, key) =>
		Object.hasOwn(delta, key) ? applyDelta(child, delta[key]) : child)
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
	if (isExpression(bindings))
		return isExpression(delta) ? delta : {}
	if (isExpression(delta))
		return {}

	const entries: [string, Bindings][] = []
	for (const [key, child] of Object.entries(delta)) {
		if (Object.hasOwn(bindings, key)) {
			const normalized = normalizeDelta(bindings[key], child)
			if (countExpressions(normalized) > 0)
				entries.push([key, normalized])
		}
	}
	return Object.fromEntries(entries)
}

