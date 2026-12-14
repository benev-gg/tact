
import {until} from "lit/directives/until.js"
import type {Language} from "../deck/language.js"

export function lazyEditor<E>(
		load: () => Promise<Language<E>["render"]>,
	): Language<E>["render"] {

	let editor: Language<E>["render"] | undefined
	let loading: Promise<Language<E>["render"]> | undefined

	return options => {
		if (editor)
			return editor(options)

		loading ??= load().then(render => editor = render)
		return until(loading.then(render => render(options)))
	}
}
