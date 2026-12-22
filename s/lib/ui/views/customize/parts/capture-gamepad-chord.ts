
import {cycle, ev, nap, disposableScope} from "@e280/stz"
import {Expression} from "../../../../input/expression.js"
import {onPad} from "../../../../input/utils/pad/on-pad.js"
import {GamepadSource} from "../../../../input/sources/gamepad.js"

export function captureGamepadChord(
		update: (code: Expression) => void,
		onDone: () => void,
	) {

	using scope = disposableScope()
	scope.defer(onDone)

	const sourceSet = new Set<GamepadSource>()
	const held = new Set<string>()
	const seen = new Set<string>()

	scope(ev(window, {blur: () => halt()}))

	scope(onPad(pad => {
		using padScope = disposableScope()
		const source = padScope(new GamepadSource(pad))

		sourceSet.add(source)
		padScope.defer(() => sourceSet.delete(source))

		padScope(source.onSample(sample => {
			if (sample.code === "gamepad.any")
				return undefined

			if (sample.value > 0.9) {
				held.add(sample.code)
				seen.add(sample.code)
			}
			else {
				if (!held.delete(sample.code))
					return
				if (held.size === 0) {
					if (seen.size === 1) update([...seen][0])
					else if (seen.size > 1) update(["*", ...seen])
					halt()
				}
			}
		}))

		return padScope.moveOff()
	}))

	scope(cycle(async() => {
		await nap(16.67)
		for (const source of sourceSet)
			source.poll()
	}))

	const halt = scope.moveOff()
	return halt
}

