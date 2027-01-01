// The contract of `found/rule-questions`: what a rule turns on, written out as one fixed list of questions; the form in
// which evidence answers them; and the fixed steps from the answers to what Civicsmith states of the rule and one act.
//
// The evidence decides whether a rule was followed, and Civicsmith states what the evidence shows. "Rule" here is any
// norm: a law, a policy, a standard or a court's judgment. A member lays a
// passage before a question and never writes yes or no: that is read here, from the passage's own words. An assistant
// may find a passage and name what is missing; nothing it sends reaches these functions before a member took it up.
//
// Pure: no storage, no clock, no hash, and it knows nothing of the record. The same code runs in a team's copy and in a
// stranger's checker. The lists are data, shipped by `found/jurisdictions`; whoever holds the record hands in what was
// read. It has no words but a list's own: the five outcomes are codes, and `slice/case-facts` words them once for all.
//
// Rule: the outcome. The steps are taken in this order. A thing not known, or that the evidence shows two ways, is taken
// each way it may be; an outcome is stated only where every way comes to the same one.
//
// | Step | Where the evidence shows it so | Else |
// |---|---|---|
// | 1. another rule overrides this one that day, and no exception of the list stands in it | none is stated (`rule_overridden`) | 2 |
// | 2. the rule was not in force on the day of the act (`in_force`) | `asked_nothing` | 3 |
// | 3. it does not bind the office (`binds`) | `asked_nothing` | 4 |
// | 4. it doesn't cover the act (`covers`) | `asked_nothing` | 5 |
// | 5. what it asks was done (`kept`) | `followed` | 6 |
// | 6. an exception holds (`excepted`), and any other law it stands in was in force | `asked_nothing` | `not_followed` |
//
// Beside a rule that doesn't bind the office, or of which that isn't known, stands how the act compares (`compares`): a
// difference, and never that the rule wasn't followed.
//
// An exception matters only where what the rule asks wasn't done, and is then always asked after. The ways differ by a
// thing where two of them that are alike in all else come to different outcomes; that none is stated counts as one.
// Where everything they differ by is a question that asks for a judgment (`judgment`), it is `no_measure`; else
// `undetermined`, naming each, one that the list leaves open (`open`) among them. What makes no difference is not named
// missing.
//
// Rule: why two teams come to the same outcome. By kind of question, from the same documents:
//
// | Kind | Read from the passage | What would make two teams differ, and what prevents it |
// |---|---|---|
// | `figure` | the amount called as the list says, against the rule's limit | another amount picked: a document of this act alone is searched whole, and every amount called so in it is tried; of two documents the list says which counts, and where neither does both are tried |
// | `day` | the day called as the list says, against a day or a count from one | the same; and another calendar: only the shipped one of the list's place is counted by; a day that the order within it would matter for is not known |
// | `done` | one of the list's words for it, and its day | another reading of the words: they are the list's, and so are the words that undo them; a passage of the wrong day taken for the only one |
// | `vote` | the words that it carried or was lost, or its counts where the rule asks for a share | the same |
// | `named` | which of the list's names the document gives itself | a member's opinion of what a thing is: none is taken, and a document that gives both reads both ways |
// | `judgment`, `open` | nothing | nobody answers it |
// | not done | nothing found in a record the list names, held whole for the days | a gap in what one team holds: with a gap it is not known, never no |
//
// So what one team lacks leaves it at `undetermined`. Two teams can still differ in two ways, and `setBeside` names
// both: by a document that one lacks and that undoes one the other relied on, as an unlisted meeting's minutes or a
// later amendment would; and by what only a member says. That is whether a document is about this act or about another,
// of a passage laid, of a document left out and of the term a record is searched by; of which kind it is, where the list
// asks for no words that such a one holds; and, of a document on several acts, that a passage laid speaks of this one
// alone, and which day is that of the thing done. Each stands in the case, and anybody can check it. A document is never
// searched by a member's word alone (rule: silence).
//
// Rule: one passage doesn't speak for its document. Of a kind that is of one act alone (`ofOneAct`), such as a signed
// contract, the program itself finds every place in the document where what is asked stands (`standsIn`), and each is
// read beside the passage laid, by its whole sentence: "$48,000" in one clause and "not to exceed $72,000" in another
// are both tried, whoever laid which. For a thing done or voted, a word elsewhere in it that undoes what the passage
// says, or the other way round, makes it say both (`says_both`). The search shows something only where every page was
// read (`Laid.through`). Of a document on several acts, such as a staff report on ten contracts, the passage alone is
// read. What may answer and can't be read leaves the question not known, as "not to exceed £48,000" does where the
// place counts in dollars, or "the approval was rescinded" where the list has no such word; it is never passed over for
// what isn't there.
//
// Rule: every sum is answered for. No list foresees every way of naming an amount: "the price in all is $90,000" has no
// word of the list's, and an outcome could rest on another figure in the same document. So of a document from which an
// amount is laid the program finds every sum of money that stands in it (`sumsIn`), whatever it is called and of
// whichever kind the document is (`Laid.sums`). Each is, by its amount (`sameSum`), one that was read in a passage of the
// same document laid before the same question, or one of which a member says what else it is (`SumBeside.said`). While
// one is neither, or can't be read, or not every page was read, the question isn't known (`sum_unanswered`,
// `read_in_part`, `text_unchecked`). A sum that stands there often is answered for once. What is said of it is the team's
// word, printed as such beside the sum in what is published; a checker finds the sums again in the words it has.
//
// Rule: phrases. Every phrase is compared without regard to letter case, to spacing, to a hyphen that breaks a word at
// the end of a line, or to how a mark is drawn, and as whole words. Of the phrases that one question asks after, one that
// stands only inside a longer one isn't there: in "was not approved", "not approved" stands, and "approved" doesn't.
//
// Rule: known words. Nobody can foresee every way of not saying a thing, and a "not followed" or a "followed" wrongly
// stated of an office is the worst fault there is. So a passage gives a yes, a no, an amount or a day only where it is
// made whole of what the program knows (`src/known.ts`, by language; of a language that has none nothing is read):
//
// - the list's own phrases for the question; amounts, days and hours; a paper's or an item's number; counts of a vote;
// - names, where they can be nothing else: who made or seconded a motion, who voted, and with whom a contract is;
// - a set of words that change nothing ("the", "was", "contract", "resolution"), with those of a vote, a filing, a price
//   or a heading, each only for the kind of question it belongs to; and an office ("council", "clerk") only where what
//   the question asks, or the law's words it quotes, speak of it, since what another one approved is another act.
//
// Any other word, wherever it stands in the passage, leaves the question not known (`words_unknown`, or
// `figure_unsettled` and `day_unsettled`), and the sentence is named (`QuestionRead.gave`): "not yet approved", "approved
// on introduction", "$45,000 per year", "approved if the board agrees". A list that takes such a phrase for the thing
// itself names it whole ("approved as amended", "approved on introduction"). Moreover:
//
// - what was only moved is told by how the motion ended: "a motion was made by Ana Ruiz, seconded by Lee Park, that this
//   matter be adopted. The motion carried" is a yes, and with "failed" a no. "The motion carried" by itself says nothing,
//   since it doesn't say what was moved;
// - between the words that call an amount or a day so and it stand only a few that join the two; every other amount in
//   that sentence is called so too, or is the same; and a day stands first, after a mark, or after "on", a word of filing
//   or the list's own word for the thing, never after one that bounds it ("by", "until");
// - a day alone is read in a few forms of a longer sentence too, whatever else that speaks of: "your request, received by
//   this office on 2 March 2026", "On 2 March 2026 the City received your request", and "Received: 2 March 2026" on a line
//   of its own; with no other day in it, nor a word that denies, takes back or puts off;
// - known words that say something else together give nothing: "approved the request for a meeting on it", "approved for
//   the agenda", "approved by the county" where the question doesn't speak of it, "carried to the meeting of 10 March", a
//   price of one item, or one for goods beside another for services. An end told after a further motion, or of another
//   item's number, isn't that of the first;
// - a count of the vote that denies the words beside it leaves both unread (`says_both`): "approved" with no more ayes than
//   noes, or "failed" with no noes. "Failed, ayes 4, noes 3" is a no, since a rule may ask for more than most;
// - the day of a thing done isn't that of a meeting which an agenda calls, the date that a paper received or approved
//   bears, nor the day of another word of filing ("the notice received on 1 March 2026 was posted");
// - a vote reads as lost by fewer words than as carried, since what was taken off a consent calendar may have been decided
//   by itself.
//
// So a passage is laid by whole sentences (`wholeSentences`): whoever could cut "the motion to deny" away would make a
// reading of the rest. A sentence is taken rather too long than too short: a line's end parts two only where the next
// begins like a new one.
//
// Rule: shown by then. A page captured, a photograph, or a record of when something was last published shows that a thing
// was there on a day, and not since when. The list says so of the kind (`gives`), and its day is then the latest on
// which the thing can have been done: it can meet a test that asks for an earlier day, never fail it, and settles no
// day that another is counted from (`only_by_then`). So a late capture never shows that something came late.
//
// Rule: a thing done, or voted. It is a yes by a passage that shows it on a day that stands as asked. By a passage that
// shows it on another day, or undone or lost, it is a no only where it can be done but once (`once`), such as a signing:
// else it may have been done on a day besides, as a vote in February before one in March, and it is no only by silence or
// by the keeper. Of several passages whose days stand as asked: with `last` that of the latest day governs, and one that
// shows it undone needs the silence of the record from that day on; with `each` a yes and an undoing show it both ways.
// What can be done but once is always read by `each`.
//
// Rule: silence. A record is silent on the act only where nothing in it could be about the act: where each day listed,
// from the first looked at to the last, is held and was read whole; its lists of days, joined, begin by the first and
// reach the last with no gap (a calendar for this year tells of no meeting in the last one). It begins with the first
// day it lists, and tells nothing where it lists none; but where the list says that such a calendar is of a calendar
// year (`yearly`) and it names one year, it runs from 1 January to 31 December of that year, never past the day it was
// made, nor, where it gives none, past what it `reaches`, and two years that follow join (one that names a fiscal year,
// some months or a draft names no such year); of a day on which one list has two meetings, two documents are held
// whole; every term needed is there; and each item that names the act is accounted for. An item can be a whole page,
// each matter on it beginning with a number of its own. It is accounted for where it holds no word by which the thing
// was done, nor for a vote any by which one is told to have carried, wherever that stands; and where every sentence of
// the matter that names the act is made of known words (rule: known words), it has no number of another act or item, no
// other matter takes it up again by its number, and each sentence that names the act, or the one right after it, says
// that the thing wasn't done there (`elsewise`, and for a vote the words of a lost one, or those of a passage laid that
// shows it undone). "24-118 with Acme Paving was withdrawn" does; "continued to this meeting", or to the record's own
// day or an earlier one, doesn't, nor a lost motion after which another was made. A sentence that can't be read is no
// silence. Any other item that names the act leaves the question not known (`named_unread`): a contract adopted with a
// whole consent calendar is named in an item that says nothing of a vote. A record that is one file, such as a
// request's or the clerk's file of postings, has no list of days: the file itself is held and read whole, and must
// reach from the first day to the last.
//
// What a record is searched by is the list's own phrases, or words that a member took from a document of the act, such as
// its number. A word that finds nothing looks like silence. So the list's own are always looked for, whatever a look
// says; and where a list has none, no silence rests on one word that somebody chose: two are needed, neither within the
// other (`term_missing`).
//
// Several looks are taken together: a day that any of them lists must be held in each, and an item that any of them
// found, by whatever term, must be accounted for; while a paper of any look was read in part, or by a machine alone, none is
// silent, since it may name the act, and no yes by a kind that counts no more is known, since it may undo it; a list laid without the words of its kind covers no day, and the days it
// lists count among those all the same. Silence, and what the keeper wrote, count as much as the kind of
// document that is held for each day (`AbsenceFrom.each`), and as the first kind where the question doesn't name that
// one. What the keeper's writing says of days counts only by these forms, each word of time in it being a part of one:
//
// - "by", "as of", "on or before", "through" and "up to and including" a day take that day in, where no hour stands beside
//   it; "before" it doesn't, nor do "until", "to" and "up to", which may not;
// - a span, "from" a day or "for the period" from it "to" another, "between" two, or "since" one: "from" takes its day in,
//   its end is read by the words just named, "since" doesn't take its day in, and "between" neither of its two, unless
//   "inclusive" stands after them; "since" a day reaches to the writing's own. Where the first has no year it is of the
//   year of the last, unless it would come after it: "between January 1 and March 10, 2026";
// - "to date", "as of the date of this letter" and the like, for the day that the writing bears, which also stands by
//   itself at the end of a line; with no word of time at all, a writing tells of every day to that one;
// - any other day, a weekday or an hour tells of that one meeting alone, and never of the days asked for (`other_day`).
//
// A sentence holds one bound, or several spans that only "and", "or" or a comma parts, which count together, and "as of"
// beside either. Forms that stand otherwise, a day that can't be told, a form in a sentence that doesn't say itself that the
// thing wasn't done, and sentences that differ in more than their days and don't each hold all that is asked, which may be
// of two acts, leave the days untold (`day_unsettled`). Every other word of time ("in 2025-26", "this year") is one that
// isn't known. What the writing says must hold for every day looked at, from the first to the last, and never past the day
// that it bears. Where the first day isn't known, a span tells nothing, and why is the reason that the day isn't known.
// Where another of the keeper's writings shows every day asked for, one that falls short by its days alone (`other_day`,
// `day_unsettled`) says nothing against it, and is set aside. One that says the thing was done, that holds a word that isn't
// known, or that a machine alone read may speak against it, and keeps the question open.
//
// A yes by a kind that counts as much undoes the silence, and stands against the keeper's no both ways;
// one that counts more outranks them, and they outrank one that counts less. An item found that isn't accounted for,
// with a word in the paragraph that names the act by which the thing is undone or lost, keeps a yes from being known
// too; so does one accounted for by such a word, by `last` only where it is of no earlier day than the yes, and one of
// no earlier day that says so in words the list lacks ("was rescinded"). A no by the keeper, or by a passage of another
// document, isn't known while an item isn't accounted for, or a paper of a look was read in part or by a machine alone.
//
// Rule: what counts as evidence. The same for everybody, whatever bias a team declared and whatever bar it set:
//
// - a copy of the document with a capture letter (`copy`); a reference with no copy, and anybody's own account, is none;
// - of a kind the list names for the question (`settledBy`), holding the words that such a document must hold;
// - had from the body itself where the list asks that. What the record's keeper wrote (`keeper`), and nothing else, counts
//   also where the body handed it to the team: once somebody said who gave it and on what day, and another looked at the
//   paper and agreed (`handed`). Whoever asks tells who is another; here `agreed` is taken as it is given;
// - words that are the file's own, or that a member checked against the page. What a machine read off an image counts
//   for nothing until checked, since a digit misread changes an outcome; nor is a record silent whose pages were so read.
//
// A letter beyond that changes nothing: teams hold copies of one document under different letters.
//
// Rule: what was laid and gives no reading isn't passed over, since it may say otherwise. While it stands, and is of a
// kind that counts no less than the one that governs, or of one that the question doesn't name, or without the words
// that one of the kind it was laid as must hold, the question is not
// known, with why, unless by `last` another document certainly governs in its place; only leaving it out, which every
// reader of a case sees, ends that. Set aside by the program itself is what is no evidence for anybody (`no_copy`,
// `not_from_body`, `handing_unsaid`, `handing_unagreed`), and a day that isn't the one asked for, or doesn't tell (`other_day`, `only_by_then`).
//
// Rule: several documents. The first kind in `settledBy` that gives a reading governs; what a later kind gives is
// `outranked`, and shown. A later kind by itself answers only where the list says so (`alone`): else the question is not
// known, and what is missing is the better document, since that one might say otherwise and another team may hold it.
// Within one kind, by the question's `several`: `each` is tried, or the `last` alone of those dated no later than the
// act, by the documents' own dates, and for a thing done or voted by its days (or, with a `test`, of those that stand
// so). One that gives no date, or may be dated after the act, may be the last or may not count: where no other is
// certainly dated in time, which is the last isn't known, though it be the only one laid.
//
// Rule: what a list's second reader looks for. `readList` refuses what it can see: a vote said to be possible but `once`;
// a record looked through from no earlier than its last day; terms that leave a silence to one chosen word; and a term, or
// a word for the thing done, with no sentence of a real record beside it (`samples`). Four faults that would state a false
// "not followed", and one that would tell of more than was asked, it can't see, so whoever reads the list a second time does:
//
// - a term that the record doesn't use. Minutes give a file or a resolution's number where a contract has one of its own,
//   and "Acme" where the contract says "Acme Paving, Inc.". Take several minutes of that body, and see that each act of
//   the kind is found in them by the terms;
// - `from` too late: ask how long before the act the thing may lawfully have been done, and begin before that;
// - `once` for what can be done again: an agenda is posted anew, a notice corrected, a report filed a second time. It is
//   for what by its nature has one day, as a signing;
// - a part that says less than it seems to (`RuleList.part`): an exception that bears on it, or a question that decides
//   it, named among what wasn't looked at; or a `key` kept where another version, or a list for another wording, asks
//   about more or less. `readList` refuses a list that words without a measure keep from "followed" while it can come to
//   "not followed" (`one_way`); ask whether what then names them as not looked at left out an exception with them;
// - samples made up. Each is to be copied from a document of that body, the ordinary form first: a list whose words don't
//   read how that clerk writes a vote leaves everything undetermined.
//
// Rule: versions. What the steps, a reading or the canonical form of a list does is fixed by `OutcomeMethod` and
// `ListForm`. A change that could move an outcome is a new version, a change beneath in what is read of an amount or a
// day too; every version held stays runnable, chosen by the name that a list or a stated outcome carries.

