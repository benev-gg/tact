
import {scope} from "@e280/stz"
import {IdbMagazine, idbOpen, Kv} from "@e280/kv"

export async function setupKv(
		namespace: string,
		kv: Kv | undefined,
	) {

	using disposer = scope()

	if (!kv) {
		const idb = await idbOpen(namespace, "kv")
		disposer.defer(() => idb.db.close())
		const magazine = new IdbMagazine(idb)
		kv = new Kv(magazine)
	}

	return disposer.moveInto({kv})
}

