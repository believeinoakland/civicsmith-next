// The words of the codes of `slice/filings`, and of what it takes of `slice/filing-facts`.

import type { SentenceFault } from "@civicsmith/slice-case-judging";
import type * as Facts from "@civicsmith/slice-filing-facts";
import type * as Filings from "@civicsmith/slice-filings";
import { type AnswerOf, type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** What the contract has no code of: which part of what was given a refusal is about, told as a fact; and the label of a
 *  text begun from a template that began as one of Civicsmith's starter templates, which its answer tells as
 *  `needsReview`. */
type Told =
  | "words"
  | "reason"
  | "why"
  | "stands"
  | "cites"
  | "fills"
  | "sentences"
  | "signatories"
  | "signed_account"
  | "stays"
  | "lists_nobody"
  | "needs_review";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | At<Facts.BlankFilled, "why">
  | Facts.PassageRemoved["why"]
  | At<Facts.AccountPoint, "point">
  | At<Facts.Exhibit, "borneOut">
  | At<Facts.Exhibit, "atVenue">
  | At<Facts.TextNotice, "notice">
  | Facts.StatedAs
  | At<Filings.OutgoingShown, "template.since">
  | At<Filings.OutgoingShown, "movedBy">
  | At<Facts.AccountPoint, "newer">
  | At<Filings.TextListed, "is">
  | At<Filings.TextListed, "sent.asApproved">
  | Exclude<Facts.FaultShown["code"], SentenceFault["code"]>
  | At<Filings.PointedOut, "for">
  | At<Filings.PointedOut, "by">
  | At<Filings.OutgoingFile, "format">
  | At<Filings.OutgoingFile, "statements.as">
  | At<Filings.Approval, "gone">
  | Extract<At<Filings.Approval, "stamp.author.level">, "cover">
  | At<AnswerOf<typeof Filings.compareCopy>, "same">
  | At<Filings.DetailTold, "is">
  | Filings.ListSaid
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "civicsmith-outgoing/1": "format",
  // Whose approval it is stands by whether the answer has the cover name.
  cover: "shape",
} as const satisfies Unworded<Met>;

export const filings = vocabulary<Met, typeof UNMET>()({
  needs_review:
    "It began as one of Civicsmith's starter templates. It needs competent review before filing, until a lawyer has reviewed it.",
  not_recorded: "It isn't recorded.",
  undetermined: "Undetermined",
  withheld: "It is withheld.",
  not_for_all: "Not everyone who can read this letter may see it.",
  expunged: "Words were removed for good.",
  cure_withdrawn:
    "What was linked as putting this right goes by an event that was withdrawn as recorded by mistake. So Civicsmith states nothing of it here until a member brings that event back, or ends the link on the page of the act, in Matter.",
  passage_removed: "A passage was removed here.",
  yours_to_fill: "This is yours to fill in.",
  act: "What was done",
  norm: "The rule",
  statement: "What Civicsmith states",
  finding: "What was found",
  consequence: "What came of it",
  uncertain: "What is uncertain",
  accepted: "Accepted there",
  short: "Below what is accepted there",
  contestable: "The other side may contest it.",
  legal_fact: "What the law says about this",
  campaign_rule: "A rule about campaigns may apply.",
  source_unnamed:
    "Civicsmith's statement here rests on a document whose giver may not be named. Whoever reads it learns that your team has such a document.",
  thanks_name_staff: "Thanks that name members of staff name them in public.",
  packet_offered: "You can prepare a packet for a lawyer.",
  stake_asked: "Say whether anybody on the team has a stake in this.",
  written_elsewhere: "This template was written for other places.",
  fact: "Fact",
  opinion: "Opinion",
  question: "Question",
  own_doing: "What your team itself did",
  current: "The template is the one in use.",
  later_version: "The template has a newer version.",
  retired: "The template has been retired.",
  filing: "A filing",
  communication: "A letter or message",
  language_unread:
    "Civicsmith can't check a sentence in this language. Read for yourself whether what it cites says it.",
  document_unread: "A letter it cites hasn't been read in full, so what is missing here may be in it.",
  asserts_breach: "It says that a rule was broken.",
  states_position: "It states a position of your team's.",
  asks_own_benefit: "It asks for something your own team gains from.",
  names_staff: "It names staff.",
  event_withdrawn:
    "The event of the act was withdrawn since, as recorded by mistake. The act's page leads to who did it and why.",
  otherwise: "The newest edition doesn't say this. Look at the act again first.",
  without: "The newest edition doesn't have this finding any more. Look at the act again first.",
  list: "by a list of phrases",
  record: "by the record",
  civicsmith_states: "Stated by Civicsmith, from the evidence",
  statement_moved: "Civicsmith's statement in this file doesn't stand as it was approved, so the file isn't given out.",

  phone: "Reads as a phone number",
  street_address: "Reads as a street address",
  email: "Reads as an email address",

  nobody: "It lists nobody",
  figures: "These are figures, and no list of people",

  words: "Words",
  reason: "Reason",
  why: "Why it reads so",
  stands: "Why the sentence stands",
  cites: "What a sentence cites",
  fills: "What fills a blank",
  sentences: "Sentences",
  signatories: "Signatures of partners",
  signed_account: "Your account of how they signed",
  stays: "Why it stays as it is",
  lists_nobody: "Why an exhibit that reads as a list of people can go along",
});

/** How one of Civicsmith's statements in a text stands, and why none can be given. */
export const filingsStatementPlacedStands = vocabulary<Codes<At<Filings.StatementPlaced, "stands">>>()({
  stands: "Civicsmith still states this.",
  moved: "Civicsmith would say this otherwise now, or the action carries other statements.",
  gone: "Civicsmith can state nothing here now. Either the evidence shows no outcome now, or another than the action carries; or a document that it rests on, or one that shows what put the act right, may not be told of outside your team, since it is limited to a project, or nobody said who gave it. That is put right on the document's own page. Of a letter that wasn't sent yet you can also take the statement off the action, and send the facts without it.",
  cure_withdrawn:
    "What was linked as putting this right goes by an event that was withdrawn as recorded by mistake. So Civicsmith states nothing of it here until a member brings that event back, or ends the link on the page of the act, in Matter.",
  no_case:
    "No case of your team's states that this rule was not followed, and none that your team accepted from another does so of what is certain to be the same act. A letter says so only once a case does.",
});

export const filingsBlankFilledFrom = vocabulary<Codes<At<Facts.BlankFilled, "from">>>()({
  member: "A member filled it in.",
  team: "From what your team recorded about itself",
  profile: "From what is known of the place",
});

export const filingsFaceLineLine = vocabulary<Codes<At<Filings.FaceLine, "line">>>()({
  stake: "The team's own stake in this matter",
  contestable: "The other side may contest this evidence.",
  advice: "Have a lawyer read this before it is filed.",
  discloses: "What the team has to disclose",
  may_be_quoted: "Your reply may be quoted, unless you say otherwise in it.",
  press_terms: "On what terms this is given to the press",
  answer_by: "The day an answer is asked for",
});

export const filingsUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
