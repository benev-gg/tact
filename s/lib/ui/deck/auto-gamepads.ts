
import {disposableScope} from "@e280/stz"
import {Hub} from "./hub.js"
import {Controller} from "../../input/controller.js"
import {onPad} from "../../input/utils/pad/on-pad.js"
import {GamepadSource} from "../../input/sources/gamepad.js"

export function autoGamepads(
		hub: Hub,
		fn?: (controller: Controller, source: GamepadSource) => () => void
	) {

	return onPad(pad => {
		using scope = disposableScope()
		const source = scope(new GamepadSource(pad))
		const controller = scope(new Controller({
			source,
			bindings: hub.bindings,
		}))

		hub.plug(controller)

		scope.defer(() => hub.remove(controller))
		scope.defer(fn?.(controller, source) ?? (() => {}))

		return scope.moveOff()
	})
}

