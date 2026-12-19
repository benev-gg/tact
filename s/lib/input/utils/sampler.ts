
import {arraylimit} from "@e280/stz"
import {Sample, Source} from "../types.js"

const limit = 1024

export class Sampler {
	#off
	#source
	#samples: Sample[] = []

	constructor(source: Source) {
		this.#source = source
		this.#off = source.onSample(sample => {
			this.#samples.push(sample)
			this.#samples = arraylimit(this.#samples, limit)
		})
	}

	take() {
		this.#source.poll?.()
		const samples = this.#samples
		this.#samples = []
		return samples
	}

	[Symbol.dispose](){
		this.#off()
	}
}

