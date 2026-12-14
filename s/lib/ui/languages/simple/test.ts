
import {expect, suite, test} from "@e280/science"

import {quickbind} from "../../../input/testing/quickbind.js"
import {SimpleLanguage} from "./language.js"
import {compileBindings} from "../../deck/language.js"

export default suite({
	"buttons and alternatives": test(async() => {
		const {sample, solve} = quickbind(compileBindings({
			delete: ["simple", ["Backspace", null, null], ["Delete", null, null]],
			unassigned: ["simple"],
		}, SimpleLanguage))

		sample({code: "Delete", value: 1})
		const inputs = solve(1000)
		expect(inputs.delete.value).is(1)
		expect(inputs.unassigned.value).is(0)
	}),
	"exact modifiers": test(async() => {
		const {sample, solve} = quickbind(SimpleLanguage.compile(["simple", ["KeyZ", {ctrl: true}, null]]))
		sample({code: "KeyZ", value: 1})
		expect(solve(1000).value).is(0)
		sample({code: "ControlLeft", value: 1})
		expect(solve(1100).value).is(1)
		sample({code: "ShiftLeft", value: 1})
		expect(solve(1200).value).is(0)
	}),
	"timing": {
		"tap with modifiers": test(async() => {
			const {sample, solve} = quickbind(SimpleLanguage.compile(["simple", ["KeyZ", {ctrl: true}, ["tap", 500]]]))
			sample({code: "KeyZ", value: 1})
			solve(0)
			sample({code: "ControlLeft", value: 1})
			solve(1000)
			sample({code: "KeyZ", value: 0})
			expect(solve(1100).value).is(1)
		}),
		"hold with modifiers": test(async() => {
			const {sample, solve} = quickbind(SimpleLanguage.compile(["simple", ["KeyZ", {ctrl: true}, ["hold", 500]]]))
			sample({code: "KeyZ", value: 1}, {code: "ControlLeft", value: 1})
			solve(1200)
			expect(solve(1699).value).is(0)
			expect(solve(1700).value).is(1)
			sample({code: "ControlLeft", value: 0})
			expect(solve(1900).value).is(0)
		}),
	},
})
