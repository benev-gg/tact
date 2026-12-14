
import {css} from "lit"
export default css`@layer view {

.shortcuts {
	display: flex;
	flex-direction: column;
	align-items: stretch;
	gap: var(--pad);
}

.shortcut-row {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--pad);
}

.shortcut {
	font: inherit;
	color: inherit;
	text-align: left;
	cursor: pointer;
	background: color-mix(in oklch, var(--prime) 8%, transparent);
	border: 1px solid color-mix(in oklch, var(--prime) 35%, transparent);
	border-radius: var(--round);
	padding: var(--nib) var(--pad);

	&:is(:hover, :focus-visible) { border-color: var(--prime); }
	&[data-recording] { color: var(--recording); border-color: var(--recording); }
	&.add { align-self: start; border-color: transparent; background: transparent; color: var(--prime); }
}

.duration {
	display: flex;
	align-items: center;
	gap: var(--nib);
	input { width: 4.5em; }
}

.remove { font-size: 1.3em; line-height: 1; }
.unassigned { font-size: 0.85em; opacity: 0.65; }

}`
