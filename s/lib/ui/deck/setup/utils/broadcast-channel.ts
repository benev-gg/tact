
import {scope} from "@e280/stz"

export async function setupBroadcastChannel(
		namespace: string,
		broadcastChannel: BroadcastChannel | undefined,
	) {

	using disposer = scope()

	if (!broadcastChannel) {
		const bc = new BroadcastChannel(namespace)
		disposer.defer(() => bc.close())
		broadcastChannel = bc
	}

	return disposer.moveInto({broadcastChannel})
}

