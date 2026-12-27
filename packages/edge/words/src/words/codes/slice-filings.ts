// The words of the codes of `slice/filings`, and of `slice/counsel-packets` above it.

import type { SentenceFault } from "@civicsmith/slice-case-judging";
import type * as Packets from "@civicsmith/slice-counsel-packets";
import type * as Filings from "@civicsmith/slice-filings";
import { type AnswerOf, type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** What the contract has no code of: which part of what was given a refusal is about, told as a fact; and the label of a
 *  template that isn't Civicsmith's own and began as one of its starter templates, and of a text begun from such a one,
 *  which their answers tell as `needsReview`. */
type Told =
  | "words"
  | "title"
  | "notes"
  | "reason"
  | "why"
  | "named"
  | "of"
  | "credential"
  | "looked"
  | "says"
  | "stands"
  | "cites"
  | "fills"
  | "sentences"
  | "signatories"
  | "signed_account"
  | "needs_review";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | Filings.TemplateUse
  | Filings.TemplateOrigin
  | At<Filings.TemplateReview, "found">
  | At<Filings.TextPurpose, "for">
  | At<Filings.TextPurpose, "audience">
  | At<Filings.BlankFilled, "why">
  | Filings.PassageRemoved["why"]
  | At<Filings.AccountPoint, "point">
  | At<Filings.Exhibit, "borneOut">
  | At<Filings.Exhibit, "atVenue">
  | At<Filings.TextNotice, "notice">
  | Filings.StatedAs
  | At<Filings.OutgoingShown, "template.since">
  | At<Filings.TextListed, "is">
  | At<Filings.TextListed, "sent.asApproved">
  | Exclude<Filings.FaultShown["code"], SentenceFault["code"]>
  | At<Filings.PointedOut, "for">
  | At<Filings.PointedOut, "by">
  | At<Filings.OutgoingFile, "format">
  | At<AnswerOf<typeof Filings.compareCopy>, "same">
  | At<Packets.PacketAsked, "for">
  | At<Packets.PacketShown, "for">
  | Packets.PacketMarks
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "civicsmith-outgoing/1": "format",
} as const satisfies Unworded<Met>;

export const filings = vocabulary<Met, typeof UNMET>()({
  send: "Words to send or file",
  brief: "A briefing for a lawyer",
  starter:
    "One of Civicsmith's starter templates. It needs competent review before filing, until a lawyer has reviewed it.",
  team: "Your team's own",
  needs_review:
    "It began as one of Civicsmith's starter templates. It needs competent review before filing, until a lawyer has reviewed it.",
  no_concerns: "No concerns",
  concerns: "Concerns",
  changes_asked: "Asks for changes",
  comment: "A comment",
  action: "For an action",
  account: "An account of what was found",
  chance_to_fix: "A chance to put it right",
  the_office: "The office",
  members: "Members",
  oversight: "An oversight body",
  public: "The public",
  anyone: "Anyone",
  not_recorded: "It isn't recorded.",
  undetermined: "Undetermined",
  withheld: "It is withheld.",
  not_for_all: "Not everyone who can read this letter may see it.",
  expunged: "Words were removed for good.",
  passage_removed: "A passage was removed here.",
  yours_to_fill: "This is yours to fill in.",
  act: "What was done",
  norm: "The rule",
  finding: "What was found",
  consequence: "What came of it",
  uncertain: "What is uncertain",
  accepted: "Accepted there",
  short: "Below what is accepted there",
  contestable: "The other side may contest it.",
  legal_fact: "What the law says about this",
  campaign_rule: "A rule about campaigns may apply.",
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
  language_unread: "Civicsmith can't check a sentence in this language, so nothing says that the record bears it out.",
  document_unread: "A letter it cites hasn't been read in full, so what is missing here may be in it.",
  asserts_breach: "It says that a rule was broken.",
  states_position: "It states a position of your team's.",
  asks_own_benefit: "It asks for something your own team gains from.",
  names_staff: "It names staff.",
  list: "by a list of phrases",
  record: "by the record",
  claim: "For a claim of your own",
  defense: "For a defense",
  for_counsels_review: "Prepared for a lawyer's review",
  no_legal_advice: "This is not legal advice.",
  not_for_filing: "Not for filing",
  privileged: "Between a lawyer and a client",

  words: "Words",
  title: "Title",
  notes: "Notes",
  reason: "Reason",
  why: "Why it reads so",
  named: "Who made the review",
  of: "Their organization",
  credential: "Their credential",
  looked: "What was looked at",
  says: "What the review says",
  stands: "Why the sentence stands",
  cites: "What a sentence cites",
  fills: "What fills a blank",
  sentences: "Sentences",
  signatories: "Signatures of partners",
  signed_account: "Your account of how they signed",
});

export const filingsBlankFilledFrom = vocabulary<Codes<At<Filings.BlankFilled, "from">>>()({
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
