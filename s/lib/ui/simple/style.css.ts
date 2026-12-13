
import {css} from "lit"
export default css`@layer view {

[part="plate"] {
	display: flex;
	flex-direction: column;
	gap: var(--space);
}

.topbar {
	display: flex;
	flex-direction: column;
	gap: var(--nib);

	.interactive {
		display: flex;
		flex-wrap: wrap;
		gap: var(--pad);
		input { margin-left: auto; }
	}

	.info {
		opacity: 0.5;
		padding: 0 var(--pad);
		font-size: 0.8em;
		font-style: italic;
	}
}

.bindings, .group {
	display: flex;
	flex-direction: column;
	gap: var(--nib);
}

.bindings {
	user-select: none;
	cursor: default;

	summary {
		cursor: pointer;
		color: var(--prime);
		width: max-content;
		font-weight: bold;
		font-size: 1.2em;
		&:is(:hover, :focus-visible) { filter: brightness(120%); }
	}

	.children {
		display: flex;
		flex-direction: column;
		margin-left: 0.3em;
		padding-left: 0.5em;
		border-left: 1px solid oklch(from var(--prime) l c h / 20%);
	}
}

.bindings .expression {
	display: grid;
	grid-template-columns: minmax(8em, 1fr) minmax(14em, 2fr) auto;
	align-items: start;
	gap: var(--pad);
	margin-left: 0.5em;
	border-bottom: 1px dashed oklch(from var(--prime) l c h / 30%);
	padding: var(--pad) var(--nib);
	min-height: 3em;

	&:last-of-type { margin-bottom: calc(var(--space) * 2); }
	> strong { font-weight: normal; padding-top: var(--nib); }

	> .shortcuts {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--pad);
		margin: 0;
		padding: 0;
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
	.reset, .unassigned { font-size: 0.85em; }
	.unassigned { opacity: 0.65; }
}

@media (max-width: 40em) {
	.bindings .expression {
		grid-template-columns: 1fr auto;
		> .shortcuts { grid-column: 1 / -1; grid-row: 2; }
	}
}

}`
