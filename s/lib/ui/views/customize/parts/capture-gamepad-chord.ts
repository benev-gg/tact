
import {cycle, ev, nap, scope} from "@e280/stz"
import {Expression} from "../../../../input/expression.js"
import {onPad} from "../../../../input/utils/pad/on-pad.js"
import {GamepadSource} from "../../../../input/sources/gamepad.js"

export function captureGamepadChord(
		update: (code: Expression) => void,
		onDone: () => void,
	) {

	using disposer = scope()
	disposer.defer(onDone)

	const sourceSet = new Set<GamepadSource>()
	const held = new Set<string>()
	const seen = new Set<string>()

	disposer(ev(window, {blur: () => halt()}))

	disposer(onPad(pad => {
		using padScope = scope()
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

	disposer(cycle(async() => {
		await nap(16.67)
		for (const source of sourceSet)
			source.poll()
	}))

	const halt = disposer.moveOff()
	return halt
}

