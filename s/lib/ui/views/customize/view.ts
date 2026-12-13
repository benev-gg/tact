
import {shadowDuplex, useCss, useName} from "@e280/sly"

import styleCss from "./style.css.js"
import themeCss from "../theme.css.js"

import {RecorderView} from "./subviews/recorder.js"
import {ExpressionView} from "./subviews/expression.js"
import {RenderExpression} from "./parts/render-bindings.js"
import {EditorOptions, renderEditor} from "./parts/render-editor.js"

export const [CustomizeView, makeCustomizeElement] = shadowDuplex((options: EditorOptions) => {
	useName("customize")
	useCss(themeCss, styleCss)

	const renderRecorder: RenderExpression = (isReadonly, expression, update, reset) =>
		RecorderView(isReadonly, update, reset, ExpressionView(isReadonly, expression, update))

	return renderEditor(options, renderRecorder)
})