import type { Figure } from "@civicsmith/found-calc";
import type { Jurisdiction, OfficeLevel, TimeRule } from "@civicsmith/found-civil-time";
import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type { Passage } from "@civicsmith/found-passages";
import { accusingUnlessGiven as accusingUnlessGivenImpl, accusingWords as accusingWordsImpl } from "./src/accuse.ts";
import { fitsToo as fitsTooImpl, isSameAct as isSameActImpl } from "./src/acts.ts";
import { LIST_FORMS as formsImpl, LIST_MAX as maxImpl } from "./src/form.ts";
import { EXCEPTING_WORDS as exceptingImpl, readList as readListImpl } from "./src/list.ts";
import { coversPart as coversPartImpl, samePart as samePartImpl } from "./src/part.ts";
import { termStands as termStandsImpl } from "./src/phrases.ts";
import {
  daysIn as daysInImpl,
  mayBeDay as mayBeDayImpl,
  sameSum as sameSumImpl,
  standsIn as standsInImpl,
  sumsIn as sumsInImpl,
  wholeSentences as wholeSentencesImpl,
} from "./src/places.ts";
import {
  METHOD,
  METHODS,
  readLaid as readLaidImpl,
  sayings as sayingsImpl,
  setBeside as setBesideImpl,
  workOut as workOutImpl,
} from "./src/work.ts";

