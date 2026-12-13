
import {html} from "lit"
import {Content} from "@e280/sly"
import {Labels} from "../../../deck/types.js"
import {Bindings} from "../../../../input/types.js"
import {Expression} from "../../../../input/expression.js"
import {isExpression} from "../../../../input/investigate/is-expression.js"

export type RenderExpression = (
	isReadonly: boolean,
	expression: Expression,
	update: (expression: Expression) => void,
	reset?: () => void,
) => Content

export function renderBindings(
		isReadonly: boolean,
		bindings: Bindings,
		delta: Bindings,
		labels: Labels | undefined,
		update: (b: Bindings) => void,
		path: string[],
		render: RenderExpression,
	): Content {

	if (isExpression(bindings))
		return render(isReadonly, bindings, update)

	const overrides = isExpression(delta) ? {} : delta
	return Object.entries(bindings).map(([key, child]) => (
		isExpression(child)
			? renderExpression(isReadonly, child, overrides, labels, update, [...path, key], render)
			: renderGroup(isReadonly, child, overrides, labels, update, [...path, key], render)
	))
}

function renderGroup(
		isReadonly: boolean,
		bindings: Record<string, Bindings>,
		delta: Record<string, Bindings>,
		labels: Labels | undefined,
		update: (b: Bindings) => void,
		path: string[],
		render: RenderExpression,
	) {

	const key = path.at(-1)!
	const label = (labels && labels[path.join(".")]) ?? key

	return html`
		<details class=group open>
			<summary>${label}</summary>
			<div class=children>
				${renderBindings(
					isReadonly,
					bindings,
					Object.hasOwn(delta, key) ? delta[key] : {},
					labels,
					fresh => update({...delta, [key]: fresh}),
					path,
					render,
				)}
			</div>
		</details>
	`
}

function renderExpression(
		isReadonly: boolean,
		expression: Expression,
		delta: Record<string, Bindings>,
		labels: Labels | undefined,
		update: (b: Bindings) => void,
		path: string[],
		render: RenderExpression,
	) {

	const key = path.at(-1)!
	const label = (labels && labels[path.join(".")]) ?? key
	const customized = Object.hasOwn(delta, key) && isExpression(delta[key])
	const update2 = (fresh: Bindings) => update({...delta, [key]: fresh})

	const reset = customized
		? (() => {
			const fresh = {...delta}
			delete fresh[key]
			update(fresh)
		})
		: undefined

	return html`
		<div class=expression part=action ?data-inherited="${!customized}">
			<strong>${label}</strong>
			${render(isReadonly, expression, update2, reset)}
		</div>
	`
}

