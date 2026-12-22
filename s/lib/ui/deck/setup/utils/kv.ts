
import {disposableScope} from "@e280/stz"
import {IdbMagazine, idbOpen, Kv} from "@e280/kv"

export async function setupKv(
		namespace: string,
		kv: Kv | undefined,
	) {

	using scope = disposableScope()

	if (!kv) {
		const idb = await idbOpen(namespace, "kv")
		scope.defer(() => idb.db.close())
		const magazine = new IdbMagazine(idb)
		kv = new Kv(magazine)
	}

	return scope.moveInto({kv})
}

