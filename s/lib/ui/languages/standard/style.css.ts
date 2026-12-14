
import {css} from "lit"
export default css`@layer view {

.recorder, .recorder div {
	display: flex;
	flex-wrap: wrap;
	align-items: stretch;
	gap: var(--nib);
}

.recorder {
	flex-wrap: nowrap;
	gap: var(--pad);

	&[data-recording] {
		color: var(--recording);
	}

	input {
		font: inherit;
		color: inherit;
		width: 8em;

		&[type="number"] {
			width: 5em;
		}
	}
}

.recorder .bracket {
	justify-content: end;
	align-items: center;
	gap: var(--nib);
	padding: 2px var(--nib);
	background: color-mix(in oklch, #aaa2, var(--slate) 80%);
	box-shadow: 0.1em 0.2em 0.5em #0002;
	border: 1px solid #fff4;
	border-radius: 0.2em;

	> strong {
		margin-right: auto;
	}
}

}`
