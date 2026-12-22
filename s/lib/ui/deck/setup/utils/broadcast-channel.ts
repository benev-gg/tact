
import {disposableScope} from "@e280/stz"

export async function setupBroadcastChannel(
		namespace: string,
		broadcastChannel: BroadcastChannel | undefined,
	) {

	using scope = disposableScope()

	if (!broadcastChannel) {
		const bc = new BroadcastChannel(namespace)
		scope.defer(() => bc.close())
		broadcastChannel = bc
	}

	return scope.moveInto({broadcastChannel})
}

