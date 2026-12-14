
import {Kv} from "@e280/kv"
import {expect, suite, test} from "@e280/science"

import {setupDeck} from "./setup/deck.js"
import {BindingTree, Language} from "./language.js"
import {Players} from "./players.js"
import {Decoder} from "../../input/decoder.js"
import {Controller} from "../../input/controller.js"
import {PlainSource} from "../../input/sources/plain.js"
import {isCompatible} from "../../input/investigate/is-compatible.js"
import {SimpleLanguage} from "../languages/simple/language.js"
import {SimpleExpression} from "../languages/simple/types.js"
import {StandardLanguage} from "../languages/standard/language.js"
import {applyDelta, normalizeDelta} from "./controls/internal/delta.js"
import type {setupTact} from "./setup/tact.js"

const keyboard = {
	movement: {jump: ["simple", ["Space", null, null]]},
	actions: {use: ["simple", ["KeyE", null, null]]},
} satisfies BindingTree<SimpleExpression>

const presets = {
	keyboard: {label: "Keyboard", bindings: keyboard},
	alternate: {label: "Alternate", bindings: {
		movement: {jump: ["simple", ["KeyJ", null, null]]},
		actions: {use: ["simple"]},
	} satisfies BindingTree<SimpleExpression>},
}

const meta = {
	handle: "keyboard",
	name: "Keyboard",
	icon: "",
	tooltip: "",
	defaultProfileKey: "keyboard",
}

class Channel extends EventTarget implements BroadcastChannel {
	readonly name = "shared channel"
	onmessage = null
	onmessageerror = null
	peer?: Channel

	postMessage(data: unknown) {
		this.peer?.dispatchEvent(new MessageEvent("message", {data}))
	}

	close() {}
}

// Typechecked by the build. Both setup APIs must infer the structure of inline presets.
async function checkTactInference(setup: typeof setupTact) {
	const standard = await setup({
		maxPlayers: 1,
		presets: {keyboard: {label: "Keyboard", bindings: {movement: {jump: ["*", "Space", 2]}}}},
	})
	const simple = await setup({
		maxPlayers: 1,
		language: SimpleLanguage,
		presets: {keyboard: {label: "Keyboard", bindings: {movement: {jump: ["simple"]}}}},
	})

	new Decoder(standard.deck.hub.bindings).inputs.movement.jump.value satisfies number
	new Decoder(simple.deck.hub.bindings).inputs.movement.jump.value satisfies number
	simple.deck.controls.profiles.get().bindings.movement.jump satisfies SimpleExpression
	// @ts-expect-error The input shape contains only authored actions.
	new Decoder(simple.deck.hub.bindings).inputs.movement.dash
	// @ts-expect-error Authoring expressions in profile deltas use the selected language.
	await simple.deck.controls.profiles.update("custom", {delta: {movement: {jump: "Space"}}})
}

