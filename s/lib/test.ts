
import {run} from "@e280/science"
import input from "./input/test.js"
import deck from "./ui/deck/test.js"
import languages from "./ui/deck/language.test.js"
import simple from "./ui/languages/simple/test.js"

await run({input, deck, languages, simple})

