// The words of `slice/content`'s codes.

import type * as Content from "@civicsmith/slice-content";
import type * as Renditions from "@civicsmith/slice-renditions";
import { type At, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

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
  | At<Renditions.PhotoShown, "checked">
  | Renditions.AreaShows
  | At<Renditions.PhotoCopy, "format">
  | At<Renditions.Carried, "as">
  | At<Renditions.ContainerCarried, "why">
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
    not_read: "Nobody has read what stands at this place, so it isn't known whether it holds any words.",
    A: "The same words, at the same place",
    B: "The same words, at another place",
    C: "Nearly the same words",
    not_found: "Not found",
    outside_there: "There is no such place there.",
    there_held: "That document is being held back.",
    there_unread: "That document has not been read.",
    there_being_read: "That document is being read.",
    there_refused: "That document can't be read.",
    there_without_text: "That document has no text.",
    there_read_in_part: "Only part of that document was read.",
    no_words: "The passage has no words to look for.",
    words_not_kept: "The passage's words were too long to keep.",
    typed: "The passage was typed by a member.",
    words_wider: "Some of the words may stand outside the place marked.",
    unaffected: "What rests on it is not affected.",
    affected: "What rests on it has to be looked at again.",
    unnamed: "Somebody who asked not to be named",
    D: "D",
    unchecked: "Nobody has looked yet whether parts have to be covered.",
    marked: "Parts are marked to be covered.",
    nothing_to_obscure: "A member found nothing to cover.",
    person: "Somebody who is not part of the finding",
    plate: "A license plate",
    staff: "City staff at work",
    waiting: "Waiting",
    cannot: "It can't be made.",
    jpeg: "JPEG picture",
    png: "PNG picture",
    whole: "The whole document",
    photo_copy: "A copy of the photo with parts covered",
    cleaned_copy: "A copy cleaned of hidden details",
    covered_copy: "A copy with something covered",
    register_extract: "The rows relied on alone",
    not_fetched: "It was not fetched from its publisher.",
    holds_a_picture: "It holds a picture that can't be cleaned of hidden details.",
    contents_unknown: "It isn't known what is in it.",
    holds_unlooked_through:
      "No member has looked through each document in it for where a person lives or their telephone number.",
    holds_covered: "It holds a document in which something is covered.",
  },
  ELSEWHERE,
);

export const contentCarriedIs = vocabulary<Codes<At<Renditions.Carried, "is">>>()({
  document: "Document",
  photo: "Photo",
  member_document: "Document that a member supplied",
  observation: "A member's own account",
  covered: "A document with something to cover",
  archive: "An archive",
});

export const contentPhotoCopyStandsIs = vocabulary<
  Codes<At<Renditions.PhotoCopyStands, "is">>,
  Record<never, never>,
  { content: readonly ["waiting", "cannot"] }
>()(
  {
    held: "Its document is being held back.",
    made: "Made",
    unmarked: "Nobody has marked anything yet.",
  },
  { content: ["waiting", "cannot"] },
);

export const contentUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