// ---- versions ----

/** The version of the form a list is written in. */
export type ListForm = "civicsmith-rule-list/1";
/** The forms held, the oldest first. */
export const LIST_FORMS: readonly ListForm[] = formsImpl;
/** The version of the steps from answers to an outcome, and of how a passage is read (rule: versions). */
export type OutcomeMethod = "civicsmith-outcome/1";
/** The method a new outcome is worked out by. */
export const OUTCOME_METHOD: OutcomeMethod = METHOD;
/** The methods held, the oldest first: an outcome stated by any of them is worked out again by its own. */
export const OUTCOME_METHODS: readonly OutcomeMethod[] = METHODS;

// ---- a list ----

/** A day, `YYYY-MM-DD`. */
export type Day = string;

/** The text of a law a list rests on: how it is cited, its title, and its words, whole. `printings` are the same
 *  words as they are printed elsewhere with a heading, a number or a note of history about them: each holds `text`
 *  whole, and what else it holds is no part of the rule. `stood` is the first and the last day on which this wording
 *  is known to have been in force, each `null` where that isn't known, which then settles nothing (`RuleStands`).
 *  `basis` is where and on what day the text was read, in a profile's form. */
// canon:dt1s1b — A profile fact's basis is a dated reading of its source, or the entry recording the ruling it rests on
export type LawText = {
  readonly citation: string;
  readonly title: string;
  readonly text: string;
  readonly printings: readonly string[];
  readonly stood: { readonly from: Day | null; readonly to: Day | null };
  readonly basis: string;
};

/** Another law in which an exception to the rule, or what overrides it, stands: `law` is its key within the list. */
export type OtherLaw = LawText & { readonly law: string };

/** Words of a law that a question asks after, as they stand in its text, letter for letter: of the rule itself, or of
 *  another law by its key. */
export type Quoted = { readonly of: "rule" | { readonly law: string }; readonly words: string };

/** One kind of document that can answer a question: its key, unlike any other in the list; what it is called for a
 *  reader ("the signed contract"); words that a document must hold somewhere to be one, each of them, none where its
 *  kind needs no words; and whether only a copy had from the body itself counts. */
export type Settling = {
  readonly document: string;
  readonly calls: string;
  readonly holds: readonly string[];
  readonly fromBody: boolean;
};

/** A kind of document in the order in which they count for a question: `alone`, whether its reading answers while
 *  none of a kind before it gives one, which the first always does; `ofOneAct`, whether such a document is of one
 *  act alone, so that it is searched whole for this question (rule: one passage); and `gives`, whether the day read
 *  there is the `day` itself, or only one `by_then` (rule: shown by then). */
export type SettlingInTurn = Settling & {
  readonly alone: boolean;
  readonly ofOneAct: boolean;
  readonly gives: "day" | "by_then";
};

/** A day that another is held against: the act's; the one read for another question; a day counted from either, by a
 *  time rule written as a profile's deadlines are, or a plain number of days, months or years back; or `either` of
 *  several, where the law can be counted in more ways than one and nobody binding has said which: each is tried, and
 *  one outcome by all of them is stated. A month or a year back is the same day of the month, or its last day where
 *  it has no such day. A time rule that gives an `extension` gives two days, with it and without, and both are
 *  tried: a list that asks whether there was one leaves it out. */
export type DayFrom =
  | { readonly the: "act" }
  | { readonly the: "question"; readonly question: string }
  | { readonly the: "deadline"; readonly rule: TimeRule; readonly from: DayPlain }
  | {
      readonly the: "before";
      readonly count: number;
      readonly unit: "days" | "months" | "years";
      readonly of: DayPlain;
    }
  | { readonly the: "either"; readonly of: readonly DayFrom[] };
/** The act's day, or the one read for another question. */
export type DayPlain = Extract<DayFrom, { readonly the: "act" | "question" }>;

/** How a day must stand to another. Days are compared whole. Where the two are one day, `on_or_before` and
 *  `on_or_after` are met, and `before` and `after` read not known (`same_day`), since the order within the day isn't
 *  told. A limit in hours is written so: 72 hours before a meeting is `before` the day three days earlier. */
export type DayTest = {
  readonly stands: "before" | "on_or_before" | "on_or_after" | "after";
  readonly than: DayFrom;
};

/** From what a thing's not having been done is known: `record`, a record that would show it, held whole. `listed` is
 *  the kind of document that lists the record's days, such as the body's own calendar of meetings, `null` for a
 *  record that is one file; `yearly`, whether such a document lists every day of the calendar year it names, so that
 *  the calendar for 2026 whose first meeting is of 13 January tells of none before it, `false` where that isn't sure
 *  or `listed` is `null`; `each`, what must be held for each day listed, such as its approved minutes, or that
 *  file; `from`, the first day looked at, the last being the day the question tests against, or the act's, that day
 *  among them, and the latest where it may be several. A question whose test is `after` or `on_or_after` has no last
 *  day, so it has no such record (`field_invalid`). `elsewise` are the words by which an item that names the act
 *  says that the thing wasn't done there ("continued to", "withdrawn"). `terms` are what such a record would name
 *  the act by: either what a document of the act calls it, such as its number, with whether a look needs it and the
 *  most words it may hold, so that nobody finds a silence by searching for a longer name than the record uses; or, for
 *  what no document of the act names ("emergency", "hearing on vacancies"), the list's own `words`, which are always
 *  looked for and need no passage. One of the second kind, or two needed ones of the first (rule: silence). `samples`
 *  are sentences of such records, one for each term at least, and what in it the term is: `as` stands in `words`, is
 *  one of the list's own words where the term has them, and else has no more words than the term may. `keeper` is the document in which whoever keeps
 *  the record says so in writing, with the words by which they say it, or `null` where that settles nothing; it
 *  counts only when dated on or after the last day looked at. */
// canon:q6he54 — An absence is never generalized without an authority for the generalization
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export type AbsenceFrom = {
  readonly record: string;
  readonly calls: string;
  readonly listed: Settling | null;
  readonly yearly: boolean;
  readonly each: Settling;
  readonly from: DayFrom;
  readonly elsewise: readonly string[];
  readonly terms: readonly (
    | { readonly term: string; readonly calls: string; readonly needed: boolean; readonly most: number }
    | { readonly term: string; readonly calls: string; readonly words: readonly string[] }
  )[];
  readonly samples: readonly { readonly term: string; readonly words: string; readonly as: string }[];
  readonly keeper: { readonly by: Settling; readonly words: readonly string[] } | null;
};

