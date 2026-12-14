
import {Language} from "../language.js"
import {Expression} from "../../../input/expression.js"
import {StandardLanguage} from "../../languages/standard/language.js"

export type LanguageOption<E> = {language: Language<E>} | (
	[E] extends [Expression]
		? [Expression] extends [E] ? {language?: undefined} : never
		: never
)

export function getLanguage<E>({language}: LanguageOption<E>): Language<E> {
	// Omitting the language is only supported with the native expression type.
	return language ?? (StandardLanguage as unknown as Language<E>)
}
