// The words of `slice/docket`'s codes, and of the fields its refusals tell.

import type * as Docket from "@civicsmith/slice-docket";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which field it is about. The contract has no type of them. */
type Told =
  | "because"
  | "case"
  | "copy"
  | "document"
  | "edition"
  | "from"
  | "in_place_of"
  | "note"
  | "on"
  | "origin"
  | "public_at"
  | "reason"
  | "received"
  | "says"
  | "summary"
  | "where"
  | "why";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | Docket.FilingKind
  | At<Docket.FiledWhere, "on">
  | At<Docket.FilingStated, "kind">
  | Docket.CameNamed
  | At<Docket.ArrivalShown, "gave">
  | Docket.PlacingBar
  | Docket.DeclinedFor
  | Docket.FoundBy
  | At<Docket.ExpungedPlace, "at">
>;

export const docket = vocabulary<Met>()({
  because: "Why it is declined",
  case: "The case",
  copy: "The redacted copy",
  document: "The document",
  edition: "The edition",
  from: "Whom it is from",
  in_place_of: "What it was sent in place of",
  note: "The note",
  on: "The day it came about",
  origin: "Where it came from",
  public_at: "Where anybody can get it",
  reason: "The reason",
  received: "The day it came",
  says: "What it says",
  summary: "The summary",
  where: "Where it goes",
  why: "Why it is changed",
  response: "A response sent to your team",
  statement: "Something the subject said in public elsewhere",
  reaction: "Something somebody else said elsewhere",
  outcome: "What came of the matter",
  disclosure: "Something the case would have had to disclose",
  record_only: "Your team's record alone",
  public: "The public docket",
  both: "The public docket, with a note in your team's record",
  not_told: "It is none of these, or you can't tell.",
  person: "Somebody gave it.",
  no_one: "Nobody gave it, as when it was fetched.",
  unstated: "Nobody has said yet whether somebody gave it.",
  document_not_in_use: "Its document is held back, or waits for its safety check.",
  document_limited: "Its document is limited to certain projects.",
  document_gone: "Its document is no longer in the record.",
  source_protected:
    "Whoever gave its document has not agreed to be shown, nobody has said who gave it, or a message by which they take it back waits in the inbox.",
  sender_withdrew: "Whoever sent this took it back.",
  names_private_person: "It names a private person, so it can only be listed as received, without its text.",
  tells_home_details:
    "It gives a person's home address or phone number, so it can only be listed as received, without its text.",
  home_not_looked_for: "Nobody has checked this document for a person's home address or phone number.",
  private_list:
    "This document lists private persons with their race, sex, age or the like, and it isn't known to have been public, so it can't be published.",
  home_to_cover: "A person's home address or phone number in this document still has to be covered.",
  photo_unchecked: "A member still has to look at this photo, for areas to cover and for a list of private persons.",
  copy_being_made: "The copy that will be published is still being made.",
  copy_impossible: "No copy of this file can be published. Bring another file of the same thing.",
  holds_whole_standard:
    "A whole copy of a standard that is sold is in it, or a member says that it makes one up with what the same sender has on this docket already, so it can only be listed as received, without its text.",
  holds_unfree_text:
    "Text of a standard that isn't free to publish stands in this document, or may, or too much of it together with what the team has published of this case, or nobody can tell how much. Bring another file, or list this without one. If a file that this case published before is the reason, a member who can open it may say what is in it, or, for an archive, what is in all of it; or an owner may delete the published copy.",
  standard_not_looked_for:
    "Civicsmith can't tell whether a standard that is sold is in this file or attached to it, or is made up by it and what is public here already. A member has to open it, with any files shown beside it, and say.",
  archive_copy_missing: "No public archive holds a copy of it yet.",
  summary_missing: "Nobody has written its summary yet.",
  origin_missing: "Nothing says where it came from.",
  expunged: "What was said of it was removed for good.",
  not_withdrawn:
    "No withdrawal of this response stands, or the docket didn't owe it, so there is nothing to say of one.",
  redacted: "It came with parts taken out.",
  nothing_to_disclose: "The case would not have had to disclose it.",
  not_listed: "Your team chose not to list it.",
  sent: "Somebody sent it to the case's docket.",
  member: "A member found it.",
  watch: "Something your team watches brought it in.",
  assistant: "The assistant suggested it.",
  filing: "Something filed",
  pressure: "The notes on marks of pressure",
});

export const docketFilingStandsIs = vocabulary<Codes<At<Docket.FilingStands, "is">>>()({
  to_place: "Waits for an owner to list it",
  record_only: "In your team's record alone",
  placing: "Being published",
  placed: "On the public docket",
  received: "Listed as received, without its text",
  withdrawal_listed: "The docket says that this response was withdrawn.",
  declined: "Your team declined to list it",
  taken_back: "Taken back",
});

export const docketFilingActDid = vocabulary<Codes<At<Docket.FilingAct, "did">>>()({
  filed: "Filed",
  restated: "What is said of it was changed",
  marked_pressure: "Marked as pressure on your team",
  unmarked_pressure: "The mark of pressure was taken off",
  declined: "Your team declined to list it",
  taken_back: "Taken back",
  placed: "Listed on the public docket",
  received: "Listed as received, without its text",
  withdrawal_listed: "Said on the public docket to have been withdrawn",
  expunged: "Words were removed for good.",
});

/** What is told beside a filing of the look that it waits for. */
export const docketLookTold = vocabulary<Codes<Docket.LookTold>>()({
  said_before:
    "Somebody has said what is in this file. That isn't enough now: it wasn't about just the files shown here, or your team has declared another standard since. Open them and say it again.",
  each_alone:
    "Open each of the files shown beside this one, and say what is in each. Nothing more has to be said of this one.",
  one_not_yours:
    "One more file that is public here has to be opened too, and you can't see it in the record. A member who can has to say this.",
  one_nobodys:
    "The same sender has one more file in public here that nobody can open now. Open this one and any others shown, and say what is in them.",
});

export const docketHomeDetails = vocabulary<Codes<Docket.HomeDetails>>()({
  none: "Nobody's home address or personal phone number (an office's is fine)",
  not_to_show: "A person's home address or personal phone number, the sender's own too",
});

/** What a document that the team itself adds to a docket prints. A file cut from a redacted archive, in which nothing is
 *  left to cover, is one with none, and not one with parts covered. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const docketHomeDetailsPrinted = vocabulary<Codes<At<Docket.HomeDetailsPrinted, "is">>>()({
  none: "Nobody's home address or personal phone number stands in it (an office's is fine), and it is no list of private persons by race, sex, age or the like. Choose this too for a file taken from a redacted archive, if none is left in it.",
  covered:
    "It is itself a redacted copy, or a photo with areas marked, and every person's home address and phone number in it is covered.",
  to_cover: "A person's home address or phone number in it still has to be covered.",
  private_list: "It lists private persons with their race, sex, age or the like, so it can't be published.",
  public: "Anybody can get it, so it goes with all that it says of people.",
});

export const docketPressureKind = vocabulary<Codes<Docket.PressureKind>>()({
  legal: "A legal threat",
  retaliation: "Retaliation",
  discrediting: "An attempt to discredit your team",
  other: "Pressure of another kind",
});
