
import {disposer, ev} from "@e280/stz"
import {Hub} from "../hub.js"
import {Deck, Presets} from "../types.js"
import {setupKv} from "./utils/kv.js"
import {SetupParams} from "./types.js"
import {Controls} from "../controls/controls.js"
import {firstPreset} from "../utils/first-preset.js"
import {Expression} from "../../../input/expression.js"
import {Bindings} from "../../../input/types.js"
import {BindingTree, compileBindings} from "../language.js"
import {deckNamespace, languagePartition} from "../utils/namespace.js"
import {setupBroadcastChannel} from "./utils/broadcast-channel.js"

export function setupDeck<B extends Bindings>(params: SetupParams<B>): Promise<Deck<B>>
export function setupDeck<const P extends Presets<BindingTree<E>>, E>(
	params: SetupParams<BindingTree<E>, E> & {presets: P},
): Promise<Deck<P[keyof P]["bindings"], E>>
export function setupDeck<B extends BindingTree<E>, E>(params: SetupParams<B, E>): Promise<Deck<B, E>>
export async function setupDeck<const B extends BindingTree<E>, E = Expression>(
		params: SetupParams<B, E>,
	): Promise<Deck<B, E>> {

	const {dispose, schedule, disposable} = disposer()
	const namespace = deckNamespace(params.namespace)

	try {
		const {kv} = disposable(await setupKv(namespace, params.kv))
		const {maxPlayers, labels} = params
		const controls = new Controls<B, E>({...params, kv})
		const {language} = controls
		const {bindings} = firstPreset(params.presets).profile
		const hub = new Hub(compileBindings<B, E>(bindings, language))

		const channelName = languagePartition(namespace, language.name) ?? namespace
		const {broadcastChannel} = disposable(
			await setupBroadcastChannel(channelName, params.broadcastChannel)
		)

		schedule(ev(broadcastChannel, {
			message: ({data}: MessageEvent) => {
				if (data?.namespace === channelName ||
						(!params.broadcastChannel && channelName === namespace &&
							data && Object.keys(data).length === 0))
					return controls.load()
			},
		}))
		schedule(controls.on(() => broadcastChannel.postMessage({namespace: channelName})))

		await controls.load()
		return {hub, controls, maxPlayers, labels, dispose}
	}
	catch (error) {
		dispose()
		throw error
	}
}
