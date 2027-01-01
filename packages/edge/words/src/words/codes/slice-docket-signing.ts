// The words of `slice/docket-signing`'s codes, and of the fields its refusals tell.

import type * as DocketSigning from "@civicsmith/slice-docket-signing";
import { type AnswerOf, type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which field it is about. The contract has no type of them. */
type Told = "contact" | "holder" | "material" | "origin" | "public_at" | "reason" | "says" | "why";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | At<DocketSigning.Owed, "owes">
  | At<AnswerOf<typeof DocketSigning.docketOwes>, "untold">
  | At<DocketSigning.ListingAsked, "place">
  | At<DocketSigning.WithdrawalAsked, "place">
  | At<DocketSigning.DeletionAsked, "place">
  | At<DocketSigning.ContactTold, "is">
  | At<DocketSigning.ContactTold, "in">
  | At<DocketSigning.Placed, "state">
  | At<DocketSigning.PlacingShown, "stands.is">
  | At<DocketSigning.PlacingShown, "printed.is">
  | DocketSigning.CitedUntold
  | At<DocketSigning.CitationMoved, "survives.grade">
  | At<AnswerOf<typeof DocketSigning.citationsMoved>, "of">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  content: ["A", "B", "C", "not_found", "undetermined"],
  docket: ["origin", "public_at", "reason", "says", "summary"],
  "docket.home-details-printed": ["none", "covered", "to_cover", "private_list", "public"],
} as const satisfies Elsewhere<Met>;

export const docketSigning = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    contact: "Why an address or a phone number in the document is no person's",
    holder: "Who is given the right",
    material: "The document to delete",
    name: "Whom it is from",
    why: "How you know",
    numbers: "Whether anything later was published than this copy of your team's Civicsmith holds",
    filing: "Something filed",
    new_edition: "A newer edition",
    contradiction: "A contradiction found since the case was signed",
    late: "Something else the case would have to disclose today",
    contradictions: "Contradictions could not be looked for, so there may be more.",
    other_disclosures: "Whether anything else has to be disclosed could not be looked for, so there may be more.",
    taken_back: "Whether an earlier entry was taken back can't be told, so there may be more.",
    receipt: "That a response came, without its text",
    response_withdrawn: "That a response came and was withdrawn",
    disclosure: "Something the case would have had to disclose",
    standing_granted: "The right to have responses listed, given to somebody",
    standing_withdrawn: "The end of somebody's right to have responses listed",
    take_back: "An earlier entry taken back",
    withdrawal: "A withdrawal",
    deletion: "A deletion",
    original: "Where anybody can get the original",
    phone: "Reads as a phone number",
    email: "Reads as an email address",
    street_address: "Reads as a street address",
    going_on: "Its document is still being copied. It is published when all of it is there.",
    placed: "On the public docket",
    stopped: "It was not published, and has to be signed again.",
    history_unread: "The history of its address can't be read.",
    not_held: "The document isn't held here, or you may not see it.",
    not_in_use: "The document is out of use.",
    words_not_kept: "The record doesn't have the passage's words.",
    copies_you_may_see: "Only newer copies that you may see are looked at.",
  },
  ELSEWHERE,
);

/** Whether an edition's own signed words still tell of a document that would be deleted from it. */
export const docketSigningDeletionToldOwnWords = vocabulary<
  Codes<At<DocketSigning.DeletionTold, "document.from.ownWords">>
>()({
  readable: "Its own signed text still quotes or cites this document, or says what it held.",
  untold:
    "Its own signed text cites nothing of this document, but still lists it. Whether words that somebody wrote there say what it held can't be told here: read the text before you sign.",
});

export const docketSigningReasonPlaceAt = vocabulary<Codes<At<DocketSigning.ReasonPlace, "at">>>()({
  let_in: "Why a deleted document may be published again",
  numbers: "Why it was said what was published",
});
