
import {ev} from "@e280/stz"
import {modifierKey} from "../modifier.js"
import {Expression} from "../../../input/expression.js"

export function captureKeyChord(
		update: (code: Expression) => void,
		onDone: () => void,
	) {

	const held = new Set<string>()
	const seen = new Set<string>()

	const stop = ev(window, {
		blur: () => halt(),
		keydown: (event: KeyboardEvent) => {
			event.preventDefault()

			if (event.code === "Escape")
				return halt()

			held.add(event.code)
			seen.add(event.code)
		},
		keyup: (event: KeyboardEvent) => {
			event.preventDefault()

			held.delete(event.code)

			if (held.size === 0) {
				const codes = new Set<string>()
				const mods = new Set<NonNullable<ReturnType<typeof modifierKey>>>()

				for (const code of seen) {
					const m = modifierKey(code)
					if (m) mods.add(m)
					else codes.add(code)
				}

				if (seen.size === 0)
					void 0
				else if (codes.size === 0)
					update(["*", ...seen])
				else if (mods.size > 0)
					update(["*", ["mod", ...mods], ...codes])
				else if (seen.size > 1)
					update(["*", ...seen])
				else
					update([...seen][0]!)

				halt()
			}
		},
	})

	const halt = () => {
		stop()
		onDone()
	}

	return halt
}
