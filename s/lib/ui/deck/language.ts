
import {Content} from "@e280/sly"
import {obmap} from "@e280/stz"
import {Expression} from "../../input/expression.js"

export type BindingTree<E> = E | {[key: string]: BindingTree<E>}

export type Language<E> = {
	/** Stable persistence name. "standard" is reserved for StandardLanguage. */
	name: string
	/** Recognizes defined, structured-cloneable expressions and distinguishes them from groups. */
	isExpression: (value: unknown) => value is E
	compile: (expression: E) => Expression
	render: (options: {expression: E, update: (expression: E) => void}) => Content
}

export type BindingShape<B, E, Leaf> = (
	B extends E ? Leaf : {[K in keyof B]: BindingShape<B[K], E, Leaf>}
)

export function compileBindings<const B extends BindingTree<E>, E>(
		bindings: B,
		{isExpression, compile}: Language<E>,
	): BindingShape<B, E, Expression> {

	function recurse(tree: BindingTree<E>): BindingTree<Expression> {
		return isExpression(tree)
			? compile(tree)
			: obmap(tree, recurse)
	}

	return recurse(bindings) as BindingShape<B, E, Expression>
}
