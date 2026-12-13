
import {shadowDuplex, useCss, useName} from "@e280/sly"

import styleCss from "./style.css.js"
import themeCss from "../views/theme.css.js"

import {renderShortcuts} from "./shortcuts.js"
import {EditorOptions, renderEditor} from "../views/customize/parts/render-editor.js"

export const [SimpleView, makeSimpleElement] = shadowDuplex((options: EditorOptions) => {
	useName("simple")
	useCss(themeCss, styleCss)

	return renderEditor(options, renderShortcuts)
})
