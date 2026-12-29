// What a refusal tells beyond its code, in `facts` as `kernel/ops` passes it on, so whoever reads it learns what is
// wrong. Each code states whose it is, since another package's op may pass the refusal on.
import { contactFinder } from "@civicsmith/found-jurisdictions";
import type { Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type { ContactInText } from "@civicsmith/substrate-money";
import type { ProposalPart } from "../contract.ts";
import { PACKAGE_NAME } from "./name.ts";
import { refuse } from "./outcome.ts";
import { PROSE_MAX } from "./shapes.ts";
import type { ProposalsState } from "./state.ts";

const field = (code: ProposalPart): RefusalFact => ({ name: "field", code, owner: PACKAGE_NAME });

/** Refuses a text; of one past its limit it tells the size and the limit, in characters, and never the text. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textRefused(part: ProposalPart, given: unknown): Refused<"text_malformed", OffendingItems> {
  const size = typeof given === "string" ? given.trim().length : 0;
  const sized = [
    { name: "size", value: size },
    { name: "bound", value: PROSE_MAX },
  ];
  return refuse<"text_malformed", OffendingItems>("text_malformed", {
    facts: [field(part), ...(size > PROSE_MAX ? sized : [])],
  });
}

/** Refuses words, a source's own or those a recipe is asked for in, that hold a telephone number or a street address;
 *  `null` where they hold none. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function contactRefused(
  state: ProposalsState,
  words: string,
  part: ProposalPart = "words",
): Refused<ContactInText, OffendingItems> | null {
  const [contact] = contactFinder(state.jurisdiction().view).in(words);
  return contact === undefined
    ? null
    : refuse<ContactInText, OffendingItems>(`${contact.is}_in_text`, { facts: [field(part)] });
}
