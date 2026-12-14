
import {assignProfile} from "./fns.js"
import {BindingTree} from "../../language.js"
import {ControlsData} from "./data.js"
import {ProfileKey} from "../../types.js"
import {Controller} from "../../../../input/controller.js"

export class Assignments<B extends BindingTree<E>, E> {
	#data

	constructor(data: ControlsData<B, E>) {
		this.#data = data
	}

	async assign(controller: Controller, profileKey: ProfileKey) {
		await assignProfile(this.#data, controller, profileKey)
		this.#data.subby.publish()
	}

	assignedProfileKeyOf(controller: Controller) {
		const {assignments} = this.#data
		return assignments.get(controller) ?? this.#data.profiles.fallback.key
	}
}

