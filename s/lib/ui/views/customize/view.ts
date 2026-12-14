
import {html} from "lit"
import {repeat} from "lit/directives/repeat.js"
import {given, when} from "@e280/stz"
import {shadowDuplex, useCss, useName} from "@e280/sly"

import styleCss from "./style.css.js"
import themeCss from "../theme.css.js"

import copySvg from "../../icons/akar/copy.svg.js"
import trashCanSvg from "../../icons/akar/trash-can.svg.js"

import {Labels} from "../../deck/types.js"
import {BindingTree} from "../../deck/language.js"
import {Controls} from "../../deck/controls/controls.js"
import {Edit, renderBindings} from "./parts/render-bindings.js"
import {ProfileSelectView} from "../profile-select/view.js"

function renderCustomize<B extends BindingTree<E>, E>(options: {
		controls: Controls<B, E>
		labels?: Labels
	}) {

	useName("customize")
	useCss(themeCss, styleCss)

	const {controls, controls: {language, profiles}} = options
	const profileKey = controls.selectedProfileKey
	const profile = profiles.get(profileKey)
	const isReadonly = profiles.isPreset(profileKey)

	const updateBindings = async(edit: Edit<E>) => {
		let key = profileKey

		if (profiles.isPreset(key)) {
			const basedOn = key
			key = await profiles.clone(basedOn)
		}

		await profiles.update(key, {delta: edit(profiles.get(key).delta)})
		if (key !== profileKey && controls.selectedProfileKey === profileKey)
			await controls.setSelectedProfileKey(key)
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
					`}

					${isReadonly ? null : html`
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
					${when(isReadonly, () => `this profile is readonly`)}
					${given(profile.basedOn, basedOn => `this profile is based on "${profiles.get(basedOn).label}"`)}
				</div>
			</header>

			<div class=bindings>
				${repeat([profileKey], key => key, () => renderBindings(
					language,
					profile.bindings as BindingTree<E>,
					profile.delta,
					options.labels,
					updateBindings,
				))}
			</div>
		</div>
	`
}

export const [CustomizeView, makeCustomizeElement] = shadowDuplex(renderCustomize<any, any>)
