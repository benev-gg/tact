
import {html} from "lit"

import {modifierKey} from "../modifier.js"
import {SimpleButton} from "./types.js"

function formatShortcut([code, modifiers]: SimpleButton) {
	const modifier = modifierKey(code)
	const parts = []

	if (modifiers?.ctrl && modifier !== "ctrl") parts.push("ctrl")
	if (modifiers?.alt && modifier !== "alt") parts.push("alt")
	if (modifiers?.shift && modifier !== "shift") parts.push("shift")
	if (modifiers?.meta && modifier !== "meta") parts.push("meta")

	parts.push(code)

	return parts.join(" + ")
}

export function renderShortcutButton(
		shortcut: SimpleButton | undefined,
		isRecording: boolean,
		toggleRecording: (event: Event) => void,
	) {

	const label = shortcut ? formatShortcut(shortcut) : "+ Add shortcut"
	const title = shortcut ? "Change shortcut" : "Add shortcut"

	return html`
		<button
			class="shortcut ${shortcut ? "" : "add"}"
			part="shortcut"
			type=button
			title="${isRecording ? "Cancel recording" : title}"
			?data-recording="${isRecording}"
			@click="${toggleRecording}">
			${isRecording ? "Press a key or mouse button…" : label}
		</button>
	`
}
