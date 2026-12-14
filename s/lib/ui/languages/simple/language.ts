
import {Language} from "../../deck/language.js"
import {lazyEditor} from "../lazy-editor.js"
import {SimpleExpression} from "./types.js"
import {compileSimpleExpression} from "./compile.js"

export const SimpleLanguage: Language<SimpleExpression> = {
	name: "simple",
	isExpression: (value): value is SimpleExpression => Array.isArray(value) && value[0] === "simple",
	compile: compileSimpleExpression,
	render: lazyEditor<SimpleExpression>(() => import("./view.js").then(m => m.SimpleEditor)),
}
