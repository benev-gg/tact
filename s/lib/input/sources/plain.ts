
import {scope, subby} from "@e280/stz"
import {Sample, Source} from "../types.js"

export class PlainSource implements Source {
	readonly onSample
	protected readonly disposer

	constructor() {
		this.disposer = scope()
		this.onSample = this.disposer(subby<[sample: Sample]>())
	}

	[Symbol.dispose](){
		this.disposer.dispose()
	}
}

