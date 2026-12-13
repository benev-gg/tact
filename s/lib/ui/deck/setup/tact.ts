
import {disposer} from "@e280/stz"
import {register} from "@e280/sly"

import {setupDeck} from "./deck.js"
import {SetupParams} from "./types.js"
import {Bindings} from "../../../input/types.js"
import {autoGamepads} from "../auto-gamepads.js"
import {ellipsis} from "../../../utils/ellipsis.js"
import {firstPreset} from "../utils/first-preset.js"
import {Controller} from "../../../input/controller.js"
import {Sources} from "../../../input/sources/sources.js"
import {Visualizer} from "../../views/visualizer/visualizer.js"
import {PointerSource} from "../../../input/sources/pointer.js"
import {KeyboardSource} from "../../../input/sources/keyboard.js"

import {makeDeckElement} from "../../views/deck/view.js"
import {makeSimpleElement} from "../../simple/view.js"
import {makeCustomizeElement} from "../../views/customize/view.js"
import {makeVisualizerElement} from "../../views/visualizer/view.js"
import {makeControllersElement} from "../../views/controllers/view.js"

import devicesSvg from "../../icons/akar/devices.svg.js"
import gameControllerSvg from "../../icons/akar/game-controller.svg.js"

export type Tact = Awaited<ReturnType<typeof setupTact>>

export async function setupTact<B extends Bindings>(params: SetupParams<B>) {
	const {dispose, schedule, disposable} = disposer()

	const deck = disposable(await setupDeck(params))
	const first = firstPreset(deck.controls.presets)
	const visualizer = new Visualizer()

	const elements = {
		TactDeck: makeDeckElement(deck),
		TactSimple: makeSimpleElement(deck),
		TactCustomize: makeCustomizeElement(deck),
		TactControllers: makeControllersElement(deck),
		TactVisualizer: makeVisualizerElement(visualizer),
	}

	function gamepads(defaultProfileKey?: string) {
		const stop = autoGamepads(deck.hub, (controller, source) => {
			const handle = `${source.pad.gamepad.id} ${source.pad.gamepad.index + 1}`
			deck.controls.attach(controller, {
				icon: gameControllerSvg,
				handle,
				tooltip: handle,
				name: ellipsis(handle, 32),
				defaultProfileKey: defaultProfileKey ?? first.key,
			})
			return () => deck.controls.detach(controller)
		})
		schedule(stop)
		return stop
	}

	function mouseKeyboard() {
		const {key, profile} = first
		const d2 = disposer()

		const pointer = d2.disposable(new PointerSource())
		const keyboard = d2.disposable(new KeyboardSource())
		const source = d2.disposable(new Sources(keyboard, pointer))

		const controller = d2.disposable(new Controller({
			source,
			bindings: profile.bindings,
		}))

		deck.hub.plug(controller)

		deck.controls.attach(controller, {
			icon: devicesSvg,
			handle: "standard",
			name: "mouse/keyboard",
			tooltip: "",
			defaultProfileKey: key,
		})

		d2.schedule(() => {
			deck.hub.remove(controller)
			deck.controls.detach(controller)
		})

		schedule(d2.dispose)
		return {controller, pointer, keyboard, source, dispose: d2.dispose}
	}

	function registerElements() {
		register(elements)
	}

	return {
		deck,
		gamepads,
		mouseKeyboard,
		visualizer,
		elements,
		registerElements,
		encodeAll: deck.hub.encodeAll.bind(deck.hub),
		dispose,
	}
}

