
import {Kv} from "@e280/kv"
import {deepEqual} from "@e280/stz"
import {suite, test, expect} from "@e280/science"
import {Controls} from "./controls/controls.js"
import {Controller} from "../../input/controller.js"
import {PlainSource} from "../../input/sources/plain.js"
import {Bindings} from "../../input/types.js"
import {StandardLanguage} from "../languages/standard/language.js"
import * as deltas from "./controls/internal/delta.js"

const normalizeDelta = (bindings: Bindings, delta: Bindings) =>
	deltas.normalizeDelta(bindings, delta, StandardLanguage.isExpression)

const applyDelta = (bindings: Bindings, delta: Bindings | undefined) =>
	deltas.applyDelta(bindings, delta, StandardLanguage.isExpression)

function setupControls(kv = new Kv()) {
	const presets = {
		keyboard: {
			label: "keyboard",
			bindings: {jump: "Space", attack: "KeyF"},
		},
		gamepad: {
			label: "gamepad",
			bindings: {jump: "Button0", attack: "Button1"},
		},
	}
	const controls = new Controls({kv, presets})
	return {kv, presets, controls}
}

export default suite({
	"controls": {
		"player starts with default preset": test(async() => {
			const {controls, presets} = setupControls()
			expect(controls.selectedProfileKey).is("keyboard")
			expect(controls.profiles.get().bindings)
				.deep(presets.keyboard.bindings)
			expect(controls.profiles.customs.length).is(0)
		}),

		"player customizes a preset": test(async() => {
			const {controls, presets} = setupControls()
			const {profiles} = controls

			const key = await profiles.clone("keyboard")
			await profiles.update(key, {delta: {jump: "KeyJ"}})

			expect(profiles.get(key).bindings).deep({
				jump: "KeyJ",
				attack: "KeyF",
			})

			expect(profiles.get("keyboard").bindings)
				.deep(presets.keyboard.bindings)
		}),

		"player duplicates a custom": test(async() => {
			const {controls: {profiles}} = setupControls()

			const original = await profiles.clone("keyboard")
			await profiles.update(original, {delta: {jump: "KeyJ"}})

			const copy = await profiles.clone(original)
			expect(profiles.get(copy).basedOn).is("keyboard")
			expect(profiles.get(copy).bindings)
				.deep(profiles.get(original).bindings)

			await profiles.update(copy, {delta: {jump: "KeyK"}})

			expect(profiles.get(original).bindings.jump).is("KeyJ")
			expect(profiles.get(copy).bindings.jump).is("KeyK")

			await profiles.delete(original)
			expect(profiles.get(copy).bindings.jump).is("KeyK")
		}),

		"player returns to the game later": test(async() => {
			const {controls, kv} = setupControls()

			const key = await controls.profiles.clone("keyboard")
			await controls.profiles.update(key, {
				label: "my controls",
				delta: {jump: "KeyJ"},
			})
			await controls.setSelectedProfileKey(key)

			const fresh = setupControls(kv).controls
			await fresh.load()

			expect(fresh.selectedProfileKey).is(key)
			expect(fresh.profiles.get(key).label).is("my controls")
			expect(fresh.profiles.get(key).bindings).deep({
				jump: "KeyJ",
				attack: "KeyF",
			})
		}),

		"player edits an actively assigned profile": test(async() => {
			const {controls, presets} = setupControls()
			const source = new PlainSource()
			const controller = new Controller({
				source,
				bindings: presets.keyboard.bindings,
			})

			try {
				controls.attach(controller, {
					handle: "keyboard",
					name: "keyboard",
					tooltip: "",
					icon: "",
					defaultProfileKey: "keyboard",
				})

				const key = await controls.profiles.clone("keyboard")
				await controls.assignments.assign(controller, key)
				await controls.profiles.update(key, {
					delta: {jump: "KeyJ"},
				})

				expect(controller.bindings.jump).is("KeyJ")

				await controls.profiles.delete(key)

				expect(controller.bindings)
					.deep(presets.keyboard.bindings)
			}
			finally {
				controls.detach(controller)
				controller.dispose()
				source.dispose()
			}
		}),

		"player retains customizations across game updates": test(async() => {
			const {controls, kv} = setupControls()

			const key = await controls.profiles.clone("keyboard")
			await controls.profiles.update(key, {
				delta: {
					jump: "KeyJ",
					attack: "KeyX",
				},
			})
			await controls.setSelectedProfileKey(key)

			// developer updates the game:
			// - changes the default jump binding
			// - removes attack
			// - introduces sprint
			const fresh = new Controls({
				kv,
				presets: {
					keyboard: {
						label: "keyboard",
						bindings: {
							jump: "KeyU",
							sprint: "ShiftLeft",
						},
					},
				},
			})

			await fresh.load()

			expect(fresh.selectedProfileKey).is(key)
			expect(fresh.profiles.has(key)).is(true)
			expect(fresh.profiles.get(key).bindings).deep({
				jump: "KeyJ",
				sprint: "ShiftLeft",
			})

			// player resets their jump override
			await fresh.profiles.update(key, {delta: {}})

			expect(fresh.profiles.has(key)).is(true)
			expect(fresh.profiles.get(key).bindings).deep({
				jump: "KeyU",
				sprint: "ShiftLeft",
			})
		}),
	},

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

