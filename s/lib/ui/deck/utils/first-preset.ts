
import {got} from "@e280/stz"
import {Presets} from "../types.js"

export function firstPreset<B>(presets: Presets<B>) {
	const [key, profile] = got(Object.entries(presets)[0], "missing presets")
	return {key, profile}
}
