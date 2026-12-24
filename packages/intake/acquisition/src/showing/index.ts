// What is shown of a text, what a citation of it is judged by, and the acts that ask for it to be read again. What this
// section offers the others and the contract; its work stands in the files beside this one.
import type * as C from "../../contract.ts";
import type { Handlers } from "../ops.ts";
import type { SHOWING_OPS } from "../ops-showing.ts";

const unwritten = (): never => {
  throw new Error("unwritten");
};
const unwrittenAsync = async (): Promise<never> => unwritten();

export const showingHandlers: Handlers<typeof SHOWING_OPS> = {
  unreadOf: unwrittenAsync,
  picturesOf: unwrittenAsync,
  pictureTriesOf: unwrittenAsync,
  pagesOf: unwrittenAsync,
  readingsOf: unwrittenAsync,
  readText: unwrittenAsync,
  linesOf: unwrittenAsync,
  besideText: unwrittenAsync,
  rereadCost: unwrittenAsync,
  readAgain: unwrittenAsync,
  transcriptionCost: unwrittenAsync,
  transcribePages: unwrittenAsync,
};

// ---- the contract's own ----

export const unitsNamed: typeof C.unitsNamed = unwritten;
export const citedFacts: typeof C.citedFacts = unwritten;
export const passageText: typeof C.passageText = unwritten;
export const passageParts: typeof C.passageParts = unwritten;
export const textReader: typeof C.textReader = (_acquiring) => unwrittenAsync;
