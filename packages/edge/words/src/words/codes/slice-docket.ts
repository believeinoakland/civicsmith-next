// The words of `slice/docket`'s codes.

import type * as Docket from "@civicsmith/slice-docket";
import { type AnswerOf, type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Docket.SenderClaims
  | Docket.SenderTold
  | Docket.ClaimSetAsideFor
  | Docket.FilingKind
  | At<Docket.FiledWhere, "on">
  | At<Docket.FilingStated, "kind">
  | Docket.PlacingBar
  | Docket.DeclinedFor
  | At<Docket.FilingStands, "is">
  | Docket.FoundBy
  | At<Docket.FilingAct, "did">
  | At<Docket.ResponseSuggestion, "kind">
  | At<Docket.Owed, "owes">
  | At<AnswerOf<typeof Docket.docketOwes>, "untold">
  | Docket.CitedUntold
  | At<AnswerOf<typeof Docket.citationsMoved>, "of">
  | At<Docket.ListingAsked, "place">
  | At<Docket.WithdrawalAsked, "place">
  | At<Docket.OrderAsked, "place">
  | At<Docket.DeletionAsked, "place">
  | At<Docket.Placed, "state">
  | At<Docket.PlacingShown, "stands.is">
  | At<Docket.ExpungedPlace, "at">
>;

export const docket = vocabulary<Met>()({
  subject: "Somebody the case is about",
  holder: "Somebody the team gave the right to have their responses listed",
  other: "Somebody else",
  listed_whole: "Your response is published whole, as you send it and under the name you give, or not at all.",
  subject_is_listed:
    "A response from somebody the case is about, or from somebody given the same right, is always listed.",
  team_decides: "Any other response is listed only if the team chooses to.",
  only_you_redact:
    "Only you can leave something out of your response. The team may decline one that comes with parts blacked out.",
  private_person:
    "If your response names a private person, it is listed as received, with its date, your name and the reason, and without its text. You can send it again without that name.",
  home_details:
    "If your own home address is in your response, everyone can read it. If somebody else's home address is in it, or anybody's personal phone number, yours too, it is listed as received, without its text. An office's number is fine. You can send it again without that.",
  photo_details:
    "What you send is published just as you send it. A photo may tell where and when it was taken, and a document who wrote it.",
  contact_stays: "How to reach you is seen by the team's members and never published.",
  not_evidence: "A response changes no finding by itself.",
  not_from_them: "It is not from the person it says it is from.",
  no_response: "It is no response to this case.",
  sent_before: "The same was sent and filed before.",
  response: "A response sent to your team",
  statement: "Something the subject said in public elsewhere",
  reaction: "Something somebody else said elsewhere",
  outcome: "What came of the matter",
  disclosure: "Something the case would have had to disclose",
  court_order: "A court order",
  copies_you_may_see: "Only the copies you can see were compared.",
  history_unread: "It can't be told which newer copies there are at its address.",
  not_held: "Your team doesn't hold this document any more, or it is not one you can see.",
  not_in_use: "This document is held back, or waits for its safety check, so nothing can be compared with it.",
  words_not_kept: "The record doesn't have this passage's words, so they can't be compared.",
  record_only: "Your team's record alone",
  public: "The public docket",
  both: "The public docket, with a note in your team's record",
  document_not_in_use: "Its document is held back, or waits for its safety check.",
  document_limited: "Its document is limited to certain projects.",
  document_gone: "Its document is no longer in the record.",
  source_protected:
    "Its document came from somebody who has not agreed to be shown or has asked to take it back, or nobody has said who gave it. Look at the document to see which.",
  sender_withdrew:
    "Whoever sent it has taken it back, so it can't be listed. An owner closes it as withdrawn. If they send it again, it is filed anew.",
  names_private_person: "It names a private person, so it can only be listed as received, without its text.",
  tells_home_details:
    "It gives a home address or a phone number that is not to be public, so it can only be listed as received, without its text.",
  sender_not_asked:
    "It gives its sender's own home address, and they were not told that it would be public. Ask them first, then change what is said of it.",
  home_not_looked_for: "Nobody has looked through its document yet for where a person lives or their phone number.",
  home_to_cover:
    "A home address or a person's phone number in its document still has to be covered. A copy with them covered can take its place, or, in a photo, the area can be marked.",
  photo_unchecked:
    "Nobody has checked its photo yet for what to cover. Mark the areas, or that there is nothing to cover, and a copy without the camera's details can go.",
  copy_being_made: "A copy of its document without hidden details is still being made.",
  copy_impossible:
    "No copy of its document without hidden details can be made. Add the same document as another kind of file.",
  archive_copy_missing: "No public archive holds a copy of it yet.",
  summary_missing: "Nobody has written its summary yet.",
  origin_missing: "Nothing says where it came from.",
  expunged: "Words were removed for good.",
  redacted: "It came with parts taken out.",
  withdrawn: "Its sender took it back.",
  nothing_to_disclose: "The case would not have had to disclose it.",
  not_listed: "Your team chose not to list it.",
  to_place: "Waits for an owner to list it",
  placing: "Being published",
  placed: "On the public docket",
  received: "Listed as received, without its text",
  declined: "Closed without being listed",
  taken_back: "Taken back",
  sent: "Somebody sent it to the case's docket.",
  member: "A member found it.",
  watch: "Something your team watches brought it in.",
  assistant: "The assistant suggested it.",
  filed: "Filed",
  restated: "What is said of it was changed",
  marked_pressure: "Marked as pressure on your team",
  unmarked_pressure: "The mark of pressure was taken off",
  filing: "Something filed",
  new_edition: "A newer edition",
  contradiction: "A contradiction found since the case was signed",
  late: "Something else the case would have to disclose today",
  contradictions: "Contradictions could not be looked for, so there may be more.",
  other_disclosures: "Whether anything else has to be disclosed could not be looked for, so there may be more.",
  receipt: "That a response came, without its text",
  standing_granted: "The right to have responses listed, given to somebody",
  standing_withdrawn: "The end of somebody's right to have responses listed",
  take_back: "An earlier entry taken back",
  withdrawal: "A withdrawal",
  deletion: "A deletion",
  going_on: "Its document is still being copied. It is published when all of it is there.",
  stopped: "It was not published, and has to be signed again.",
  pressure: "The note on a mark of pressure",
  suggestion: "A suggestion",
  claim: "Why something sent was not taken as a response",
  address_left_visible: "Why a home address was left visible in a document",
});

export const docketHomeDetails = vocabulary<Codes<Docket.HomeDetails>>()({
  none: "Nobody's home address or personal phone number (an office's number is fine)",
  own_agreed: "The sender's own home address, and they know that it will be public",
  own_unasked: "The sender's own home address, and nobody has asked them yet",
  not_to_show:
    "Somebody else's home address, anybody's personal phone number, or an address its sender does not want public",
});
export const docketPrintedDetails = vocabulary<Codes<At<Docket.PrintedDetails, "is">>>()({
  none: "Nobody's home address or personal phone number (an office's number is fine)",
  covered:
    "Every home address and personal phone number is covered: this is a copy with parts covered, or a photo whose areas are marked",
  left_visible: "A home address that a member leaves visible, for the reason given, and nobody's personal phone number",
  to_cover: "A home address or a personal phone number that still has to be covered",
});
export const docketContact = vocabulary<Codes<At<Docket.ContactTold, "is">>>()({
  phone: "It reads as a phone number.",
  street_address: "It reads as a street address.",
});
export const docketContactIn = vocabulary<Codes<At<Docket.ContactTold, "in">>>()({
  says: "What the entry says",
  reason: "The reason",
  summary: "The summary",
  holder: "Who is given the right to have responses listed",
  name: "Whom it is from",
  origin: "Where it came from",
});
export const docketPressureKind = vocabulary<Codes<Docket.PressureKind>>()({
  legal: "A legal threat",
  retaliation: "Retaliation",
  discrediting: "An attempt to discredit your team",
  other: "Pressure of another kind",
});
