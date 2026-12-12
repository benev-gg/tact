
import type {Expression} from "../expression.js"

export type Modifiers = {
	ctrl: boolean
	alt: boolean
	shift: boolean
	meta: boolean
}

export type Timing = ["tap" | "hold", milliseconds: number]

export type SimpleButton = [
	code: string,
	modifiers: Partial<Modifiers> | null,
	timing: Timing | null,
]

export type SimpleExpression = SimpleButton[]
export type SimpleBindings = {[key: string]: SimpleExpression | SimpleBindings}

export type CompiledSimpleBindings<B extends SimpleExpression | SimpleBindings> = (
	B extends SimpleExpression
		? Expression
		: B extends SimpleBindings
			? {[K in keyof B]: CompiledSimpleBindings<B[K]>}
			: never
)
