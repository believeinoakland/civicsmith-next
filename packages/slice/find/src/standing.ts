// How a document's text stands, as an answer about passages counts it.
import type { TextShown } from "@civicsmith/intake-acquisition";
import type { HeldWhy } from "@civicsmith/intake-file-safety";
import type { NoTextSearched, PartSearched } from "../contract.ts";

/** Where the text of one document stands: `short` of one read, whose index is being made again. */
export type TextStands =
  | { readonly stands: "whole" | "underway" | "not_yet" | "uncaptured" }
  | { readonly stands: "part"; readonly why: PartSearched }
  | { readonly stands: "none"; readonly why: NoTextSearched }
  | { readonly stands: "held"; readonly why: HeldWhy };

// canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
// canon:3zr26w — "Unextractable" is a property of the document, "not extracted" a limit of a run, and they are never merged
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
// canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
export function textStands({ state }: Pick<TextShown, "state">, isShort: () => boolean): TextStands {
  switch (state.text) {
    case "held":
      return { stands: "held", why: state.why };
    case "waiting":
      return { stands: "not_yet" };
    case "reading":
      return { stands: "underway" };
    case "no_capture":
      return { stands: "uncaptured" };
    case "register_rows":
      return { stands: "none", why: "register_rows" };
    case "not_read":
      return { stands: "none", why: whyNone(state.why) };
    case "read":
      if (state.complete === "none") return { stands: "none", why: "no_text" };
      if (isShort()) return { stands: "none", why: "index_being_made" };
      if (state.complete === "whole") return { stands: "whole" };
      return { stands: "part", why: state.overLimit ? "over_limit" : state.onlyPictures ? "pictures" : "unread" };
  }
}

type Refused = Extract<TextShown["state"], { readonly text: "not_read" }>["why"];

/** Why a document's reading was refused whole, one over a limit told from one that is damaged. */
function whyNone(refused: Refused): NoTextSearched {
  if (refused.why !== "refused") return refused.why;
  return refused.refusal.code === "over-limit" ? "over_limit" : "damaged";
}
