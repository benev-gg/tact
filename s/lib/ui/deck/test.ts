
import {deepEqual} from "@e280/stz"
import {suite, test, expect} from "@e280/science"
import {applyDelta, normalizeDelta} from "./controls/internal/delta.js"

export default suite({
	"normalizeDelta": {
		"keeps valid overrides": test(async() => {
			const normalized = normalizeDelta({a: "KeyA"}, {a: "KeyX"})
			expect(deepEqual(normalized, {a: "KeyX"})).ok()
		}),

		"drops obsolete overrides": test(async() => {
			const normalized = normalizeDelta({a: "KeyA"}, {b: "KeyB"})
			expect(deepEqual(normalized, {})).ok()
		}),

		"prunes empty groups": test(async() => {
			const normalized = normalizeDelta(
				{group: {a: "KeyA"}},
				{group: {b: "KeyB"}},
			)
			expect(deepEqual(normalized, {})).ok()
		}),

		"drops incompatible shapes": test(async() => {
			const normalized = normalizeDelta(
				{a: "KeyA", b: {c: "KeyC"}},
				{a: {d: "KeyD"}, b: "KeyB"},
			)
			expect(deepEqual(normalized, {})).ok()
		}),

		"preserves null and zero": test(async() => {
			const normalized = normalizeDelta(
				{a: "KeyA", b: "KeyB"},
				{a: null, b: 0},
			)
			expect(deepEqual(normalized, {a: null, b: 0})).ok()
		}),

		"preserves root expressions": test(async() => {
			expect(normalizeDelta("KeyA", null) === null).ok()
		}),
	},

	"applyDelta": {
		"applies valid overrides": test(async() => {
			const applied = applyDelta({a: "KeyA"}, {a: "KeyX"})
			expect(deepEqual(applied, {a: "KeyX"})).ok()
		}),

		"inherits untouched bindings": test(async() => {
			const applied = applyDelta(
				{a: "KeyA", b: "KeyB"},
				{a: "KeyX"},
			)
			expect(deepEqual(applied, {a: "KeyX", b: "KeyB"})).ok()
		}),

		"ignores obsolete overrides": test(async() => {
			const applied = applyDelta({a: "KeyA"}, {b: "KeyB"})
			expect(deepEqual(applied, {a: "KeyA"})).ok()
		}),

		"ignores incompatible shapes": test(async() => {
			const bindings = {a: "KeyA", b: {c: "KeyC"}}
			const applied = applyDelta(
				bindings,
				{a: {d: "KeyD"}, b: "KeyB"},
			)
			expect(deepEqual(applied, bindings)).ok()
		}),

		"applies nested overrides": test(async() => {
			const applied = applyDelta(
				{group: {a: "KeyA", b: "KeyB"}},
				{group: {a: "KeyX"}},
			)
			expect(deepEqual(applied, {
				group: {a: "KeyX", b: "KeyB"},
			})).ok()
		}),

		"preserves null and zero": test(async() => {
			const applied = applyDelta(
				{a: "KeyA", b: "KeyB"},
				{a: null, b: 0},
			)
			expect(deepEqual(applied, {a: null, b: 0})).ok()
		}),

		"replaces expressions atomically": test(async() => {
			const applied = applyDelta(
				{a: ["+", "KeyA", "KeyB"]},
				{a: ["*", "KeyX", 2]},
			)
			expect(deepEqual(applied, {
				a: ["*", "KeyX", 2],
			})).ok()
		}),

		"applies root expressions": test(async() => {
			expect(applyDelta("KeyA", null) === null).ok()
		}),

		"ignores empty deltas": test(async() => {
			const bindings = {a: "KeyA", b: {c: "KeyC"}}
			expect(deepEqual(applyDelta(bindings, {}), bindings)).ok()
		}),

		"normalization doesn't affect resolution": test(async() => {
			const bindings = {a: "KeyA", b: {c: "KeyC"}}
			const delta = {a: "KeyX", b: {d: "KeyD"}, e: "KeyE"}

			expect(deepEqual(
				applyDelta(bindings, delta),
				applyDelta(bindings, normalizeDelta(bindings, delta)),
			)).ok()
		}),
	},
})

