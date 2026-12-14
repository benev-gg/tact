
import {obmap} from "@e280/stz"
import {BindingShape, BindingTree, Language} from "../../language.js"

type Discriminator<E> = Language<E>["isExpression"]

export function normalizeDelta<E>(
		bindings: BindingTree<NoInfer<E>>,
		delta: BindingTree<NoInfer<E>> | undefined,
		isExpression: Discriminator<E>,
	): BindingTree<E> | undefined {

	function recurse(b: BindingTree<E>, d: BindingTree<E>): BindingTree<E> | undefined {
		if (isExpression(b))
			return isExpression(d) ? d : undefined

		if (isExpression(d))
			return undefined

		const entries: [string, BindingTree<E>][] = []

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

	const normalized = delta === undefined ? undefined : recurse(bindings, delta)
	return normalized === undefined && !isExpression({}) ? {} : normalized
}

export function applyDelta<B extends BindingTree<E>, E>(
		bindings: B,
		delta: BindingTree<NoInfer<E>> | undefined,
		isExpression: Discriminator<E>,
	): BindingShape<B, E, E> {

	function recurse(b: BindingTree<E>, d: BindingTree<E> | undefined): BindingTree<E> {
		if (d === undefined)
			return b

		if (isExpression(b))
			return isExpression(d) ? d : b

		if (isExpression(d))
			return b

		return obmap(b, (child, key) =>
			Object.hasOwn(d, key) ? recurse(child, d[key]) : child
		)
	}

	return recurse(bindings, delta) as BindingShape<B, E, E>
}
