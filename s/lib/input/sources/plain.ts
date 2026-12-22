
import {disposableScope, subby} from "@e280/stz"
import {Sample, Source} from "../types.js"

export class PlainSource implements Source {
	readonly onSample
	protected readonly scope

	constructor() {
		this.scope = disposableScope()
		this.onSample = this.scope(subby<[sample: Sample]>())
	}

	[Symbol.dispose](){
		this.scope.dispose()
	}
}

