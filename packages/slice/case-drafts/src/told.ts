// What a refusal tells beyond its code, for whoever has to put right what they sent: the part, the sentence or entry,
// the cite and the text it concerns, and of what is over a limit its size and the limit. A part, a field and a reason
// are codes, whose words stand at the edge with this package's others.
import type { RefusalFact, RefusedWhy } from "@civicsmith/kernel-ops";
import type { DraftPart } from "../contract.ts";

/** A refusal's detail, of facts alone. */
export type Told = Pick<RefusedWhy, "facts">;

/** A text of an entry, or a list of a part that has two, by the code the edge has its words for. A part that is one
 *  text, and a sentence, need none. */
export type Field =
  | "to"
  | "for"
  | "what"
  | "why"
  | "person_fact"
  | "beside"
  | "findings"
  | "explanation"
  | "name"
  | "person_title"
  | "team"
  | "work_title"
  | "address"
  | "sentences"
  | "open_words"
  | "open_says"
  | "open_shown"
  | "unsettled_on"
  | "exclusions";

/** Why a text can't be kept as it stands: it is a day still to come; it is blank; it is on several lines where it is one line; it holds a control
 *  character, or half of one; it holds a telephone number or a street address where it may not; or, a title told in the
 *  place of a name, it holds that name. Of one over its limit the size and the limit say it. */
export type TextFault = "blank" | "several_lines" | "not_plain" | "contact" | "has_the_name" | "to_come";

/** A refusal's detail of the facts given, in their order. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export const tells = (...facts: readonly RefusalFact[]): Told => ({ facts });

export const partTold = (part: DraftPart): RefusalFact => ({ name: "part", code: part });
/** Which sentence, entry or thing given it is, from 0. */
export const placeTold = (value: number): RefusalFact => ({ name: "place", value });
/** Which of its cites, from 0. */
export const citeTold = (value: number): RefusalFact => ({ name: "cite", value });
export const fieldTold = (code: Field): RefusalFact => ({ name: "field", code });
export const faultTold = (code: TextFault): RefusalFact => ({ name: "reason", code });
/** The limit alone: where the size would count what the caller may not see. */
export const boundTold = (value: number): RefusalFact => ({ name: "bound", value });
export const overTold = (size: number, bound: number): readonly RefusalFact[] => [
  { name: "size", value: size },
  boundTold(bound),
];
/** How many readers' links are live, which the act would end. */
export const linksTold = (value: number): RefusalFact => ({ name: "links", value });