/** What kind of answer a question takes, a closed list (rule: phrases).
 *
 *  - `figure`: yes where the amount of money read `stands` so to the limit, an exact amount in a currency. A limit
 *    that changed over time has one row for each, by their days, and the last whose `from` isn't after the act
 *    holds; the first row has no `from`, or one no later than the first day the wording is known to have been in
 *    force.
 *  - `day`: with `test`, yes where the day read stands so; with `null` it gives a day for others to count from, and
 *    is named in no turn.
 *  - Of both, `called` are the words by which a document calls the amount or the day asked for ("not to exceed",
 *    "total compensation"): what is read is each that one of them stands before, with no end of a sentence, no blank
 *    line and no other amount or day between; with none in `called`, each there is.
 *  - `done`: yes where the passage holds one of `words` and none of `undoneBy`, and, with a `test`, the day it was
 *    done stands so. One that holds a word of `undoneBy` alone shows it undone. When it is no: rule, a thing done.
 *    With `absence` `null` and `once` false it is never no. `once` is for what by its nature is done but once.
 *  - `vote`: as `done`, by the words that it `carried` or was `lost`. With `share`, by the counts alone: those in
 *    favor against those voting for or against, those present, or the seats that the list states; short of it, it
 *    was lost. A vote can be taken again, so `once` is never true of one (`field_invalid`).
 *  - `named`: yes or no by which of the names the document gives itself.
 *  - `judgment`: words that ask for a judgment that no binding text and no court has given a measure ("promptly"),
 *    where the whole rule turns on them, or `covers` or an exception does. Those that ask for one thing beside others
 *    that can be checked, as in "within ten days, and promptly", have no question: they are `not_looked_at`, and the
 *    list's part names them, for which the law gives no measure (`one_way`). It is never answered. `beside` are the
 *    questions whose readings are set beside it, and `span` two of them whose days are counted from one to the other.
 *  - `open`: what the list itself leaves open. It is never answered, and an outcome that turns on it is
 *    `undetermined` and never `no_measure`. `because` is `readings`, that the words can be held in more ways than
 *    one and nobody binding has said which, or `form`, that a document could tell and this form can't ask it: an
 *    hour of a day, a sum, an amount against another, a duty that comes back. `ways` says which readings, two at
 *    least, or what can't be asked. So a rule can have a list for the rest of what it asks, and nothing is stated
 *    past what is left open. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type Takes =
  | {
      readonly kind: "figure";
      readonly stands: "over" | "at_least" | "under" | "at_most";
      readonly limits: readonly { readonly from: Day | null; readonly limit: Figure }[];
      readonly called: readonly string[];
    }
  | { readonly kind: "day"; readonly test: DayTest | null; readonly called: readonly string[] }
  | {
      readonly kind: "done";
      readonly words: readonly string[];
      readonly undoneBy: readonly string[];
      readonly once: boolean;
      readonly test: DayTest | null;
      readonly absence: AbsenceFrom | null;
    }
  | {
      readonly kind: "vote";
      readonly carried: readonly string[];
      readonly lost: readonly string[];
      readonly once: boolean;
      readonly share: {
        readonly of: "voting" | "present" | { readonly seats: number };
        readonly stands: "more_than" | "at_least";
        readonly part: readonly [number, number];
      } | null;
      readonly test: DayTest | null;
      readonly absence: AbsenceFrom | null;
    }
  | { readonly kind: "named"; readonly yes: readonly string[]; readonly no: readonly string[] }
  | {
      readonly kind: "judgment";
      readonly beside: readonly string[];
      readonly span: { readonly from: string; readonly to: string } | null;
    }
  | { readonly kind: "open"; readonly because: "readings" | "form"; readonly ways: readonly string[] };

/** One question of a list: its key, which a later version keeps where it asks the same; what it asks, in plain
 *  words; the words of the law it comes from; what it takes; the documents that answer it, the one that counts most
 *  first; what is taken of several of one kind; and how a reader is told each answer, with the blanks of
 *  `SAYING_BLANKS`. `samples` are passages with what each reads as, held to at every check of the list, and copied from
 *  documents of the kind: a thing done, or voted by its words, needs one that reads as a yes. A `judgment` and an
 *  `open` one have no document and no sample. */
export type RuleQuestion = {
  readonly question: string;
  readonly asks: string;
  readonly quotes: readonly Quoted[];
  readonly takes: Takes;
  readonly settledBy: readonly SettlingInTurn[];
  readonly several: "each" | "last";
  readonly says: { readonly yes: string; readonly no: string; readonly notKnown: string };
  readonly samples: readonly { readonly words: string; readonly reads: SampleRead }[];
};
/** What a passage by itself reads as: the amount, the day, or for words what they say; `null` for nothing. */
export type SampleRead = { readonly figure: Figure } | { readonly day: Day } | "yes" | "no" | null;

/** The blanks a sentence of a list may hold, each written `{{name}}`: what was read, the limit, the day, the day it is
 *  held against, the record looked through, and the days of it not held. */
export type SayingBlank = "value" | "limit" | "day" | "than" | "record" | "missing";
/** The blanks, in order. */
export const SAYING_BLANKS: readonly SayingBlank[] = Object.freeze([
  "value",
  "limit",
  "day",
  "than",
  "record",
  "missing",
] as const);

/** What a list makes of its questions together: one question's yes, the opposite of a turn, all of several, or any. */
export type Turn =
  | { readonly question: string }
  | { readonly not: Turn }
  | { readonly all: readonly Turn[] }
  | { readonly any: readonly Turn[] };

/** One exception: its key, the words that make it, when it holds, and, where it stands in another law, which: that law
 *  must have been in force on the act's day too. */
export type Excepted = {
  readonly exception: string;
  readonly quotes: readonly Quoted[];
  readonly when: Turn;
  readonly by: string | null;
};

/** The part of a rule that its list asks about, where it doesn't ask about all of it. `speaksOf`, in words that follow
 *  "On": "when and where the agenda was posted"; `notLookedAt`, each thing that the rule asks and the list doesn't, in
 *  words that follow "Not looked at:": "what the agenda says of each item". Both stand beside every outcome, whichever
 *  way it comes out; where there is no room for them the outcome isn't given. `key` names the part: it stays through a
 *  list's versions, and in a list for another wording of the same rule, while what is asked about is the same; a list
 *  that asks about more or less has another. Every question that decides whether the part was followed is in the list:
 *  an exception that bears on it is asked about, and is never among what wasn't looked at. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
export type ListPart = {
  readonly key: string;
  readonly speaksOf: string;
  readonly notLookedAt: readonly string[];
};

/** Takes the parts that two outcomes of one rule speak of, `null` for all of it, and returns whether they are one: only
 *  then are the two compared. */
export const samePart: (one: ListPart | null, other: ListPart | null) => boolean = samePartImpl;
/** Takes the part that a later outcome of a rule speaks of, and that of a breach of it, and returns whether the later
 *  one says how the act came out on all that was broken: it is of the same part, or of the whole rule. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const coversPart: (later: ListPart | null, broken: ListPart | null) => boolean = coversPartImpl;

/** One stretch of a law's text and what was made of it. All stretches of a text, joined, are the text: nothing is
 *  passed over in silence. `asked` names the questions or exceptions it stands in; `asks_nothing` says why;
 *  `not_looked_at` says what other duty the words are, or why an exception in them doesn't bear on the list's part.
 *  Words without a measure, beside others that can be checked, are `not_looked_at` too.
 *  `judgment` is for words that no document can answer, never for what a document could answer and this form can't
 *  ask, since "no measure" would be untrue of it: such a part is `asked` by a question that is `open`. */
// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
export type TextPart = { readonly of: Quoted["of"]; readonly words: string } & (
  | { readonly is: "asked"; readonly by: readonly string[] }
  | { readonly is: "judgment"; readonly by: string }
  | { readonly is: "asks_nothing"; readonly why: string }
  | { readonly is: "not_looked_at"; readonly why: string }
);

/** A worked example: the act in words, what each question reads as, by its key, one left out reading not known; and the
 *  outcome that must come of it. The rule is in force and binds in every example that doesn't say otherwise. */
export type WorkedExample = {
  readonly says: string;
  readonly reads: { readonly [question: string]: "yes" | "no" };
  readonly stands?: Partial<Record<"in_force" | "binds", "no" | "not_known">>;
  readonly comes: OutcomeKind;
};

/** Somebody who read the list against the law: who, as what, on what day, which version of it, and that they found
 *  it whole and right. Whoever wrote the list is never one of them, and a reading of an earlier version counts for
 *  none. */
export type ListReading = {
  readonly reader: string;
  readonly as: "member" | "professional" | "lawyer";
  readonly organisation: string | null;
  readonly on: Day;
  readonly version: number;
};

/** One rule's list. `list` is its id, small letters, digits and hyphens, the same through its versions; `version` a
 *  whole number from 1; `place` the id of the profile whose calendar and language it is read by. `part`: what of the
 *  rule it asks about, `null` for all of it, and never left out. `covers`: when the
 *  rule asks anything of an act, `null` for always; `kept`: when what it asks was done. `disputed` says what about
 *  the law's meaning is disputed, `null` for nothing known: such a list needs a lawyer's reading. `corrects`, from
 *  version 2: what was wrong or has come to be otherwise, and which questions, exceptions or turns are changed.
 *
 *  The rule's own words are what it is tied to. A rule amended by a single word is another text, with a list of
 *  another id or none; an act is held against the text in force on its day, so both lists stay. */
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
export type RuleList = {
  readonly form: ListForm;
  readonly list: string;
  readonly version: number;
  readonly place: string;
  readonly rule: LawText;
  readonly part: ListPart | null;
  readonly laws: readonly OtherLaw[];
  readonly questions: readonly RuleQuestion[];
  readonly covers: Turn | null;
  readonly kept: Turn;
  readonly excepted: readonly Excepted[];
  readonly parts: readonly TextPart[];
  readonly examples: readonly WorkedExample[];
  readonly writtenBy: string;
  readonly readings: readonly ListReading[];
  readonly disputed: string | null;
  readonly corrects: {
    readonly version: number;
    readonly why: string;
    readonly changed: readonly string[];
  } | null;
};

