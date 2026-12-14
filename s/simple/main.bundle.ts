
import {cycle, nap} from "@e280/stz"
import {setupTact, SimpleLanguage} from "../lib/index.js"

const tact = await setupTact({
	maxPlayers: 1,
	namespace: "demo",
	language: SimpleLanguage,
	presets: {
		keyboard: {
			label: "Keyboard and mouse",
			bindings: {
				movement: {
					jump: ["simple", ["Space", null, null], ["KeyJ", null, null]],
					sprint: ["simple", ["KeyW", {shift: true}, ["hold", 300]]],
				},
				actions: {
					interact: ["simple", ["KeyE", null, ["tap", 250]]],
					undo: ["simple", ["KeyZ", {ctrl: true}, null]],
				},
			},
		},
		gamepad: {
			label: "Gamepad",
			bindings: {
				movement: {
					jump: ["simple", ["gamepad.1", null, null]],
					sprint: ["simple", ["gamepad.2", null, ["hold", 300]]],
				},
				actions: {
					interact: ["simple", ["gamepad.3", null, ["tap", 250]]],
					undo: ["simple"],
				},
			},
		},
	},
})

tact.mouseKeyboard()
tact.gamepads("gamepad")
tact.registerElements()

cycle(async() => {
	tact.visualizer.update(tact.encodeAll())
	await nap(1000 / 60)
})
