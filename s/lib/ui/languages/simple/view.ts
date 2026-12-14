
import {html} from "lit"
import {shadowView, useCss, useName, useSignal, useUnmount} from "@e280/sly"

import styleCss from "./style.css.js"
import themeCss from "../../views/theme.css.js"
import xSmallSvg from "../../icons/akar/x-small.svg.js"

import {captureShortcut} from "./capture.js"
import {renderShortcutButton} from "./shortcut.js"
import {Language} from "../../deck/language.js"
import {SimpleButton, SimpleExpression, Timing} from "./types.js"

export const SimpleEditor = shadowView((options: Parameters<Language<SimpleExpression>["render"]>[0]) => {
	useName("simple-expression")
	useCss(themeCss, styleCss)

	const recording = useSignal<{index: number, dispose: () => void} | null>(null)
	const stop = () => recording()?.dispose()
	useUnmount(stop)

	const [, ...buttons] = options.expression
	const setButtons = (fresh: SimpleButton[]) => options.update(["simple", ...fresh])

	const toggle = (index: number, update: (button: SimpleButton) => void) => (event: Event) => {
		const active = recording()
		stop()
		if (active?.index !== index) {
			const button = event.currentTarget as HTMLButtonElement
			recording({index, dispose: captureShortcut(button, update, () => recording(null))})
		}
	}

	return html`
		<div class=shortcuts part=shortcuts>
			${buttons.length ? null : html`<span class=unassigned>Unassigned</span>`}
			${buttons.map((button, index) => renderShortcut(
				button,
				fresh => setButtons(buttons.with(index, fresh)),
				() => setButtons(buttons.toSpliced(index, 1)),
				recording()?.index === index,
				toggle(index, ([code, modifiers]) =>
					setButtons(buttons.with(index, [code, modifiers, button[2]]))),
			))}
			${renderShortcutButton(undefined, recording()?.index === buttons.length,
				toggle(buttons.length, button => setButtons([...buttons, button])))}
		</div>
	`
})

function renderShortcut(
		button: SimpleButton,
		update: (button: SimpleButton) => void,
		remove: () => void,
		isRecording: boolean,
		toggleRecording: (event: Event) => void,
	) {

	const [code, modifiers, timing] = button
	const setTiming = (fresh: Timing | null) => update([code, modifiers, fresh])

	function changeTiming(event: Event) {
		const select = event.currentTarget as HTMLSelectElement
		const value = select.value

		if (value === "tap" || value === "hold")
			setTiming([value, timing?.[1] ?? 500])
		else
			setTiming(null)
	}

	function changeDuration(event: Event) {
		const input = event.currentTarget as HTMLInputElement
		const value = input.valueAsNumber
		if (timing && Number.isFinite(value) && value >= 0)
			setTiming([timing[0], value])
	}

	return html`
		<div class=shortcut-row>
			${renderShortcutButton(button, isRecording, toggleRecording)}

			<select
				theme-select
				aria-label="Shortcut timing"
				.value="${timing?.[0] ?? "press"}"
				@change="${changeTiming}">
				<option value=press>While pressed</option>
				<option value=tap>Tap</option>
				<option value=hold>Hold</option>
			</select>

			${timing ? html`
				<label class=duration>
					<input
						type=number
						min=0
						step=1
						theme-input
						aria-label="Duration in milliseconds"
						.value="${timing[1]}"
						@change="${changeDuration}"
						/>
					<span>ms</span>
				</label>
			` : null}

			<button
				class=remove
				type=button
				theme-button=naked
				title="Remove shortcut"
				aria-label="Remove shortcut"
				@click="${remove}">
				${xSmallSvg}
			</button>
		</div>
	`
}
