
export function modifierKey(code: string) {
	if (code === "ShiftLeft" || code === "ShiftRight") return "shift"
	if (code === "ControlLeft" || code === "ControlRight") return "ctrl"
	if (code === "MetaLeft" || code === "MetaRight") return "meta"
	if (code === "AltLeft" || code === "AltRight") return "alt"
	return undefined
}
