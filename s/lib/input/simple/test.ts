
import {expect, suite, test} from "@e280/science"

import {quickbind} from "../testing/quickbind.js"
import {compileSimpleBindings} from "./compile.js"

export default suite({
	"compile bindings": test(async() => {
		const bindings = compileSimpleBindings({
			playback: {play: [["Space", null, null]]},
			delete: [["Backspace", null, null], ["Delete", null, null]],
			unassigned: [],
		})
		expect(bindings.playback.play).deep(["*", ["mod"], "Space"])
		expect(bindings.delete).deep(["max", ["*", ["mod"], "Backspace"], ["*", ["mod"], "Delete"]])
		expect(bindings.unassigned).is(null)
	}),
	"exact modifiers": test(async() => {
		const {undo} = compileSimpleBindings({undo: [["KeyZ", {ctrl: true}, null]]})
		const {sample, solve} = quickbind(undo)
		sample({code: "KeyZ", value: 1})
		expect(solve(1000).value).is(0)
		sample({code: "ControlLeft", value: 1})
		expect(solve(1100).value).is(1)
		sample({code: "ShiftLeft", value: 1})
		expect(solve(1200).value).is(0)
	}),
	"timing": {
		"tap with modifiers": test(async() => {
			const {tap} = compileSimpleBindings({
				tap: [["KeyZ", {ctrl: true}, ["tap", 500]]],
			})
			const {sample, solve} = quickbind(tap)
			sample({code: "KeyZ", value: 1})
			solve(0)
			sample({code: "ControlLeft", value: 1})
			solve(1000)
			sample({code: "KeyZ", value: 0})
			expect(solve(1100).value).is(1)
		}),
		"hold with modifiers": test(async() => {
			const {hold} = compileSimpleBindings({hold: [["KeyZ", {ctrl: true}, ["hold", 500]]]})
			const {sample, solve} = quickbind(hold)
			sample({code: "KeyZ", value: 1}, {code: "ControlLeft", value: 1})
			solve(1200)
			expect(solve(1800).value).is(1)
			sample({code: "ControlLeft", value: 0})
			expect(solve(1900).value).is(0)
		}),
	},
})

