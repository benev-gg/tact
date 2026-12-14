
import {disposer} from "@e280/stz"
import {register} from "@e280/sly"

import {setupDeck} from "./deck.js"
import {Presets} from "../types.js"
import {SetupParams} from "./types.js"
import {BindingTree} from "../language.js"
import {Expression} from "../../../input/expression.js"
import {Bindings} from "../../../input/types.js"
import {autoGamepads} from "../auto-gamepads.js"
import {ellipsis} from "../../../utils/ellipsis.js"
import {Controller} from "../../../input/controller.js"
import {Sources} from "../../../input/sources/sources.js"
import {Visualizer} from "../../views/visualizer/visualizer.js"
import {PointerSource} from "../../../input/sources/pointer.js"
import {KeyboardSource} from "../../../input/sources/keyboard.js"

import {makeDeckElement} from "../../views/deck/view.js"
import {makeCustomizeElement} from "../../views/customize/view.js"
import {makeVisualizerElement} from "../../views/visualizer/view.js"
import {makeControllersElement} from "../../views/controllers/view.js"

import devicesSvg from "../../icons/akar/devices.svg.js"
import gameControllerSvg from "../../icons/akar/game-controller.svg.js"

export type Tact<B extends BindingTree<E> = any, E = Expression> = (
	Awaited<ReturnType<typeof setup<B, E>>>
)

export const setupTact: {
	<B extends Bindings>(params: SetupParams<B>): Promise<Tact<B>>
	<const P extends Presets<BindingTree<E>>, E>(
		params: SetupParams<BindingTree<E>, E> & {presets: P},
	): Promise<Tact<P[keyof P]["bindings"], E>>
	<B extends BindingTree<E>, E>(params: SetupParams<B, E>): Promise<Tact<B, E>>
} = setup

async function setup<B extends BindingTree<E>, E>(params: SetupParams<B, E>) {
	const {dispose, schedule, disposable} = disposer()

	const deck = disposable(await setupDeck<B, E>(params))
	const {fallbackProfileKey} = deck.controls
	const visualizer = new Visualizer()

	const elements = {
		TactDeck: makeDeckElement(deck),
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
				defaultProfileKey: defaultProfileKey ?? fallbackProfileKey,
			})
			return () => deck.controls.detach(controller)
		})
		schedule(stop)
		return stop
	}

	function mouseKeyboard() {
		const d2 = disposer()

		const pointer = d2.disposable(new PointerSource())
		const keyboard = d2.disposable(new KeyboardSource())
		const source = d2.disposable(new Sources(keyboard, pointer))

		const controller = d2.disposable(new Controller({
			source,
			bindings: deck.hub.bindings,
		}))

		deck.hub.plug(controller)

		deck.controls.attach(controller, {
			icon: devicesSvg,
			handle: "standard",
			name: "mouse/keyboard",
			tooltip: "",
			defaultProfileKey: fallbackProfileKey,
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

