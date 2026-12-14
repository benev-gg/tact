
export type Modifiers = {
	ctrl: boolean
	alt: boolean
	shift: boolean
	meta: boolean
}

export type Timing = readonly ["tap" | "hold", milliseconds: number]

export type SimpleButton = readonly [
	code: string,
	modifiers: Partial<Modifiers> | null,
	timing: Timing | null,
]

export type SimpleExpression = readonly ["simple", ...SimpleButton[]]
