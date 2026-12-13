
import {disposer, ev, obfilter} from "@e280/stz"

import {mod} from "../../input/utils/mod.js"
import {SimpleButton} from "../../input/simple/types.js"
import {mouseButton} from "../../input/utils/mouse-button.js"

function modifiers(event: KeyboardEvent | MouseEvent) {
	const result = obfilter({
		ctrl: event.ctrlKey,
		alt: event.altKey,
		shift: event.shiftKey,
		meta: event.metaKey,
	}, value => value)
	return Object.keys(result).length ? result : null
}

export function captureShortcut(
		button: HTMLButtonElement,
		update: (shortcut: SimpleButton) => void,
		onDone: () => void,
	) {

	const {dispose, schedule} = disposer()
	schedule(onDone)

	let key: SimpleButton | undefined
	let pointer: SimpleButton | undefined

	const finish = (shortcut: SimpleButton) => {
		dispose()
		update(shortcut)
	}

	schedule(ev(window, {
		blur: dispose,
		keydown: (event: KeyboardEvent) => {
			event.preventDefault()
			if (event.repeat) return

			const hasPrimaryKey = key && !mod(key[0])
			if (hasPrimaryKey && mod(event.code)) return

			key = [event.code, modifiers(event), null]
		},

		keyup: (event: KeyboardEvent) => {
			event.preventDefault()
			if (key?.[0] === event.code) finish(key)
		},

		mousedown: (event: MouseEvent) => {
			if (event.composedPath().includes(button)) return
			event.preventDefault()
			pointer = [mouseButton(event.button), modifiers(event), null]
		},

		mouseup: (event: MouseEvent) => {
			if (pointer?.[0] !== mouseButton(event.button)) return
			event.preventDefault()
			finish(pointer)
		},

		contextmenu: (event: MouseEvent) => event.preventDefault(),
	}))

	return dispose
}

