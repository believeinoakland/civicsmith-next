// The words of `slice/content`'s codes.

import type * as Content from "@civicsmith/slice-content";
import { type At, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** Why a quotation is refused, told as a fact (`reason`), which no type of the contract lists. */
type Told = "read_in_part";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Content.MadeBy
  | At<Content.ContentStanding, "axis">
  | At<Content.ContentCap, "cap">
  | At<Content.ContentCap, "why">
  | Content.NoChainApplies
  | At<Content.ContentWords, "why">
  | At<Content.WordStretch, "says">
  | Content.WordsAbsent
  | At<Content.Survival, "grade">
  | Content.SurvivalUntold
  | Content.Affected
  | Content.Relays
  | At<Content.ObservationShown, "grade">
  | Told
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  letter: "shape",
} as const satisfies Unworded<Met>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "text-chain": ["unmeasured_step", "unreadable_pages", "unmeasured_part", "none_measured", "not_covered"],
} as const satisfies Elsewhere<Met>;

export const content = vocabulary<Met, typeof UNMET, typeof ELSEWHERE>()(
  {
    member: "A member",
    assistant: "The assistant",
    system: "Civicsmith",
    capture: "Capture",
    testimony: "Testimony",
    undetermined: "Undetermined",
    does_not_apply: "Does not apply",
    no_chain: "because it isn't recorded how its text was read",
    cited_as_itself: "It is cited as a picture, not for its words.",
    own_account: "It is a member's own account.",
    not_kept: "Its words were too long to keep.",
    document: "The document says so.",
    envelope: "The file says so about itself.",
    held: "Its document is being held back.",
    no_text: "There is no text at this place.",
    not_read:
      "What stands at this place was not read, or could not be made out, so it isn't known whether it holds any words.",
    read_in_part: "Only part of what stands at this place has been read, so the words may stand in the rest.",
    A: "The same words, at the same place",
    B: "The same words, at another place",
    C: "Nearly the same words",
    not_found: "Not found",
    outside_there: "because there is no such place there",
    there_held: "because that document is being held back",
    there_unread: "because that document has not been read",
    there_being_read: "because that document is being read",
    there_refused: "because that document can't be read",
    there_without_text: "because that document has no text",
    there_read_in_part: "because only part of that document was read",
    no_words: "because the passage has no words to look for",
    words_not_kept: "because the passage's words were too long to keep",
    typed: "because the passage was typed by a member",
    words_wider: "because some of the words may stand outside the place marked",
    unaffected: "What rests on it is not affected.",
    affected: "What rests on it has to be looked at again.",
    unnamed: "Somebody who asked not to be named",
    D: "D",
  },
  ELSEWHERE,
);

export const contentUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