/** The most a list holds: of `questions`, of other `laws`, of `exceptions`, of documents that settle one question
 *  (`settling`), of characters in a law's `text`, a printing or a part of it, and of characters in any other string
 *  (`words`). With more questions than that a rule is several rules, each with its own text and list. */
export const LIST_MAX: {
  readonly questions: 16;
  readonly laws: 10;
  readonly exceptions: 12;
  readonly settling: 8;
  readonly text: 20_000;
  readonly words: 2_000;
} = maxImpl;

// ---- whether a list is whole ----

/** Why a list is refused. It says where the list isn't whole, and never whether it reads the law right: that is for its
 *  readers. */
export type ListFaultCode =
  /** A field is missing, unknown, of the wrong form, or over `LIST_MAX`; or two keys are one. */
  | "field_invalid"
  /** The form isn't held. */
  | "form_unknown"
  /** A printing doesn't hold the law's text whole. */
  | "printing_differs"
  /** Words quoted don't stand in the law they are quoted from. */
  | "quote_not_in_text"
  /** The parts of a law, joined, are not its text. */
  | "text_not_covered"
  /** A part that holds a word by which an exception is made (`EXCEPTING_WORDS`) stands in no exception and no question,
   *  and doesn't say why. */
  | "exception_unplaced"
  /** A part of the rule is named (`RuleList.part`) and no words of a law are marked as not looked at, or the other way
   *  round. */
  | "part_untold"
  /** The list can come to "not followed" and never to "followed", or the other way round, because of a question that it
   *  leaves open itself (`open`). Or words that the law gives no measure for (`judgment`) stand in `kept` beside what can
   *  be checked, so that a check can show it wasn't followed and nothing that it was. Then take their question out of
   *  `kept`, mark the words `not_looked_at` (`TextPart`), and name them in the list's `part`; where `covers` or an
   *  exception rests on them too, their question stays there. Taken all the same is a list whose `kept` turns on such
   *  words altogether; one where what can be checked is enough by itself; and one where they stand only in `covers` or an
   *  exception, since to leave that out could call "not followed" what the law excuses. */
  // canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
  // canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
  | "one_way"
  /** A turn, a part, a day, a span or an example names no question or exception of the list; a turn uses a day question
   *  without a test as a yes; a day is counted from a question that gives none; or an example reads a question that is
   *  never a yes or a no. */
  | "name_unknown"
  /** A question is in no turn and nothing counts from it or stands beside a judgment by it; or nothing is quoted from
   *  another law of the list and no exception stands in it. */
  | "question_unused"
  /** Days are counted from one another in a circle. */
  | "days_circular"
  /** A sentence holds a blank not in the list of blanks, or one its kind of question never fills. */
  | "blank_unknown"
  /** A sentence of the list says that somebody broke, violated, breached or failed to do something, or that they
   *  followed a rule, or calls somebody a liar or the like (`accusingWords`). */
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  | "word_accuses"
  /** A sample reads as something else; or a term's doesn't hold what it says the term is. */
  | "sample_differs"
  /** An example comes to another outcome. */
  | "example_differs"
  /** No example comes to one of the outcomes that the list's questions can lead to (`asked_nothing` where it has
   *  `covers` or an exception, `undetermined` always, `no_measure` where a judgment can decide), or none has one of its
   *  exceptions hold, unless words without a measure alone keep every act from being seen to; or a term, or a thing done
   *  or voted, has no sample that shows it. */
  | "example_missing"
  /** Nobody but its writer has read this version; or it is disputed and no lawyer has. */
  | "reading_missing"
  /** A version after the first doesn't say what it corrects. */
  | "correction_unsaid";
/** One fault: where in the list, as a path such as `questions[2].quotes[0]`, and what. */
export type ListFault = { readonly path: string; readonly code: ListFaultCode };

/** The words by which a text makes an exception ("except", "unless", "notwithstanding", "provided that" …), by language
 *  tag, for the part of a list's check that asks after each. */
export const EXCEPTING_WORDS: { readonly [language: string]: readonly string[] } = exceptingImpl;

/** Takes a value and the calendar and language of its place, and returns the list it is, or every fault found. A list
 *  with a fault gives no outcome anywhere. Never throws. */
// canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
export const readList: (
  value: JsonValue,
  place: Jurisdiction,
) => { readonly ok: true; readonly list: RuleList } | { readonly ok: false; readonly faults: readonly ListFault[] } =
  readListImpl;

// ---- the evidence laid before a question ----

/** Words of a document as they were read there: the passage; its words, whole; and whether they are the file's own
 *  text, were read by a machine off an image, or were so and a member checked them against it. Whoever holds the
 *  file reads them out of it again and must find the same. */
export type WordsRead<D extends string = string> = {
  readonly passage: Passage<D>;
  readonly words: string;
  readonly text: "own" | "checked" | "machine";
};

/** By whom a paper was handed to the team, in its own words, and on what day; and whether a second member looked at it and
 *  agrees. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export type Handed = { readonly from: string; readonly on: Day; readonly agreed: boolean };

/** A document laid before a question: as which kind of the list's (`Settling.document`); the words that such a document
 *  must hold, where it holds them; its copy's capture letter, `null` for none; whether the copy was had from the body
 *  itself or its keeper of records, or was handed to the team, as its members say; and the day it gives itself, `null` where it gives none: but for a kind that shows
 *  a thing only by then (`gives`), the day its copy was taken stands there where it gives none. */
// canon:8399w9 — Capture grade
export type DocumentLaid<D extends string = string> = {
  readonly document: D;
  readonly as: string;
  readonly marks: readonly WordsRead<D>[];
  readonly copy: "A" | "B" | "C" | null;
  readonly had: "from_body" | "otherwise" | { readonly handed: Handed };
  readonly dated: Day | null;
};

/** How far a document was read: every page of it, in words that are the file's own or that a member checked; every
 *  page, some by a machine alone (`unchecked`), whose misreading of a name or a digit would look like silence; or
 *  only in `part`. */
export type ReadThrough = "whole" | "unchecked" | "part";

/** A sum of money in a document from which an amount is laid (rule: every sum is answered for): the words of it, as
 *  `sumsIn` finds them, and what else it is in a member's words, `null` where nobody said. */
export type SumBeside<D extends string = string> = {
  readonly read: WordsRead<D>;
  readonly said: string | null;
};

/** One passage laid before one question: the caller's id for it; the document; what it shows, by whole sentences
 *  (`wholeSentences`), so that nobody cuts away what makes it doubtful; for a thing done or
 *  voted, the passage that gives its day, `null` where the one shown does or none is given, and where both do they
 *  must give one day (`says_several`), the document's own `dated` where neither does and its kind shows only by
 *  then; for a vote with a share, the passages that give the counts, `present` where the share is of those; and
 *  `elsewhere`, every other place of a document of one act alone where what is asked stands, as `standsIn` finds
 *  them and never as somebody chose, with `through`, how far that document was read for them: none and `null` for
 *  another kind of document; and `sums`, for a question that takes an amount, every sum of money in its document, of
 *  whichever kind that is, the one laid among them, with how far the document was read for them, and `null` for any
 *  other question. For one that takes an amount `null` is as a document of which no page was read. It holds no yes and
 *  no no. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export type Laid<D extends string = string> = {
  readonly laid: string;
  readonly of: DocumentLaid<D>;
  readonly shows: WordsRead<D>;
  readonly day: WordsRead<D> | null;
  readonly votes: {
    readonly inFavor: WordsRead<D>;
    readonly against: WordsRead<D>;
    readonly present: WordsRead<D> | null;
  } | null;
  readonly elsewhere: readonly WordsRead<D>[];
  readonly through: ReadThrough | null;
  readonly sums: { readonly each: readonly SumBeside<D>[]; readonly through: ReadThrough } | null;
};

/** One look through a record: the caller's id for it; the documents that list its days, each with how far it was
 *  read, the days read there, the first day it lists (`begins`), the last day it reaches, which is never after the day it was made (`dated`), nor, where it gives
 *  none, after the day its copy was had: a calendar printed in January can't tell that no meeting was added in
 *  February, and the words in which it names its `year`, `null` for none; for every day held, the document, how far it was read, and every item of it in which one of the terms
 *  of any look before the question stands, or one of the list's own `words` for one, whole, so that what is named there is seen and not passed over;
 *  and the terms that the list has no words for, each as a document of the act itself writes it: an entry for another
 *  is passed over. For a record that is one file, the file stands in `listed` with no days, from the day it
 *  was opened to the last it reaches, and in `held` by that last day, with every item of it that names the act. */
