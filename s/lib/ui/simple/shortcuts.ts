
import {html} from "lit"
import {isArray} from "@e280/stz"

import xSmallSvg from "../icons/akar/x-small.svg.js"
import backspaceSvg from "../icons/akar/backspace.svg.js"

import {ShortcutView} from "./shortcut.js"
import {SimpleButton, Timing} from "../../input/simple/types.js"
import {RenderExpression} from "../views/customize/parts/render-bindings.js"

export const renderShortcuts: RenderExpression = (
		isReadonly,
		expression,
		update,
		reset,
	) => {

	if (!isArray(expression) || expression[0] !== "simple")
		throw new Error("The simple editor requires simple bindings")

	const [, ...buttons] = expression
	const setButtons = (fresh: SimpleButton[]) => update(["simple", ...fresh])

	return html`
		<div class=shortcuts part=shortcuts>
			${buttons.length ? null : html`<span class=unassigned>Unassigned</span>`}
			${buttons.map((button, index) => renderShortcut(
				isReadonly,
				button,
				fresh => setButtons(buttons.with(index, fresh)),
				() => setButtons(buttons.toSpliced(index, 1)),
			))}
			${isReadonly ? null : ShortcutView(undefined, button => setButtons([...buttons, button]))}
		</div>
		<button
			class=reset
			type=button
			theme-button=naked
			title="Reset to default"
			aria-label="Reset to default"
			?disabled="${isReadonly || !reset}"
			@click="${reset}">
			${backspaceSvg}
		</button>
	`
}

function renderShortcut(
		isReadonly: boolean,
		button: SimpleButton,
		update: (button: SimpleButton) => void,
		remove: () => void,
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
			${ShortcutView(button, ([freshCode, freshModifiers]) =>
				update([freshCode, freshModifiers, timing]), isReadonly)}

			<select
				theme-select
				aria-label="Shortcut timing"
				?disabled="${isReadonly}"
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
						?disabled="${isReadonly}"
						.value="${timing[1]}"
						@change="${changeDuration}"
						/>
					<span>ms</span>
				</label>
			` : null}

			${isReadonly ? null : html`
				<button
					class=remove
					type=button
					theme-button=naked
					title="Remove shortcut"
					aria-label="Remove shortcut"
					@click="${remove}">
					${xSmallSvg}
				</button>
			`}
		</div>
	`
}

