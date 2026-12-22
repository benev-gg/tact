
import {html} from "lit"
import {disposableScope, Off} from "@e280/stz"
import {Content, lightView, useSignal, useUnmount} from "@e280/sly"

import keyCapSvg from "../../../icons/akar/key-cap.svg.js"
import backspaceSvg from "../../../icons/akar/backspace.svg.js"

import crossSvg from "../../../icons/akar/cross.svg.js"
import {Expression} from "../../../../input/expression.js"
import {captureKeyChord} from "../parts/capture-key-chord.js"
import {captureGamepadChord} from "../parts/capture-gamepad-chord.js"
import {capturePointerChord} from "../parts/capture-pointer-chord.js"

export const RecorderView = lightView((
		isReadonly: boolean,
		update: (e: Expression) => void,
		reset: (() => void) | undefined,
		content: Content,
	) => {

	const $recording = useSignal<null | Off>(null)
	const haltRecording = () => $recording()?.()

	const startRecording = () => {
		using scope = disposableScope()
		scope.defer(() => $recording(null))
		scope(captureKeyChord(update, haltRecording))
		scope(captureGamepadChord(update, haltRecording))
		scope(capturePointerChord(update, haltRecording))
		$recording(scope.moveOff())
	}


	function toggleRecording() {
		if ($recording()) haltRecording()
		else startRecording()
	}

	function haltAndReset() {
		haltRecording()
		reset?.()
	}

	useUnmount(haltRecording)

	return html`
		<div class=recorder ?data-recording="${!!$recording()}">
			${content}
			${isReadonly ? null : html`
				<button
					class=record
					theme-button=naked
					title="record a keypress"
					@click=${toggleRecording}>
					${$recording()
						? crossSvg
						: keyCapSvg}
				</button>

				<button
					theme-button=naked
					title="reset to default"
					@click=${haltAndReset}
					?disabled="${!reset}">
					${backspaceSvg}
				</button>
			`}
		</div>
	`
})