// canon:r6qz6p — A statement of absence names the search level it was found at
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export type RecordLooked<D extends string = string> = {
  readonly looked: string;
  readonly listed: readonly {
    readonly of: DocumentLaid<D>;
    readonly through: ReadThrough;
    readonly days: readonly { readonly day: Day; readonly read: WordsRead<D> }[];
    readonly begins: Day;
    readonly reaches: Day;
    readonly year: WordsRead<D> | null;
  }[];
  readonly held: readonly {
    readonly day: Day;
    readonly of: DocumentLaid<D>;
    readonly through: ReadThrough;
    readonly named: readonly WordsRead<D>[];
  }[];
  readonly terms: readonly { readonly term: string; readonly read: WordsRead<D> }[];
};

/** What was laid before one question: passages, looks, and what the keeper of the record wrote; `unread`, documents
 *  that the record ties to the act and that nobody has laid or left out, by the caller's ids; and `removed`, that
 *  something laid was removed for good and what remains reads otherwise without it. While there is one of either,
 *  the question may read either way, whatever else was laid: so a team can't gain an outcome by passing a document
 *  over, or by removing one. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export type AnswerGiven<D extends string = string> = {
  readonly question: string;
  readonly laid: readonly Laid<D>[];
  readonly looks: readonly RecordLooked<D>[];
  readonly keeper: readonly Laid<D>[];
  readonly unread: readonly D[];
  readonly removed: boolean;
};

/** Takes the text of an item and a term, and returns whether the term stands in it, by the one comparison that every
 *  phrase here is held to, so that a copy and a checker find the same items. */
export const termStands: (text: string, term: string) => boolean = termStandsImpl;

/** Takes a list, a question of it, the whole text of a document, and the place by whose language it is read, and
 *  returns each sentence in which what the question asks stands, by offset, in the order of the text: an amount or a
 *  day with a word that calls it so, a name, or a word by which a thing was done or carried, undone or lost, whether or
 *  not the sentence can be read (rule: known words). And each that may answer it by what the program can't read, so
 *  that what isn't read is never taken for what isn't there: an amount in another currency, in bare digits or "in
 *  Schedule B" beside a word that calls it so, a day without its year, a count of votes, or a word that undoes such a
 *  thing though the list hasn't got it. None for a `judgment` or an `open` question. A copy fills `Laid.elsewhere` by
 *  this, and a checker finds the same in the text it has. */
export const standsIn: (
  list: RuleList,
  question: string,
  text: string,
  place: Jurisdiction,
) => readonly { readonly start: number; readonly end: number }[] = standsInImpl;

/** Takes the whole text of a document and the place by whose language it is read, and returns each sum of money that
 *  stands in it, by offset, in the order of the text, whatever it is called: the amount, or `null` where what stands
 *  there is money and makes no one amount that can be told, as "$3.4567", a digit misread. A copy
 *  fills `Laid.sums` by this, and a checker finds the same in the text it has. */
export const sumsIn: (
  text: string,
  place: Jurisdiction,
) => readonly { readonly start: number; readonly end: number; readonly figure: Figure | null }[] = sumsInImpl;

/** Takes two amounts, and returns whether they are one sum, however each is written: what is said of the one is said of
 *  the other. */
export const sameSum: (one: Figure, other: Figure) => boolean = sameSumImpl;

/** Takes a list, a question of it, the whole text of a document, a stretch of it by offset, and the place by whose
 *  language it is read, and returns the stretch made longer to whole sentences: what is laid before the question
 *  (`Laid.shows`). A copy widens by this whatever a member marks. */
export const wholeSentences: (
  list: RuleList,
  question: string,
  text: string,
  of: { readonly start: number; readonly end: number },
  place: Jurisdiction,
) => { readonly start: number; readonly end: number } = wholeSentencesImpl;

/** Takes a text, and the place by whose language it is read, and returns each day that stands in it, by offset, in the
 *  order of the text; `null` for one that can't be told, as without its year, without its day ("March 2026"), without
 *  its month, which the next one has ("10 and 24 February 2026"), or by an hour of another zone. A list of a record's days in which one can't be told was read only in `part`. By it a
 *  checker reads the days of the act (`ReadBy.act`) again in the words of the documents that give them. */
export const daysIn: (
  text: string,
  place: Jurisdiction,
) => readonly { readonly start: number; readonly end: number; readonly day: Day | null }[] = daysInImpl;

/** Takes the words of a day that can't be told, as `daysIn` finds them, a day, and the place by whose language they are
 *  read, and returns whether they may be for that day: with the year or the date that they lack they are read as it, or,
 *  where they can't be read so either, no number in them says otherwise. So "10 March" may be 10 March 2026 and not 10
 *  February. A copy tells by it whether a paper names the day that it is held for, and a checker the same. */
export const mayBeDay: (words: string, day: Day, place: Jurisdiction) => boolean = mayBeDayImpl;

// ---- what the record says of the rule itself ----

/** Whether something is so, as its owner works it out from the record; or not known, with the owner's reason as a
 *  code. */
export type Told = { readonly reads: "yes" | "no" } | { readonly reads: "not_known"; readonly why: string };
/** How the rule stood on the day of the act: whether it was in force; whether it bound the office; what overrode it
 *  or the part of it at issue, each by the key the list gives that law, `null` for one the list doesn't name, or
 *  `null` in all where that can't be told; and whether each other law of the list was in force. The list's own days
 *  (`stood`) can take an outcome away here and never give one: where the record says that a law was in force on a
 *  day outside them, or that it wasn't on a day within both, it is not known (`rule_untold`, `law_untold`), so that
 *  a team's record of the law can't turn an outcome that every other copy states. Where the act's own day isn't
 *  known, neither is any of them. `binds` is `no` only where the record shows that the rule doesn't reach the
 *  office. That a member declared it a benchmark is not that, and reads not known: another team, holding the
 *  adoption that this one lacks, would else be contradicted. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export type RuleStands = {
  readonly inForce: Told;
  readonly binds: Told;
  readonly overriding: readonly { readonly law: string | null; readonly citation: string }[] | null;
  readonly laws: { readonly [law: string]: Told };
};

// ---- what is read ----

/** Why a question reads not known, or a passage gives no reading. */
export type NotReadCode =
  /** Nothing was laid before it. */
  | "nothing_laid"
  /** The copy has no capture letter, so it is no evidence. */
  | "no_copy"
  /** Its words were read by a machine and nobody checked them; or, of a document of one act alone, some of its
   *  pages. */
  | "text_unchecked"
  /** It is of one act alone, and not every page of it was read, so what it says elsewhere isn't known. */
  | "read_in_part"
  /** Its document holds another sum of money, and nobody said what that is, or it can't be read (rule: every sum is
   *  answered for). */
  | "sum_unanswered"
  /** The document lacks words that one of its kind must hold, or is laid as a kind the question doesn't name. */
  | "not_that_document"
  /** One of its kind must hold words that show what it is, and nobody pointed at any. */
  | "kind_not_shown"
  /** Only a copy had from the body itself counts, and this one wasn't. */
  | "not_from_body"
  /** The same of a writing of the record's keeper, and nobody said who handed it to the team, and when. */
  | "handing_unsaid"
  /** Somebody said so, and no other member has looked at it and agreed. */
  | "handing_unagreed"
  /** The passage holds no amount, no day, or none of the words. */
  | "says_nothing"
  /** It holds more than one amount or day called as the list says, and they differ: for `readLaid`, which gives one
   *  reading. `workOut` tries each amount, and each day of a `day` question; for it this is the day of a thing done, or
   *  the count of a vote, that can't be told. */
  | "says_several"
  /** It holds words that do and words that undo; for `readLaid`, a name that is a yes and one that is a no. */
  | "says_both"
  /** It holds what the question asks after, in a passage with a word that the program doesn't know, so that what it says
   *  of it can't be told (rule: known words). */
  | "words_unknown"
  /** The amount is of another unit or currency than the limit. */
  | "unit_differs"
  /** The amount is approximate, rounded or a range, and the limit lies within what it may stand for; or it is doubtful
   *  that it is the one asked for (rule: known words). */
  | "figure_unsettled"
  /** The record ties a document to the act that may bear on the question, and nobody has laid it or left it out. */
  | "held_unread"
  /** Something laid before it was removed for good, and what remains doesn't read as it did with that. */
  | "evidence_removed"
  /** Its day is not given. */
  | "day_missing"
  /** A day is given that can't be told: without its year, in figures that two orders of day and month read as two
   *  days, or with an hour in another zone than the place's; or it is doubtful that it is the one asked for. */
  | "day_unsettled"
  /** It shows the thing done on a day other than asked for, or undone, and it may have been done on another day too; or
   *  the document is dated after the act, where the last before it counts. */
  | "other_day"
  /** It shows that the thing was there by its day, which is later than asked for, and not since when. */
  | "only_by_then"
  /** The two days are one, and the rule asks which came first. */
  | "same_day"
  /** The day it is held against isn't known, or the ways to count it that the list has come to different answers. */
  | "against_unknown"
  /** The act's own day isn't known closely enough. */
  | "act_undated"
  /** The place's calendar doesn't reach the days counted, or the team holds a correction of one of them. */
  | "calendar_unsettled"
  /** Only a document of a later kind was laid, which doesn't answer by itself. */
  | "better_wanted"
  /** Of several, which is the last can't be told by their dates. */
  | "last_untold"
  /** A day of the record is listed and not held whole, or no list of its days reaches the last day needed. */
  | "record_incomplete"
  /** The look lacks a term it needs, or a term holds more words than it may, or the silence would rest on one chosen
   *  word. */
  | "term_missing"
  /** The record names the act in an item that isn't accounted for (rule: silence). */
  | "named_unread"
  /** The evidence shows it both ways. */
  | "shown_both_ways"
  /** Whether the other law in which the exception stands was in force that day isn't known. */
  | "law_untold"
  /** No document can answer it. */
  | "judgment"
  /** The list leaves it open: the law can be read in more ways than one, or this form can't ask it. */
  | "left_open"
  /** The record's own answer is not known: of whether the rule was in force, bound the office or was overridden. */
  | "rule_untold";

