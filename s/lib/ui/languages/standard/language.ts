
import {Language} from "../../deck/language.js"
import {Expression} from "../../../input/expression.js"
import {Bindings} from "../../../input/types.js"
import {isExpression} from "../../../input/investigate/is-expression.js"
import {lazyEditor} from "../lazy-editor.js"

export const StandardLanguage: Language<Expression> = {
	name: "standard",
	isExpression: (value): value is Expression => isExpression(value as Bindings),
	compile: expression => expression,
	render: lazyEditor<Expression>(() => import("./view.js").then(m => m.StandardEditor)),
}
