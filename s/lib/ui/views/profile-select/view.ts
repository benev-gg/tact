
import {html} from "lit"
import {lightView} from "@e280/sly"
import {ProfileKey} from "../../deck/types.js"

export const ProfileSelectView = lightView((
		deck: {controls: {profiles: {
			presets: [ProfileKey, {label: string}][]
			customs: [ProfileKey, {label: string}][]
		}}},
		currentProfileKey: string,
		onChange: (key: string) => void,
	) => {

	const {profiles} = deck.controls

	function handleChange(event: Event) {
		const select = event.currentTarget as HTMLSelectElement
		onChange(select.value)
	}

	return html`
		<select
			class=select
			theme-select
			.value="${currentProfileKey}"
			@change="${handleChange}">

			${profiles.presets.map(([key, profile]) => html`
				<option
					value="${key}"
					?selected="${key === currentProfileKey}">
					${profile.label}
				</option>
			`)}

			${profiles.customs.map(([key, profile]) => html`
				<option
					value="${key}"
					?selected="${key === currentProfileKey}">
					${profile.label}
				</option>
			`)}
		</select>
	`
})