/** What was read in a passage. */
export type ValueRead =
  | { readonly figure: Figure }
  | { readonly day: Day }
  | { readonly words: string }
  | { readonly votes: { readonly inFavor: number; readonly against: number; readonly outOf: number } };

/** One way the evidence shows an answer: yes or no, or the day of a day question without a test; what was read,
 *  `null` for a silence; the day, where one was read; what that was held `against`, a limit or a day, `null` for
 *  nothing; and by what: passages, by their ids; a look; or the keeper's writing. */
export type Shown = {
  readonly reads: "yes" | "no" | "day_only";
  readonly value: ValueRead | null;
  readonly day: Day | null;
  readonly against: { readonly limit: Figure } | { readonly day: Day } | null;
  readonly by:
    | { readonly laid: readonly string[] }
    | { readonly looked: string; readonly from: Day; readonly to: Day; readonly held: number }
    | { readonly keeper: string };
};

/** How a question reads: `yes` or `no` where every way the evidence shows it is that; else `not_known`, with `shown`
 *  holding each way there is, or none. `why` is told of a question not known alone; `missing` are the days of a record
 *  that are listed and not held; `gave` each thing laid that gave no reading, with why, and the `sentences` of it that couldn't be read, for
 *  whoever reads them by eye, and, of a writing of the keeper that falls short by its days alone, and at one end, the days that it
 *  `lacks`: the `last` of those asked for, or the first; and `outranked` those whose
 *  reading counted for less than another's. `brought` is, of a question not known, what the list calls each kind of document
 *  that was laid as such and counts, and doesn't tell it surely. `handed`
 *  tells, of each way shown by a writing of the keeper that counts only as handed to the team, what the list calls it, by whom and when, for
 *  whoever states the outcome: it rests on the team's word for that. A day question without a test reads its day in `shown` and is never yes. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
export type QuestionRead = {
  readonly question: string;
  readonly reads: "yes" | "no" | "not_known" | "day_only";
  readonly shown: readonly Shown[];
  readonly why: readonly NotReadCode[];
  readonly missing: readonly Day[];
  readonly gave: readonly {
    readonly by: string;
    readonly why: NotReadCode;
    readonly sentences: readonly string[];
    readonly lacks?: { readonly from: Day; readonly to: Day; readonly last: boolean };
  }[];
  readonly outranked: readonly string[];
  readonly brought: readonly string[];
  readonly handed: readonly ({ readonly calls: string } & Pick<Handed, "from" | "on">)[];
};

/** By what days are counted and words are read: the profile of the list's own `place` alone, as shipped, never
 *  joined with another that a team has active nor with its own correction; the days for which the team holds one
 *  that differs, which a count over them can't be told by; the level of the office that acted; and the first and the
 *  last day the act may have been on, in that place's zone and not the team's, `null` where no document gives it: a
 *  day that a member alone states is none. A stranger's checker makes the same from the case. */
// canon:3j86ah — A team never changes a shipped layer: it corrects a calendar fact, reports a law or deadline, and adds its own rules beside
export type ReadBy = {
  readonly place: Jurisdiction;
  readonly corrected: readonly Day[];
  readonly level: OfficeLevel | "unknown";
  readonly act: { readonly first: Day; readonly last: Day } | null;
};

/** Takes a list, a question of it, one passage, and by what it is read, and returns what the program reads there, or
 *  why nothing: what a member is shown before they lay it. Where what stands elsewhere in the document reads
 *  otherwise it is `says_several`. A question or a kind of document that the list hasn't got is `not_that_document`.
 *  A writing of the record's keeper reads as the list's words in it that say so, with the day it bears. It holds the day
 *  against nothing. */
export const readLaid: <D extends string>(
  list: RuleList,
  question: string,
  laid: Laid<D>,
  by: ReadBy,
) =>
  | { readonly ok: true; readonly value: ValueRead; readonly day: Day | null }
  | { readonly ok: false; readonly why: NotReadCode } = readLaidImpl;

// ---- what Civicsmith states ----

/** The five outcomes, by code. */
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
export type OutcomeKind = "followed" | "not_followed" | "asked_nothing" | "undetermined" | "no_measure";
/** The outcomes, in order; it ranks nothing. */
export const OUTCOME_KINDS: readonly OutcomeKind[] = Object.freeze([
  "followed",
  "not_followed",
  "asked_nothing",
  "undetermined",
  "no_measure",
] as const);

/** What the outcome would need of the evidence or the rule: one of the list's questions, by its key; whether the
 *  rule was `in_force`, `binds` the office, or is `overridden` by one that the list doesn't name, where that can't
 *  be told; or another `law` of the list. No question of a list has one of the three as its key. */
export type Needed = "in_force" | "binds" | "overridden" | { readonly question: string } | { readonly law: string };

/** One thing missing: what; why; the days of a record not held; and what document would answer it, by what the list
 *  calls it, the one that counts most first. Each can be made a question or a records request. */
export type Missing = {
  readonly needs: Needed;
  readonly why: readonly NotReadCode[];
  readonly days: readonly Day[];
  readonly calls: readonly string[];
};

/** Why the rule asked nothing of the act. */
export type AskedNothing = "not_in_force" | "not_bound" | "not_covered" | { readonly excepted: string };

/** What the evidence shows of one rule and one act: the outcome, and what it rests on.
 *
 *  `restsOn` names what the steps were taken by, `in_force` and `binds` first, then the list's questions in its
 *  order: of each step up to the one that ended it, what made it so, which of an `all` that is so, or an `any` that
 *  isn't, is every part, and of the others the parts that made it. Where a part may be so or not, it is what made it
 *  either, each part taken by itself, but for a question of which nothing is shown. `bothWays` are the questions
 *  among them that the evidence shows two ways, the outcome being the same by each: both are printed.
 *
 *  - `followed`, `not_followed`: no more than that.
 *  - `asked_nothing`: why, all that hold where the ways differ in that alone.
 *  - `undetermined`: each thing missing.
 *  - `no_measure`: the judgment questions it turns on, with the days counted between two readings where the list
 *    asks for a span.
 *
 *  Where the rule doesn't bind the office, or that isn't known, `compares` says whether the act was as the rule
 *  asks, by the steps from `covers` on: a difference, which is stated beside the outcome and is none. It is `null`
 *  where the rule binds, where it wasn't in force or that isn't known, where it isn't known whether another rule
 *  overrode it, where the act isn't one it covers or an exception holds, and where that can't be told.
 *
 *  It is of one rule, and never of several joined; and it has no member's name, since no member made it. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:v1158f — No result says nonconforming, violated, breach or not met against a norm that does not bind the body measured
// canon:9bf6xc — A finding against an office never rests on a rule that didn't apply to what the office did
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
export type Stated = {
  readonly restsOn: readonly Needed[];
  readonly bothWays: readonly string[];
  readonly compares: "as_it_asks" | "not_as_it_asks" | null;
} & (
  | { readonly is: "followed" | "not_followed" }
  | {
      readonly is: "asked_nothing";
      readonly because: readonly AskedNothing[];
    }
  | { readonly is: "undetermined"; readonly missing: readonly Missing[] }
  | {
      readonly is: "no_measure";
      readonly judgments: readonly { readonly question: string; readonly days: number | null }[];
    }
);

/** What is worked out from: a list that `readList` gave, how the rule stood, what was laid before each question, one
 *  entry a question at most, and by what it is read. */
export type Asked<D extends string = string> = {
  readonly list: RuleList;
  readonly stands: RuleStands;
  readonly answers: readonly AnswerGiven<D>[];
  readonly by: ReadBy;
};

