
import {register} from "@e280/sly"
import {disposableScope} from "@e280/stz"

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
import {makeCustomizeElement} from "../../views/customize/view.js"
import {makeVisualizerElement} from "../../views/visualizer/view.js"
import {makeControllersElement} from "../../views/controllers/view.js"

import devicesSvg from "../../icons/akar/devices.svg.js"
import gameControllerSvg from "../../icons/akar/game-controller.svg.js"

export type Tact = Awaited<ReturnType<typeof setupTact>>

export async function setupTact<B extends Bindings>(params: SetupParams<B>) {
	using scope = disposableScope()

	const deck = scope(await setupDeck(params))
	const first = firstPreset(deck.controls.presets)
	const visualizer = new Visualizer()
	const dynamicScope = scope(disposableScope())

	const elements = {
		TactDeck: makeDeckElement(deck),
		TactCustomize: makeCustomizeElement(deck),
		TactControllers: makeControllersElement(deck),
		TactVisualizer: makeVisualizerElement(visualizer),
	}

	function gamepads(defaultProfileKey?: string) {
		return dynamicScope(autoGamepads(deck.hub, (controller, source) => {
			const handle = `${source.pad.gamepad.id} ${source.pad.gamepad.index + 1}`
			deck.controls.attach(controller, {
				icon: gameControllerSvg,
				handle,
				tooltip: handle,
				name: ellipsis(handle, 32),
				defaultProfileKey: defaultProfileKey ?? first.key,
			})
			return () => deck.controls.detach(controller)
		}))
	}

	function mouseKeyboard() {
		using localScope = disposableScope()
		const {key, profile} = first

		const pointer = localScope(new PointerSource())
		const keyboard = localScope(new KeyboardSource())
		const source = localScope(new Sources(keyboard, pointer))

		const controller = localScope(new Controller({
			source,
			bindings: profile.bindings,
		}))

		deck.hub.plug(controller)
		localScope.defer(() => deck.hub.remove(controller))

		deck.controls.attach(controller, {
			icon: devicesSvg,
			handle: "standard",
			name: "mouse/keyboard",
			tooltip: "",
			defaultProfileKey: key,
		})
		localScope.defer(() => deck.controls.detach(controller))

		return dynamicScope(localScope.moveInto({controller, pointer, keyboard, source}))
	}

	function registerElements() {
		register(elements)
	}

	return scope.moveInto({
		deck,
		gamepads,
		mouseKeyboard,
		visualizer,
		elements,
		registerElements,
		encodeAll: deck.hub.encodeAll.bind(deck.hub),
	})
}

