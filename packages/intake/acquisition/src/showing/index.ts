// What is shown of a text, what a citation of it is judged by, and the acts that ask for it to be read again. What this
// section offers the others and the contract; its work stands in the files beside this one.
import type { Handlers } from "../ops.ts";
import type { SHOWING_OPS } from "../ops-showing.ts";
import { readAgain, rereadCost } from "./again.ts";
import { lists } from "./lists.ts";
import { readText } from "./text.ts";
import { transcribePages, transcriptionCost } from "./transcribing.ts";

export const showingHandlers: Handlers<typeof SHOWING_OPS> = {
  ...lists,
  readText,
  rereadCost,
  readAgain,
  transcriptionCost,
  transcribePages,
};

export { citedFacts, passageParts, passageText, textReader } from "./cited.ts";
export { unitsNamed } from "./text.ts";
