
import {html} from "lit"
import {lightView, useSignal, useUnmount} from "@e280/sly"

import {mod} from "../../input/utils/mod.js"
import {captureShortcut} from "./capture.js"
import {SimpleButton} from "../../input/simple/types.js"

function formatShortcut([code, modifiers]: SimpleButton) {
	const modifier = mod(code)
	const parts = []

	if (modifiers?.ctrl && modifier !== "ctrl") parts.push("ctrl")
	if (modifiers?.alt && modifier !== "alt") parts.push("alt")
	if (modifiers?.shift && modifier !== "shift") parts.push("shift")
	if (modifiers?.meta && modifier !== "meta") parts.push("meta")

	parts.push(code)

	return parts.join(" + ")
}

export const ShortcutView = lightView((
		shortcut: SimpleButton | undefined,
		onCapture: (shortcut: SimpleButton) => void,
		isReadonly = false,
	) => {

	const $recording = useSignal<null | (() => void)>(null)

	const removeRecording = () => $recording(null)

	const startRecording = (button: HTMLButtonElement) => {
		$recording(captureShortcut(button, onCapture, removeRecording))
	}

	const haltRecording = () => $recording()?.()

	function toggleRecording(event: Event) {
		if ($recording()) haltRecording()
		else startRecording(event.currentTarget as HTMLButtonElement)
	}

	useUnmount(haltRecording)

	const isRecording = !!$recording()
	const label = shortcut ? formatShortcut(shortcut) : "+ Add shortcut"
	const title = shortcut ? "Change shortcut" : "Add shortcut"

	return html`
		<button
			class="shortcut ${shortcut ? "" : "add"}"
			part="shortcut"
			type=button
			?disabled="${isReadonly}"
			title="${isRecording ? "Cancel recording" : title}"
			?data-recording="${isRecording}"
			@click="${toggleRecording}">
			${isRecording ? "Press a key or mouse button…" : label}
		</button>
	`
})

