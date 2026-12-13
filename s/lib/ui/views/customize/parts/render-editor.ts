
import {html} from "lit"
import {given, when} from "@e280/stz"

import copySvg from "../../../icons/akar/copy.svg.js"
import trashCanSvg from "../../../icons/akar/trash-can.svg.js"

import {Labels} from "../../../deck/types.js"
import {Bindings} from "../../../../input/types.js"
import {Controls} from "../../../deck/controls/controls.js"
import {ProfileSelectView} from "../../profile-select/view.js"
import {renderBindings, RenderExpression} from "./render-bindings.js"

export type EditorOptions = {
	controls: Controls
	labels?: Labels
}

export function renderEditor(options: EditorOptions, render: RenderExpression) {
	const {controls, controls: {profiles}} = options

	const profile = profiles.get(controls.selectedProfileKey)
	const {delta = {}} = profile
	const isReadonly = profiles.isPreset(controls.selectedProfileKey)

	const updateBindings = async(delta: Bindings) => {
		let key = controls.selectedProfileKey

		if (profiles.isPreset(key)) {
			const basedOn = key
			key = await profiles.clone(basedOn)
		}

		await profiles.update(key, {delta})
		controls.setSelectedProfileKey(key)
	}

	const updateLabel = (profileKey: string, label: string) =>
		profiles.update(profileKey, {label})

	const clone = async() => {
		const key = await profiles.clone(controls.selectedProfileKey)
		await controls.setSelectedProfileKey(key)
	}

	const destroy = async() => {
		await profiles.delete(controls.selectedProfileKey)
		await controls.setSelectedProfileKey(controls.fallbackProfileKey)
	}

	return html`
		<div part=plate>
			<header class=topbar>
				<div class=interactive>
					${ProfileSelectView(
						options,
						controls.selectedProfileKey,
						key => controls.setSelectedProfileKey(key),
					)}

					<button title="copy this profile" theme-button=naked @click="${clone}">
						${copySvg}
					</button>

					${isReadonly ? null : html`
						<button title="delete this profile" theme-button=naked @click="${destroy}">
							${trashCanSvg}
						</button>

						<input
							type=text
							name=profile-label
							autocomplete=off
							theme-input
							.value="${profile.label}"
							@change="${(event: Event) => {
								const input = event.currentTarget as HTMLInputElement
								updateLabel(controls.selectedProfileKey, input.value)
							}}"
							/>
					`}
				</div>

				<div class=info>
					${when(isReadonly, () => "This preset is read-only. Editing creates a copy.")}
					${given(profile.basedOn, basedOn => `this profile is based on "${profiles.get(basedOn).label}"`)}
				</div>
			</header>

			<div class=bindings>
				${renderBindings(
					false,
					profile.bindings,
					delta,
					options.labels,
					updateBindings,
					[],
					render,
				)}
			</div>
		</div>
	`
}

