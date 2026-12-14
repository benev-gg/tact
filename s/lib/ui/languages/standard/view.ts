
import {shadowView, useCss, useName} from "@e280/sly"

import styleCss from "./style.css.js"
import themeCss from "../../views/theme.css.js"

import {RecorderView} from "./recorder.js"
import {ExpressionView} from "./expression.js"
import {Language} from "../../deck/language.js"
import {Expression} from "../../../input/expression.js"

export const StandardEditor = shadowView((options: Parameters<Language<Expression>["render"]>[0]) => {
	useName("standard-expression")
	useCss(themeCss, styleCss)

	const {expression, update} = options
	return RecorderView(update, ExpressionView(expression, update))
})
