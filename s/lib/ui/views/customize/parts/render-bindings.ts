
import {html} from "lit"
import {Content} from "@e280/sly"
import {repeat} from "lit/directives/repeat.js"

import {Labels} from "../../../deck/types.js"
import {BindingTree, Language} from "../../../deck/language.js"
import backspaceSvg from "../../../icons/akar/backspace.svg.js"

export type Edit<E> = (delta: BindingTree<E> | undefined) => BindingTree<E> | undefined

export function renderBindings<E>(
		language: Language<E>,
		bindings: BindingTree<E>,
		delta: BindingTree<E> | undefined,
		labels: Labels | undefined,
		update: (edit: Edit<E>) => void,
		path: string[] = [],
	): Content {

	const {isExpression} = language
	const key = path.at(-1)
	const label = labels?.[path.join(".")] ?? key

	if (isExpression(bindings)) {
		const customized = delta !== undefined && isExpression(delta)
		// Removing a repeated part disconnects its editor and ends any recording.
		return html`
			<div class=expression ?data-inherited="${!customized}">
				${label === undefined ? null : html`<strong>${label}</strong>`}
				<div class=editor>
					${repeat([customized], value => value, () =>
						repeat([bindings], expression => expression, expression => language.render({
							expression,
							update: fresh => update(() => fresh),
						})),
					)}
				</div>
				<button
					type=button
					theme-button=naked
					data-tact-reset
					title="reset to default"
					aria-label="reset to default"
					?disabled="${!customized}"
					@click="${() => update(() => undefined)}">
					${backspaceSvg}
				</button>
			</div>
		`
	}

	const overrides = delta !== undefined && !isExpression(delta) ? delta : undefined
	const children = Object.entries(bindings).map(([key, child]) => renderBindings(
		language,
		child,
		overrides && Object.hasOwn(overrides, key) ? overrides[key] : undefined,
		labels,
		edit => update(current => {
			const group = current !== undefined && !isExpression(current) ? current : {}
			const fresh = edit(Object.hasOwn(group, key) ? group[key] : undefined)
			if (fresh !== undefined)
				return {...group, [key]: fresh}
			const edited = {...group}
			delete edited[key]
			return Object.keys(edited).length ? edited : undefined
		}),
		[...path, key],
	))

	return key === undefined ? children : html`
		<details class=group open>
			<summary>${label}</summary>
			<div class=children>${children}</div>
		</details>
	`
}
