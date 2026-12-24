// The words of `slice/docket-signing`'s codes.

import type * as Signing from "@civicsmith/slice-docket-signing";
import { type AnswerOf, type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Signing.Owed, "owes">
  | At<AnswerOf<typeof Signing.docketOwes>, "untold">
  | Signing.CitedUntold
  | At<AnswerOf<typeof Signing.citationsMoved>, "of">
  | At<Signing.ListingAsked, "place">
  | At<Signing.WithdrawalAsked, "place">
  | At<Signing.OrderAsked, "place">
  | At<Signing.DeletionAsked, "place">
  | At<Signing.Placed, "state">
  | At<Signing.PlacingShown, "stands.is">
  | At<Signing.PlacingShown, "printed.is">
  | At<Signing.ReasonPlace, "at">
>;

export const docketSigning = vocabulary<Met>()({
  filing: "Something filed",
  new_edition: "A newer edition",
  contradiction: "A contradiction found since the case was signed",
  late: "Something else the case would have to disclose today",
  contradictions: "Contradictions could not be looked for, so there may be more.",
  other_disclosures: "Whether anything else has to be disclosed could not be looked for, so there may be more.",
  copies_you_may_see: "Only the copies you can see were compared.",
  history_unread: "It can't be told which newer copies there are at its address.",
  not_held: "Your team doesn't hold this document any more, or it is not one you can see.",
  not_in_use: "This document is held back, or waits for its safety check, so nothing can be compared with it.",
  words_not_kept: "The record doesn't have this passage's words, so they can't be compared.",
  receipt: "That a response came, without its text",
  disclosure: "Something the case would have had to disclose",
  standing_granted: "The right to have responses listed, given to somebody",
  standing_withdrawn: "The end of somebody's right to have responses listed",
  take_back: "An earlier entry taken back",
  withdrawal: "A withdrawal",
  court_order: "A court order",
  deletion: "A deletion",
  going_on: "Its document is still being copied. It is published when all of it is there.",
  placed: "On the public docket",
  stopped: "It was not published, and has to be signed again.",
  none: "Its document prints nobody's home address or personal phone number.",
  covered: "Every home address and personal phone number in its document is covered.",
  left_visible: "A home address in its document was left visible, for the reason given.",
  address_left_visible: "Why a home address was left visible in a document",
  let_in: "Why something deleted as unlawful to hold may be published again",
});

export const docketSigningContact = vocabulary<Codes<At<Signing.ContactTold, "is">>>()({
  phone: "It reads as a phone number.",
  street_address: "It reads as a street address.",
});
export const docketSigningContactIn = vocabulary<Codes<At<Signing.ContactTold, "in">>>()({
  says: "What the entry says",
  reason: "The reason",
  summary: "The summary",
  holder: "Who is given the right to have responses listed",
  name: "Whom it is from",
  origin: "Where it came from",
});
