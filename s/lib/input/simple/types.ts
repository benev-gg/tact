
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

export type SimpleExpression = ["simple", ...SimpleButton[]]