/** How one thing of the rule itself was taken, the list's own days held beside what the record says. */
export type StoodRead = {
  readonly needs: Exclude<Needed, { readonly question: string }>;
  readonly reads: "yes" | "no" | "not_known";
};
/** An outcome worked out: by which method, from which version of which list, what is stated, how the rule and the
 *  list's other laws stood as they were taken, and how each question of the list reads, in its order. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export type Worked = {
  readonly method: OutcomeMethod;
  readonly list: string;
  readonly version: number;
  readonly states: Stated;
  readonly stood: readonly StoodRead[];
  readonly reads: readonly QuestionRead[];
};
/** Another rule overrode this one on the day of the act, and the list doesn't name it: no outcome is stated, and the
 *  rule's words stand beside what was done. */
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
export type RuleOverridden = "rule_overridden";
/** The method named isn't held. */
export type MethodUnknown = "outcome_method_unknown";
/** An answer names no question of the list, a question is answered in two entries, or two things laid have one id. */
export type AnswersMalformed = "answers_malformed";

/** Takes what is worked out from, and the method, the newest where none is given, and returns what Civicsmith states
 *  and what it rests on (rule: the outcome). The same arguments give the same answer in every copy and every
 *  checker, in whatever order things were laid. Never throws for a refusal. */
// canon:2gfktb — The same recipe over the same inputs gives the same result
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export const workOut: <D extends string>(
  asked: Asked<D>,
  method?: string,
) =>
  | { readonly ok: true; readonly worked: Worked }
  | { readonly ok: false; readonly code: MethodUnknown | AnswersMalformed | RuleOverridden } = workOutImpl;

/** The sentence of one question, still without its blanks filled: the list's words for how it reads; and what goes into
 *  each blank, a figure or a day as it was read, or the days missing. */
export type Saying = {
  readonly question: string;
  readonly says: string;
  readonly blanks: {
    readonly value: ValueRead | null;
    readonly limit: Figure | null;
    readonly day: Day | null;
    readonly than: Day | null;
    readonly record: string | null;
    readonly missing: readonly Day[];
  };
};
/** Takes a list and what was worked out from it, and returns the sentences that say why, in the list's order: those
 *  of the questions that the outcome rests on, one for each way where the evidence shows two; and for one that can't
 *  be told or has no measure, those of what is missing or set beside. A day question without a test is told by its
 *  `yes`. The outcome's own sentence is worded by its code, by `slice/case-facts` alone, which fills the blanks: so
 *  a letter, a case and a page say the same. */
export const sayings: (list: RuleList, worked: Worked) => readonly Saying[] = sayingsImpl;

// ---- two sets of answers side by side ----

/** How two workings of one list on one act stand to each other: `same`, that no question and nothing of the rule
 *  itself reads otherwise; `one_knows_more`, that wherever they differ one side doesn't know, with what each knows
 *  that the other doesn't; `differ`, naming each thing that one reads yes and the other no, or of which they read
 *  two days, whether of a question, with what each rests on, or of whether the rule was in force, bound the office
 *  or was overridden, which rest on no reading here; or `not_alike`, that they are by another list, version or
 *  method, and are worked out again by one first. */
export type Beside =
  | { readonly is: "same" }
  | { readonly is: "one_knows_more"; readonly first: readonly Needed[]; readonly second: readonly Needed[] }
  | {
      readonly is: "differ";
      readonly on: readonly {
        readonly needs: Needed;
        readonly first: { readonly reads: "yes" | "no" | "day_only"; readonly shown: readonly Shown[] };
        readonly second: { readonly reads: "yes" | "no" | "day_only"; readonly shown: readonly Shown[] };
      }[];
    }
  | { readonly is: "not_alike" };
/** Takes two workings, of a team's own and another's, and sets them beside each other. That they are of one act is told
 *  by `isSameAct`, which the caller asks. It says which documents differ, and never which is right. */
// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
export const setBeside: (first: Worked, second: Worked) => Beside = setBesideImpl;

// ---- which act ----

/** A number that somebody gives a thing or an act and publishes: `scheme` says whose numbers they are, by the profile, the
 *  space and the form ("profile/space/form") or by the register, never by an id of a team's own copy. */
export type Numbered = { readonly scheme: string; readonly value: string };
/** An office, a thing or a party as it is told: its name, `null` where that isn't told, and its published numbers. One
 *  that an act concerned or that took part in it, told by neither, is a person. */
export type ThingNamed = { readonly name: string | null; readonly numbers: readonly Numbered[] };
/** The details of an act, and what each lacks: `number`, that something it concerned is told without a published one. */
export type ActDetail = "kind" | "day" | "concerned" | "number" | "party" | "within";
/** Which act is spoken of, as data, in words of nobody's: its kind, by a code of the record (`EventKind`); its first and
 *  last day; the office judged; what it concerned, without that office; the other parties; the larger event it was
 *  within; and the numbers that public registers give the act itself. `null`, or an empty list, says that a detail is
 *  not given, and never whether it isn't known or may not be told. `settles`, that these are all that the record
 *  holds and no other act fits them, said only where they could settle for `isSameAct` that another act is the same, but
 *  by a register's number; `false` never says why. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export type ActNamed = {
  readonly kind: string | null;
  readonly days: { readonly first: string; readonly last: string } | null;
  readonly office: ThingNamed;
  readonly concerned: readonly ThingNamed[];
  readonly parties: readonly ThingNamed[];
  readonly within: Pick<ActNamed, "kind" | "days" | "rows"> | null;
  readonly rows: readonly Numbered[];
  readonly settles: boolean;
};
/** Takes two acts as they are told, and returns whether their details settle that they are one: the offices judged have a
 *  number in common; and one register gives both acts one number, or both settle, and they are of one kind that happens
 *  once to a contract (an award, a renewal, a termination, an expiry), on one certain day, and concerned the same things,
 *  each by a number in common, a contract among them and not only the fund it is paid from, while no other detail is
 *  numbered or dated otherwise. No name, amount or likeness counts, and `false` says that nothing settles it. */
// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
export const isSameAct: (first: ActNamed, second: ActNamed) => boolean = isSameActImpl;
/** Takes an act as it is told, and another as the record holds it, and returns whether all that is told of the one is
 *  held of the other, so that a reader couldn't tell which is meant. A person told as one fits only another held so. The
 *  office is not compared: whoever holds the record knows whether the other act may be of it. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const fitsToo: (told: ActNamed, held: ActNamed) => boolean = fitsTooImpl;

// ---- words that accuse ----

/** Takes a text that a member wrote, and the place by whose language it is read, and returns each stretch, by
 *  offset, in which it says outside a quotation that somebody violated, broke or failed to follow a rule, or that
 *  they followed one, in any form of such words: the evidence alone decides either; or calls a person or an office
 *  corrupt, a crook, a liar, a fraud or guilty, or says that they lied, committed fraud, bribed or were bribed, or
 *  covered something up. It goes by three lists of them for each language (`accusing_words`, `followed_words` and
 *  `blaming_words` of `languageWords` of `found/jurisdictions`). Those on a rule are found whoever they are said of, a
 *  denial or a question among them, since such a sentence needn't name the office; those of the third only of a person
 *  or an office named right before them, and a plain denial or question isn't found. What stands behind "whether" says
 *  nothing of what happened, and is among none of them. So it misses some, and now and then
 *  stops a harmless one: nobody may say of a text that it accuses nobody because nothing was found. `null` where no
 *  accusing words are held for the language. Whoever approves, signs or concludes refuses by this, or by
 *  `accusingUnlessGiven` where what is quoted is looked up, and nobody keeps another list. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
export const accusingWords: (text: string, place: Jurisdiction) => readonly Accusing[] | null = accusingWordsImpl;

/** Words of a text that say whether a rule was followed, or that accuse somebody: where they stand in it, by offset, and
 *  themselves. */
export type Accusing = { readonly start: number; readonly end: number; readonly words: string };
/** Takes what `accusingWords` takes, and what gives the texts of others that the member may be quoting; and returns what
 *  `accusingWords` does and, in the order of the text, each such stretch inside a quotation whose words are in none of
 *  those texts. So what a document says is quoted as that document's words, and nobody makes an accusation pass by
 *  setting it in quotation marks. A quotation is given where its words stand whole and together in one of the texts, both
 *  compared as `termStands` compares. Such words that a mark cuts (the mayor "broke" the law), which `accusingWords`
 *  passes over, are returned too, unless each quotation in them is given; and so are those that stand whole in a quotation
 *  while of whom they are said stands before it (the mayor "lied"), unless it is given. A stop or a comma right before the mark that
 *  closes a quotation is the member's, and is left out. `given` is asked once at most, and only where a quotation holds
 *  such words or a part of them. A text that can't be read is not
 *  among what it gives, so a quotation is spared only where its words are shown to stand, and never in doubt. Which texts
 *  are others' is the caller's to say: a member's own account is none. That the words are said there of the same office
 *  or act isn't told. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:2acn4m — A member's own words never call a person or an office corrupt, a liar or the like, in a conclusion or in what leaves the team
export const accusingUnlessGiven: (
  text: string,
  place: Jurisdiction,
  given: () => readonly string[],
) => readonly Accusing[] | null = accusingUnlessGivenImpl;
