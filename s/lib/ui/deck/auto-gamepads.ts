
import {scope} from "@e280/stz"
import {Hub} from "./hub.js"
import {Controller} from "../../input/controller.js"
import {onPad} from "../../input/utils/pad/on-pad.js"
import {GamepadSource} from "../../input/sources/gamepad.js"

export function autoGamepads(
		hub: Hub,
		fn?: (controller: Controller, source: GamepadSource) => () => void
	) {

	return onPad(pad => {
		using disposer = scope()
		const source = disposer(new GamepadSource(pad))
		const controller = disposer(new Controller({
			source,
			bindings: hub.bindings,
		}))

		hub.plug(controller)

		disposer.defer(() => hub.remove(controller))
		disposer.defer(fn?.(controller, source) ?? (() => {}))

		return disposer.moveOff()
	})
}

