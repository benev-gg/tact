
import {StandardLanguage} from "../../languages/standard/language.js"

export function deckNamespace(namespace?: string) {
	return namespace ? `tact_${namespace}` : "tact"
}

export function languagePartition(namespace: string, language: string) {
	return language === StandardLanguage.name
		? undefined
		: `tact-language:${JSON.stringify([namespace, language])}`
}