export default suite({
	"standard deck loads the existing storage layout and retains its input shape": test(async() => {
		const kv = new Kv()
		const storage = kv.scope("controls")
		await storage.scope("customs").set("old", {
			label: "Old profile",
			basedOn: "keyboard",
			delta: {movement: {jump: ["*", "KeyJ", 2]}},
		})
		await storage.scope("preferences").set("keyboard", "old")
		await storage.cell("selectedProfile").set("old")

		const deck = await setupDeck({
			maxPlayers: 1,
			namespace: "legacy",
			kv,
			presets: {keyboard: {label: "Keyboard", bindings: {movement: {jump: "Space"}}}},
		})
		const source = new PlainSource()
		const controller = new Controller({source, bindings: deck.hub.bindings})
		try {
			expect(deck.controls.language).is(StandardLanguage)
			expect(deck.controls.selectedProfileKey).is("old")
			deck.controls.attach(controller, meta)
			expect(controller.bindings.movement.jump).deep(["*", "KeyJ", 2])
			const input = new Decoder(deck.hub.bindings).inputs.movement.jump
			expect(input.value).is(0)
		}
		finally {
			controller.dispose()
			source.dispose()
			deck.dispose()
		}
	}),
	"object expressions work in nested deltas and as root bindings": test(async() => {
		type Key = {key: string}
		const language: Language<Key> = {
			name: "key",
			isExpression: (value): value is Key => (
				typeof value === "object" && value !== null &&
				"key" in value && typeof value.key === "string"
			),
			compile: expression => expression.key,
			render: ({expression}) => expression.key,
		}

		const bindings = {nested: {jump: {key: "Space"}, use: {key: "KeyE"}}}
		const delta = {
			nested: {jump: {key: "KeyJ"}, use: {unexpected: {key: "KeyU"}}},
			removed: {key: "KeyR"},
		}
		const normalized = normalizeDelta(bindings, delta, language.isExpression)
		expect(normalized).deep({nested: {jump: {key: "KeyJ"}}})
		expect(applyDelta(bindings, normalized, language.isExpression)).deep({
			nested: {jump: {key: "KeyJ"}, use: {key: "KeyE"}},
		})

		const deck = await setupDeck({
			kv: new Kv(),
			maxPlayers: 1,
			language,
			presets: {keyboard: {label: "Keyboard", bindings: {key: "Space"}}},
		})
		const {profiles} = deck.controls
		try {
			expect(deck.hub.bindings).is("Space")
			const custom = await profiles.clone("keyboard")
			await profiles.update(custom, {delta: {key: "KeyJ"}})
			expect(profiles.get(custom).bindings.key).is("KeyJ")
			await profiles.update(custom, {delta: undefined})
			expect(profiles.get(custom).bindings.key).is("Space")
		}
		finally {
			deck.dispose()
		}
	}),
	"simple profiles preserve authoring data and rebind compatible inputs": test(async() => {
		const kv = new Kv()
		let compilations = 0
		const language: Language<SimpleExpression> = {
			...SimpleLanguage,
			compile(expression) {
				compilations++
				return SimpleLanguage.compile(expression)
			},
		}
		const params = {maxPlayers: 1, presets, language, kv}
		const deck = await setupDeck(params)
		const {hub, controls} = deck
		const {profiles} = controls
		const source = new PlainSource()
		const controller = new Controller({source, bindings: hub.bindings})
		const players = new Players(hub.bindings)
		const player = hub.createPlayer()
		const useKey = (code: string, time: number) => {
			source.onSample.publish({code, value: 1})
			players.decodeAll(hub.encodeAll(time))
			const inputs = players.get(player)!
			source.onSample.publish({code, value: 0})
			return inputs.movement.jump.value
		}

		try {
			expect(compilations).is(2)
			expect(isCompatible(hub.bindings, {movement: {jump: null}, actions: {use: null}})).is(true)
			hub.plug(controller, player)
			controls.attach(controller, {...meta, defaultProfileKey: "alternate"})
			expect(useKey("KeyJ", 100)).is(1)
			const attached = compilations
			expect(useKey("Space", 200)).is(0)
			expect(compilations).is(attached)

			const custom = await profiles.create({
				label: "Custom",
				basedOn: "keyboard",
				delta: {movement: {jump: ["simple", ["KeyX", null, null]]}},
			})
			expect(compilations).is(attached)
			await controls.assignments.assign(controller, custom)
			expect(useKey("KeyX", 300)).is(1)

			const copy = await profiles.clone(custom)
			await profiles.update(copy, {delta: {movement: {jump: ["simple"]}}})
			expect(profiles.get(copy).bindings.movement.jump).deep(["simple"])
			expect(profiles.get(custom).bindings.movement.jump).deep(["simple", ["KeyX", null, null]])

			await profiles.update(custom, {delta: {movement: {jump: ["simple", ["KeyY", null, null]]}}})
			expect(useKey("KeyY", 400)).is(1)
			expect(profiles.get(custom).delta).deep({movement: {jump: ["simple", ["KeyY", null, null]]}})
			await controls.setSelectedProfileKey(custom)

			const restored = await setupDeck(params)
			try {
				expect(restored.controls.selectedProfileKey).is(custom)
				expect(restored.controls.profiles.get(custom).delta).deep(profiles.get(custom).delta)
				restored.controls.attach(controller, meta)
				expect(restored.controls.assignments.assignedProfileKeyOf(controller)).is(custom)
				expect(useKey("KeyY", 500)).is(1)
				await restored.controls.profiles.update(custom, {delta: {}})
				expect(restored.controls.profiles.get(custom).bindings).deep(keyboard)
				expect(useKey("Space", 600)).is(1)
			}
			finally {
				restored.controls.detach(controller)
				restored.dispose()
			}

			await controls.load()
			expect(useKey("Space", 700)).is(1)
			const loaded = compilations
			await controls.load()
			await profiles.update(custom, {label: "Renamed"})
			expect(compilations).is(loaded)

			await profiles.delete(custom)
			expect(controls.assignments.assignedProfileKeyOf(controller)).is("keyboard")
			expect(useKey("Space", 800)).is(1)
		}
		finally {
			controls.detach(controller)
			controller.dispose()
			source.dispose()
			deck.dispose()
		}
	}),
	"persistence and shared channels partition by language and application": test(async() => {
		const kv = new Kv()
		const sender = new Channel()
		const receiver = new Channel()
		sender.peer = receiver
		const params = {maxPlayers: 1, kv, namespace: "test.app"}
		const simpleParams = {...params, presets, language: SimpleLanguage}
		const publisher = await setupDeck({...simpleParams, broadcastChannel: sender})
		const subscriber = await setupDeck({...simpleParams, broadcastChannel: receiver})
		const otherApp = await setupDeck({...simpleParams, namespace: "other", broadcastChannel: receiver})
		const otherLanguage = await setupDeck({
			...simpleParams,
			language: {...SimpleLanguage, name: "other.language"},
			broadcastChannel: receiver,
		})
		const standard = await setupDeck({
			...params,
			presets: {keyboard: {label: "Keyboard", bindings: {jump: "Space"}}},
			broadcastChannel: receiver,
		})

		const source = new PlainSource()
		const publishingController = new Controller({source, bindings: publisher.hub.bindings})
		const subscribingController = new Controller({source, bindings: subscriber.hub.bindings})

		try {
			publisher.controls.attach(publishingController, meta)
			subscriber.controls.attach(subscribingController, meta)
			const decks = [subscriber, otherApp, otherLanguage, standard]
			const incoming = decks.map(({controls}) => {
				const loads: Promise<void>[] = []
				const load = controls.load.bind(controls)
				controls.load = () => {
					const promise = load()
					loads.push(promise)
					return promise
				}
				return loads
			})

			const key = await publisher.controls.profiles.clone("keyboard")
			await publisher.controls.profiles.update(key, {delta: {movement: {jump: ["simple"]}}})
			await publisher.controls.assignments.assign(publishingController, key)
			await publisher.controls.setSelectedProfileKey(key)
			await Promise.all(incoming.flat())
			expect(incoming.map(loads => loads.length)).deep([4, 0, 0, 0])
			expect(subscriber.controls.selectedProfileKey).is(key)
			expect(subscriber.controls.assignments.assignedProfileKeyOf(subscribingController)).is(key)
			expect(subscribingController.bindings.movement.jump).is(null)
			expect(subscriber.controls.profiles.get(key).bindings.movement.jump).deep(["simple"])

			for (const deck of [otherApp, otherLanguage, standard]) {
				await deck.controls.load()
				expect(deck.controls.selectedProfileKey).is("keyboard")
				expect(deck.controls.profiles.has(key)).is(false)
			}
		}
		finally {
			publishingController.dispose()
			subscribingController.dispose()
			source.dispose()
			for (const deck of [publisher, subscriber, otherApp, otherLanguage, standard])
				deck.dispose()
		}
	}),
})
