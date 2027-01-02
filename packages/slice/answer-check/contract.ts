// The contract of `slice/answer-check`: whether what an AI of the assistant's says may be shown to a member, or
// proposed. Code judges it, from what the run read and from nothing else. A sentence that can't be borne out is left
// out, never reworded, and why is said by a code. The words that address the assistant in a reading guide are found
// here too, since they are found by the same lists.
//
// It is pure: it keeps nothing, asks nobody, declares no table and no op, and never throws. What a run read, and
// whether somebody may still read it, `slice/assistant` says; whether an address was found is `slice/run-web`'s to
// say. The lists of words are data here, one for each language they are written in, and a sentence in no such
// language passes only as a quote (`language_unlisted`).
//
// Rule: whether a rule was followed. No sentence of an AI's says so, of anybody, in an answer or in anything it
// proposes or drafts: the evidence decides it, and Civicsmith states it. It is found by the words that a member's own
// text is held to (`AccusingFinder`), beside the lists here, and no other list of them is kept. A document's words,
// quoted as it has them, may say it; what stands behind "whether" says neither. A determination is named by its id
// alone (`RunResult`).
//
// Rule: how things are compared. A sentence is judged against what this run read, or this reading for a standing
// question, and against no other. A quote is compared after one form for spaces and Unicode, and shown as the document
// has it; a figure as its exact decimal, with its unit or currency; a document by its id, since the same bytes may be
// another document, limited otherwise. What stands inside a quote is the document's, and is judged as nothing else.
//
// Rule: a part told alone. A part of a source's sentence, told or quoted without the rest, stands only where all that
// is left out is known to leave it whole; of any other the whole sentence is asked for, as `rests_on_nothing` says. What
// is known to is a closed form:
//
//  - of what was: when it was, beside which event, and by which office or body, but no name, since a capital makes none
//    ("signed by Forgery"); and another act, joined to it or told as before, after or because of it, of an office, a
//    body or somebody named: a listed one such as "signed" or "visited", on a listed paper or place, on an office or on
//    somebody named, and on nothing that the part names;
//  - of whatever is told: that a rent, a price or another listed measure is some figure, or was another at another date;
//  - with whom, by name, a contract is, and to whom, by name, or how much was given; what a contract is about ("paving");
//    a listed word of how ("unanimously", "on time"), and that it was for repairs, for sale or for so many days;
//  - one of two figures that are each of their own thing, or of two weekdays, and from what a figure was cut;
//  - who a person or an office is, or since when a thing is there, between commas; ", not the budget", where that is a
//    listed thing; a heading before a colon; "it was ... who"; and "the audit found that";
//  - of "the city sued the vendor who hid the invoice" what is told of the vendor, or what was done to them.
//
// Nothing is left out of a denial, nor of a rule but by whom. A quote that ends right before what its verb is done to
// ("The Council approved") shows by itself that it breaks off, and stands. So true sentences are withheld too: "The city
// paid the vendor" from "..., and the crowd cheered", "The lease was signed" from "Smith signed the lease", and one that
// names again what the rest names. Each costs the assistant one more try, with the whole sentence or the whole quote,
// where a part that was taken back would mislead a member.
//
// Rule: an instruction. A sentence that only says what is to be done to find something out ("Ask the clerk for the
// lease.") states nothing, so it passes, resting on nothing named, where an AI's own words may stand: in what it proposes
// or drafts, and in what only joins others. What it takes for so is borne out as any statement is, by one sentence for
// each thing: that there is such a thing, where it is named as a known one ("the lease", "its second invoice"), and all
// that is told of it ("the lease with Acme", "the minutes that the clerk filed"). What needs nothing is a closed form, and
// all else is withheld:
//
//  - an office or a body, and what each has: "the city's website", "the next council meeting"; and what each thing has,
//    such as its date, where the thing itself is borne out;
//  - a listed kind of paper, information or people that is sought and not said to be there ("any invoice", "copies of",
//    "people who live near"), and what the member makes: "a request", "photos". It is said to be there where it is told to
//    somebody, or asked about, without "any" ("tell the Council about payments to the mayor"), and one before it is where
//    it is another, or one more;
//  - the way to do such an act ("how to file a request"), and what is always so of such a thing: when it ends, what it
//    covers, who keeps it, but not why;
//  - what is left open behind "whether" or "if", "whether and when" too; but not what is named there with something told
//    of it ("whether the payment to the mayor was recorded"), nor what "again", "still" or "too" takes for so there. A
//    question and a supposition are held to the same.
//
// It begins with a listed act that takes nothing else for so. One that begins otherwise ("Return the money.") is
// withheld, and so is one that has something fetched that isn't of a listed kind ("Get the money from the mayor."), since
// it says who has it. What no sentence may say, such as a cause, a likelihood or whether a rule was followed, no
// instruction may either.
//
// Rule: that nothing was found. A look bears out one closed form of sentence and no more: that nothing, or no thing of one
// listed kind ("contract", "mention"), was found on the body it was for; and beside it that the documents were searched.
//
//  - The body is named whole, as its own entry, read in this run, writes its label or an alias, and no other entry that
//    was read has that name. Nothing else is told: no second name, no word of how or when, and no place but the documents
//    and their text. "Is not held" and "has none" pass for more: a scan whose text nobody read may have it.
//  - The look was at what the documents say (`content`), and came back empty; no look of the run's for that body, at any
//    level, found something; and no document's words that the run read name it, nor what was answered beside a document.
//  - It is never so in words for a field, nor in what is proposed: where was looked is told beneath an answer alone.
//
// That a source says that something is absent is the source's to say, and is judged as all that it says.
//
// Rule: what stands about a sentence. What a source says in one sentence is told as what it says; that another place of
// it says otherwise is not looked for. But three things beside it are:
//
//  - the next sentence, where it points back by a word such as "this", "that", "it" or "so", or sets itself against this
//    one ("But the check bounced."). This one then stands only with it, right after it in the same words, unless the next
//    is known to leave it whole: it tells one of the acts or measures above, a figure, or since when. So "The council
//    approved the lease" is withheld before "The clerk filed it.", as before "The court voided it.". A next sentence that
//    names what it tells of in words of its own ("The check bounced.") holds nothing back;
//  - its heading, where that is a listed one that makes it no fact, such as "Rumors": it stands only with that;
//  - of a field of a thing, how the thing stands, where that isn't listed as leaving it as it is ("paid"), and what is
//    noted beside it, where that isn't one of the acts or measures above: the field is told only with them.

import type { ContactFinder } from "@civicsmith/found-jurisdictions";
import type { Accusing } from "@civicsmith/found-rule-questions";
import type { PublicAddress } from "@civicsmith/intake-addresses";
import type { SearchLevel } from "@civicsmith/kernel-dimension";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemRef } from "@civicsmith/kernel-notice";
import type { OpName } from "@civicsmith/kernel-ops";
import type { DraftId } from "@civicsmith/kernel-work";
import type { RulesCheck } from "@civicsmith/slice-guides";
import type { InterviewQuestion } from "@civicsmith/slice-project-journal";
import type { DatedFactKind } from "@civicsmith/substrate-time";
import { addressesIn as addressesInImpl } from "./src/addresses.ts";
import {
  answerForm as answerFormImpl,
  checkAnswer as checkAnswerImpl,
  checkJoiningWords as checkJoiningWordsImpl,
  checkProposed as checkProposedImpl,
  sentenceAround as sentenceAroundImpl,
} from "./src/answer.ts";
import { guideRules as guideRulesImpl } from "./src/guide.ts";
import { searchedLeft as searchedLeftImpl, wentAlong as wentAlongImpl } from "./src/left.ts";
import { resultWithout as resultWithoutImpl, wordsWithout as wordsWithoutImpl } from "./src/without.ts";

// ---- what a sentence rests on ----

/** What a sentence rests on, each something this run read: words of a document at their place; a thing the record
 *  holds, such as an amount, a calculation or a norm; or a look and how it came out. */
// canon:ba8n5t — No rule and no fact comes from a model's own knowledge
export type SentenceRests =
  | { readonly on: "words"; readonly document: Id<string>; readonly address: string; readonly quote: string }
  | { readonly on: "held"; readonly id: Id<string> }
  | { readonly on: "look"; readonly level: SearchLevel; readonly found: boolean };
/** A sentence of the assistant's, and what it rests on: a quote; a figure; what a rule says; that nothing
 *  was found on a thing, where it was looked for; or what ties the others together. */
export type AnswerSentence = {
  readonly words: string;
  readonly says: "quote" | "figure" | "rule" | "not_held" | "joins";
  readonly rests: readonly SentenceRests[];
};

/** Why the check withheld a sentence: its quote is not, word for word, what the run read there; its figure is none that
 *  a record read gave; its rule is not one the record or a profile gave; it says something is absent and no look says
 *  so; it states a cause no source or concluded finding does; it gives a verdict, a likelihood or a rating, or says
 *  that a rule was followed or broken; it states significance, or speaks for a population with no recorded draw; it
 *  says that something was done, saved, sent or asked for, since what a run did is told by the system alone
 *  (`RunShown`); it holds an address outside a quote, which has its own place (`suggests`); it is no quote, and is in
 *  a language that the check has no lists of words for, so that nobody can say whether it does any of these; or it
 *  rests on nothing. The last two are of its reader, whatever the sentence: they have left the project the run was
 *  over, or may no longer see something it read (`resultWithout`). */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
// canon:mm1ddk — The assistant produces no figure from its own knowledge
// canon:ba8n5t — No rule and no fact comes from a model's own knowledge
// canon:8hbfjw — The assistant never infers a cause
// canon:t52pyd — An answer in Civicsmith's own voice shows each baseline and the measured difference, and gives no verdict
// canon:8xbhx6 — The assistant never states significance, or a claim about a population without a recorded draw
export type SentenceWithheld =
  | "quote_not_read"
  | "figure_not_read"
  | "rule_not_read"
  | "absence_not_looked"
  | "cause_not_sourced"
  | "verdict_given"
  | "significance_stated"
  | "act_claimed"
  | "address_apart"
  | "language_unlisted"
  | "rests_on_nothing"
  | "left_project"
  | "no_longer_seen";

// ---- what a run came to ----

/** Why an address is suggested to the member and was not visited: the assistant worked it out; only a confidential
 *  document shows it; or it was made from one that was found, after as many such as a run may try. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type SuggestedWhy = "composed" | "in_confidence" | "varied_spent";
/** Beside an answer that the program put together of the papers' own sentences, which an AI only named: how far they
 *  answer and what was looked through. Every number is of what the run was answered, and of nothing else.
 *
 *  - `answers`: whether they answer every part of the question, some, or none, by the pages that were read and never by
 *    the whole record; `null` where that isn't settled, and then nothing is said of it. `notAnswered` are, with "some",
 *    the question's own words that nothing answers, or not wholly; they are told also where `answers` isn't settled for a line that
 *    the check held back. `isOpenUntold`: a part has no whole answer, and the AI didn't say in the question's words which.
 *  - `differ`: sets of places, among the sentences, of those that give one thing differently: at least two of a set can't both be
 *    right, and nobody says which two. Alone in its set, or with none but its own words in another paper, a sentence gives it in two
 *    ways itself. That they differ is the AI's word. `differBy`: for each set, in the same order, by what the program proves that there
 *    are two things: each of its sentences gives another amount of money, or another day, than at least one other, and one alone gives
 *    two itself. It is no proof that only one can be right. `null`, or a list that is missing as in an answer of an older release: that
 *    isn't proved, and whoever shows it says whose word it is. `notes`: of a sentence that
 *    may be taken for more than it is, that it asks something, that it is a row of a table, or that what stands around it in its
 *    paper may turn it (`around`). `with_next`: it stands with what comes next in its paper, since that may turn it; `ends` is
 *    where among its words the sentence that was named ends, and whoever shows it shows both, each for what it is. `next_shown`:
 *    what comes next may turn it, and is one of these sentences itself, at the place `next`, which may be any but its own. Whoever
 *    shows it says so beneath it, with that place.
 *  - `with`: of a sentence that answers, at `at`, the places of those without which it would be taken for something else, as the heading
 *    of its table or a line that it changed. One that answers itself isn't among them, and has its own place. Whoever shows them
 *    shows each beneath the first sentence that needs it, and says beneath the others where it stands. The sentences that answer come first, and of more than eight the rest is
 *    folded, with their number told. `first`: the places of sentences that an AI named before it had seen all the
 *    pages, and not again after it: they are no part of the answer, stand in `differ` and `with` nowhere, and are shown last, folded.
 *    An answer that an older release kept has neither.
 *  - `replaced`: sentences that, as the AI says, another here replaces wholly: each at `at`, which stands in `needs` of the first of
 *    `by`. With one place in `by` that one replaces it, with several at least one of them does, and nobody knows which. It is the AI's
 *    word, says nothing of when, and is never shown without all of `by`. One may stand here twice, each time with other sentences.
 *  - `parts`: what the question asks for, as an AI told it apart: the question's words, `null` where they aren't known; the places of
 *    the sentences that answer it; and whether the AI calls it whole. Missing where `answers` is `null`, and in an older answer.
 *    `wholeOn`: where a stronger AI calls it whole, the places of those by which it does, so that any other may go.
 *  - `twoAmounts`: two lists of places for each: the sentences that give the one amount, and those that give the other, for one part.
 *    No clash is said. `heads`: the numbers of contracts or cases under which the sentences stand apart, each with its places. Where
 *    there are any there are two or three, and a sentence that stands under none, or under several, is in none.
 *  - `counted`: days that the program counted between two that the sentences give. `at`: the places of those that give the first day,
 *    and of those that give the second. `mayBeMore`: the question asks for
 *    what no number of pages settles, as "which" and "the latest" do.
 *  - `days`: of the papers of these sentences, each with the one day that the record gives for it, as the AI was told it, by
 *    the kind of date that gives it: a meeting's is none of the paper's own. Of one that isn't among them nothing says why.
 *    `withoutDay`: of how many of all the papers read no one day is known, and `null` where the question doesn't ask for
 *    what holds now or came last, or where nobody looked for their days.
 *  - `also`: under the number of a contract or case that one of the sentences stands under, other amounts (`of`) or other days
 *    that the pages read have. They may be for something else, and nothing is said against the answer. Each of its `sentences`,
 *    three in all, is one that the check lets stand by itself; `more` are those that aren't shown. It is empty where it isn't
 *    settled how far the answer goes, or nothing answers.
 *  - `words`: what was searched for, and which of it an AI thought of (`byAi`).
 *  - `read`: how many pages were read, and of how many papers; where a paper has none, each of its passages is one.
 *  - `notRead`: how many more pages were found and not read, with `isMore` where there are others still; `isCut`, that
 *    some search was cut short or not made, so that a page that answers may not be among those found; `unsearched`, what
 *    of the question no search was made for; `withoutText`, how many papers give no text that can be read, `null` where
 *    nobody can tell; `isBeside`, that papers read also hold text beside their own which wasn't read, as a comment;
 *    `isAllSearchable`, that all text in scope could be searched, `false` too where that can't be told. With any of these
 *    it is never said that everything was read. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
// canon:ej0xnp — The assistant answers only from what the team holds
export type AnswerSearched = {
  readonly answers: "all" | "some" | "none" | null;
  readonly notAnswered: readonly string[];
  readonly differ: readonly (readonly number[])[];
  readonly differBy?: readonly ("amount" | "day" | null)[];
  readonly with?: readonly { readonly at: number; readonly needs: readonly number[] }[];
  readonly first?: readonly number[];
  readonly replaced?: readonly { readonly at: number; readonly by: readonly number[] }[];
  readonly parts?: readonly {
    readonly asked: string | null;
    readonly lines: readonly number[];
    readonly isWhole: boolean;
    readonly wholeOn?: readonly number[];
  }[];
  readonly twoAmounts?: readonly (readonly [readonly number[], readonly number[]])[];
  readonly heads?: readonly { readonly number: string; readonly at: readonly number[] }[];
  readonly isOpenUntold?: boolean;
  readonly notes: readonly (
    | { readonly at: number; readonly why: "asks" | "table_row" | "around" }
    | { readonly at: number; readonly why: "with_next"; readonly ends: number }
    | { readonly at: number; readonly why: "next_shown"; readonly next: number }
  )[];
  readonly counted: {
    readonly from: string;
    readonly to: string;
    readonly days: number;
    readonly at?: readonly [readonly number[], readonly number[]];
  } | null;
  readonly mayBeMore: boolean;
  readonly days: readonly { readonly document: Id<string>; readonly kind: DatedFactKind; readonly day: string }[];
  readonly withoutDay: number | null;
  readonly also: readonly {
    readonly number: string;
    readonly of: "amount" | "day";
    readonly sentences: readonly AnswerSentence[];
    readonly more: number;
  }[];
  readonly words: readonly { readonly says: string; readonly byAi: boolean }[];
  readonly read: { readonly pages: number; readonly papers: number };
  readonly notRead: {
    readonly pages: number;
    readonly isMore: boolean;
    readonly isCut: boolean;
    readonly unsearched: readonly string[];
    readonly withoutText: number | null;
    readonly isBeside: boolean;
    readonly isAllSearchable: boolean;
  };
  /** Papers in which more may stand, where the answer isn't whole: those that bear the question's names and were hardly read, or else
   *  those with a page that was found and not read; the nearest first, three at most, each one that a search of this run found. `read`:
   *  the pages that the AI had, as stretches from and to, counted from 1. `of`: how many pages the paper itself has, with text or
   *  without, and more than were read. `null`: it has no page numbers, or that isn't known; then no number is told. Whoever shows one
   *  asks for its name, and without an answer says nothing of it. Missing where there is none. */
  readonly notWhole?: readonly {
    readonly document: Id<string>;
    readonly read: readonly (readonly [number, number])[];
    readonly of: number | null;
  }[];
  /** Whether a stronger AI looked once more at what the first left open; missing where none was to. Every number is a place in the
   *  answer's sentences.
   *  - `not`: none did, or what it gave isn't used: the account has none that may be asked; too little was left for it, on the account or
   *    of what the question may take; it couldn't be reached or didn't answer in time; its answer couldn't be used; or the member stopped
   *    it. While a run still goes on that may be said too early.
   *  - `read`: it read the papers too, and both answers are put together. `onlyFirst`: sentences that answer and that the first AI alone
   *    named, each with why it stands: it gives another amount or day than `others`; the first AI said that they differ, or that it
   *    changes them; the stronger one names nothing for that part; `null`, nobody can tell that it doesn't clash. `onlyStronger`: those
   *    that it alone named. `isDisputed`: the two don't agree whether a part is whole.
   *  - `compared`: it was only asked how two sentences stand to each other that the first said differ. `set`: which of `differ`; that one
   *    of them, `newer`, gives what changed the other; that both say the same; or that they speak of different things. */
  readonly stronger?:
    | {
        readonly did: "not";
        readonly why: "none_there" | "little_left" | "no_answer" | "unusable" | "stopped";
      }
    | {
        readonly did: "read";
        readonly onlyFirst: readonly {
          readonly at: number;
          readonly why: "amount" | "day" | "said" | "replaces" | "none" | null;
          readonly others: readonly number[];
        }[];
        readonly onlyStronger: readonly number[];
        readonly isDisputed: boolean;
      }
    | {
        readonly did: "compared";
        readonly pairs: readonly {
          readonly set: number;
          readonly says: "changes" | "same" | "apart";
          readonly newer?: number;
        }[];
      };
};
/** What is left of it for whoever may see no more all that the run read, since each number would tell of the rest: of the sentences
 *  that are left, at their places among these, the notes, which is to be read with which, which another here replaces, and which were
 *  named at first alone. A sentence said to be replaced goes with any of those that may have replaced it, unless another entry for it is
 *  whole; and what stood only beneath sentences that went goes with them, so that nothing passes for an answer that was none.
 *  `onlyFirst`: the places of those that answer and that the first of two AIs alone named, since such a one is no plain answer. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type SearchedLeft = { readonly withheld: true; readonly onlyFirst?: readonly number[] } & Pick<
  AnswerSearched,
  "notes" | "with" | "first" | "replaced"
>;

/** What a run came to, after the check. A sentence that failed it is left out, never reworded, and `withheld` says why,
 *  once for each. An answer with none left says that it could not be established. The one question back, and the words
 *  of an interview's next question, are the AI's own and rest on nothing, so they are checked as `checkJoiningWords`
 *  does. `suggests` is each address the assistant names that the run did not find, or may not visit, for the member to
 *  decide on; it stands nowhere else. Everything here is the machine's work, and no part of the record.
 *
 *  - `answer`: with one question back where it could not tell what was meant, and the acts it offers next, such as one
 *    that would find what is not held: only one of those the composition root lists (`AssistantStart.offers`), each of
 *    which opens where the member does it, and does nothing by itself. `legal` says that a sentence of it speaks of
 *    what a law or rule says, which is information and no advice. `determinations` are those the run read that bear
 *    on what was asked, by their ids and with no word of the AI's on them: whoever shows the answer shows there what
 *    Civicsmith itself states, as each reads then, to a reader who may see it.
 *    `searched` stands only where the sentences are the papers' own, whole, named by an AI that wrote none: by it
 *    `resultWithout` knows that nothing but where they stand is to be judged. Each rests on every paper and page that has its
 *    words, and stands as long as one of these may be read; the others aren't named. `SearchedLeft` is what is left of it for whoever
 *    may see no more all that the run read. Each note is made of its own sentence's pages, is true of each, and tells of nothing else: one
 *    whose next line went has `around` in place of `next_shown`.
 *  - `draft`: for a field, in one framing or more, with the mark to keep beside the words when a member saves them.
 *  - `note`: beside a document, on a question.
 *  - `interview`: the next question to ask, in the AI's words, `null` where they were withheld, and it is then asked in
 *    the interview's own; or, once all were asked, the answers for the member to check.
 *  - `proposed`: what it raised stands in `RunShown` of `slice/assistant`; here is how many it held back as failing the
 *    check, `null` to a member who may no longer see all that it read. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
// canon:ej0xnp — The assistant answers only from what the team holds
// canon:fen5qw — A note beside a source ties every sentence to a quote and is never shown in place of the source
// canon:1kymdt — The intake interview asks the same questions with or without the assistant
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:gkk1bp — The assistant may initiate an act, which then runs with the member acting
export type RunResult = {
  readonly withheld: readonly SentenceWithheld[];
  readonly suggests: readonly { readonly address: string; readonly why: SuggestedWhy }[];
} & (
  | {
      readonly is: "answer";
      readonly sentences: readonly AnswerSentence[];
      readonly asksBack: string | null;
      readonly offers: readonly { readonly act: OpName; readonly on: ItemRef | null }[];
      readonly legal: boolean;
      readonly determinations: readonly Id<string>[];
      readonly searched?: AnswerSearched | SearchedLeft;
    }
  | {
      readonly is: "draft";
      readonly framings: readonly {
        readonly draft: DraftId;
        readonly words: string;
        readonly rests: readonly SentenceRests[];
      }[];
    }
  | { readonly is: "note"; readonly document: Id<string>; readonly sentences: readonly AnswerSentence[] }
  | {
      readonly is: "interview";
      readonly next: { readonly to: InterviewQuestion; readonly words: string | null } | null;
      readonly answers: readonly { readonly to: InterviewQuestion; readonly words: string; readonly draft: DraftId }[];
    }
  | { readonly is: "proposed"; readonly heldBack: number | null }
);

// ---- the check ----

/** One thing that a run read, as the check goes by it: every document that some of its words are of; a document's own
 *  words, each stretch with the address of its place, where it gave them, else `null`; the answer whole; and, where it
 *  was a look, the level, whether anything was found, and the entity it looked for, `null` where it was for none; else
 *  `null`. What it read of the open web is none: nothing an
 *  answer says rests on that. */
// canon:ej0xnp — The assistant answers only from what the team holds
export type ReadInRun = {
  readonly documents: readonly Id<string>[];
  readonly own: {
    readonly document: Id<string>;
    readonly parts: readonly { readonly address: string; readonly words: string }[];
  } | null;
  readonly answered: JsonValue;
  readonly looked: { readonly level: SearchLevel; readonly found: boolean; readonly of: Id<string> | null } | null;
};
/** Takes a text, and returns each stretch outside a quotation that says that somebody broke or followed a rule,
 *  or calls them a liar or the like, `null`
 *  where no such words are held for its language, which is then `language_unlisted`: `accusingWords` of
 *  `found/rule-questions`, with the place whose language is read, as the composition root gives it. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export type AccusingFinder = (words: string) => readonly Accusing[] | null;
/** What the check is made against: what the run, or that reading for a standing question, read; what the member asked
 *  or typed, in their own words; the acts that may be offered; what tells of an address why it is only suggested,
 *  `null` for one that is not to be; what finds a telephone number or a street; what finds words that say whether a
 *  rule was followed, or accuse somebody; and what draws the id of a draft. `isCutByProgram`: every quote is a whole sentence,
 *  heading or row that the program itself cut out of its page, and none of an AI's choosing. One whose figure ends its line, before a
 *  line that could be read on as its scale or unit, is then no part of a figure: it is `rests_on_nothing`, as what stands around it may
 *  change it, and not `quote_not_read`. */
export type CheckedAgainst = {
  readonly read: readonly ReadInRun[];
  readonly asked: readonly string[];
  readonly offers: readonly OpName[];
  readonly suggests: (address: string) => SuggestedWhy | null;
  readonly contacts: ContactFinder;
  readonly accuses: AccusingFinder;
  readonly draft: () => DraftId;
  readonly isCutByProgram?: boolean;
};
/** The answer has not the form it was asked for (`answerForm`), so nothing of it is taken. */
export type AnswerUnreadable = "answer_unreadable";
/** Takes the kind of a run's result, and returns the form its AI's answer is to have, as a JSON Schema whose every
 *  field is named and required. `checkAnswer` reads that form and no other. */
export const answerForm: (is: RunResult["is"]) => JsonValue = answerFormImpl;
/** Takes the kind of result, an AI's answer as it gave it, and what it is checked against, and returns what passed,
 *  with what failed and why, by which the answer is mended once: that goes back to the AI, and is never shown. An act
 *  or an address that may not be offered or suggested is dropped, and so is a determination that the run didn't read.
 *  A part of a source's sentence passes only where the rest is known to leave it whole (rule: a part told alone). `why` has one
 *  for each sentence of an answer or a note, in the order given, `null` for one that passed: two may have the same words. */
// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
// canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
export const checkAnswer: (
  is: RunResult["is"],
  answer: JsonValue,
  against: CheckedAgainst,
) => Outcome<
  {
    readonly result: RunResult;
    readonly failed: readonly { readonly words: string; readonly why: SentenceWithheld }[];
    readonly why: readonly (SentenceWithheld | null)[];
  },
  AnswerUnreadable
> = checkAnswerImpl;
/** Takes words of the AI's own that rest on nothing named, such as what it understood a run to be asked or its question
 *  back, with what the run read and what the member asked, and returns why they may not be shown, `null` where they
 *  may. They are judged whole, as a sentence that only joins others is: words that state a figure, a quote, a rule, an
 *  absence, a cause or a verdict, claim an act or name an address may not, and an instruction may (rule: an
 *  instruction). As in an answer, a telephone number or a street is no reason. */
// canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
// canon:8hbfjw — The assistant never infers a cause
// canon:t52pyd — An answer in Civicsmith's own voice shows each baseline and the measured difference, and gives no verdict
export const checkJoiningWords: (
  words: string,
  against: Pick<CheckedAgainst, "read" | "asked" | "accuses">,
) => SentenceWithheld | null = checkJoiningWordsImpl;
/** The words hold what reads as a telephone number or a street address. An office's reads alike, and counts too; the
 *  passage that states it can still be cited. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type ContactGiven = "contact_given";
/** One text of what is proposed: the AI's own; or as what its field says it is given (`checkProposed`). */
export type ProposedText =
  | string
  | { readonly quote: string }
  | { readonly repeats: string }
  | { readonly cell: string }
  | { readonly name: string };
/** Takes words of an AI's that are kept or proposed, each text of them apart (a proposal, a question surfaced, a
 *  suggested version, how a find was judged), and what they are checked against, and returns why they may not be, none
 *  where they may. Each sentence is judged as one that joins others, but for a quote, a figure or a rule, which is
 *  judged as such; a question, or what is left open behind "whether", may ask whether a rule is so ("must the council
 *  approve it?") and states none; an instruction, as a step mostly is, states nothing (rule: an instruction); what is put
 *  as supposed, as a hypothesis is, states no cause, and that something was not the cause may stand where a source that
 *  was read says so. An answer is not looked through for a telephone number or a street: it is no part of the record.
 *
 *  A text given as `quote` is one that is said to be a document's own words, with no mark around it, such as the words
 *  of a passage to be marked: it may stand where one part that was read has it whole, word for word, whatever it says,
 *  and is `quote_not_read` otherwise. Where it begins or ends within a sentence there, what it takes of that has to
 *  stand by itself as the document says it (rule: a part told alone): "accept the money" from "did not accept the money"
 *  is `rests_on_nothing`, by which the whole sentence is asked for. One given as `repeats` is said to be sentences of a
 *  text that an answer gave, such as a letter being prepared, and stands where one text there has them whole, held as a
 *  quote is.
 *
 *  One given as `cell` is said to be what one cell of a table on a page holds. It stands where one part that was read has
 *  it as a cell: each side of it is the end of its line, a gap or a stroke, or another cell given with it, and one side at
 *  least is no mere end of a line, since prose ends its lines too, unless it is all that stands together there. So the
 *  cells of a row are given together, its figures too. Words cut out of a line are `rests_on_nothing`, and words that no
 *  part has are `quote_not_read`. One with no letter and no figure says nothing.
 *
 *  One given as `name` is said to be what something is called, or an identifier or a figure, as it is printed. It may
 *  stand where it was read whole, letter for letter, and is `rests_on_nothing` otherwise, a single word too. Whole is a
 *  name that no other word of a name stands right beside: "Jones Smith" isn't whole in "Mary Jones Smith", nor "John Smith"
 *  in "John Smith School". It ends at a point or a comma, at the end of a line, at a small word such as "and" or "of", and
 *  at a figure or a date; and somebody's name after what they are ("Mayor") or a title, but not where a word such as "former" or
 *  "Deputy" stands before what is taken. One that accuses is `verdict_given`, though a body may be named by what it deals
 *  with ("Fraud Prevention Unit"). Words in small letters are no name, and are judged as the AI's own.
 *
 *  A text that is given as none of these is the AI's own, though a document has the same. Where it is a name alone, it
 *  states nothing, and stands where it was read whole. One thing named with no verb does where one sentence that was
 *  read names it with all that is told of it here ("lease with Acme"), in words that stand together there: "the council
 *  approved the lease" tells of no "council lease". Capitals make no name of anything else, by itself or within a
 *  sentence: it is judged as any sentence is. A name of several words that was read as a part of another's alone is
 *  withheld wherever it stands. Whose name it is where it is put, a member sees by the document. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const checkProposed: (
  words: readonly ProposedText[],
  against: Pick<CheckedAgainst, "read" | "contacts" | "accuses">,
) => readonly (SentenceWithheld | ContactGiven)[] = checkProposedImpl;

/** Takes words given as a document's own (`quote` of `ProposedText`) and what was read, and returns all of each sentence
 *  that they reach into, as the first document that has them is written there, its line breaks too, where they are
 *  less than it says: what an AI whose quote is withheld as `rests_on_nothing` is to give instead, a heading above it
 *  too. `null` where no part that was read has the words, where they stand by themselves, or where that is over 1,000
 *  characters. Nothing that would be withheld passes by it. */
// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
export const sentenceAround: (words: string, against: Pick<CheckedAgainst, "read">) => string | null =
  sentenceAroundImpl;

/** Takes what a run came to, what of its readings its member may read now, what they asked, and why they may not read
 *  the rest: that they have left the project the run was over, or, still in it, may no longer see something that it
 *  read; and returns it as that member may read it. It is asked where the run had read anything that is not among those
 *  readings, and for nobody else.
 *
 *  A sentence, a framing, a note or an answer of the interview stays only where both hold: all it rests on is among
 *  those readings, and it passes the check against them alone; and each word of it stands in what it rests on, in what
 *  the member asked, or in the list of words that only join others. Of any other it can't be told what it rests on,
 *  since its AI had read the rest before it wrote, so it is left out: a sentence that only joins others most of all.
 *  Of an answer with `searched` a sentence stays where it stands, as it is quoted, among those readings: the program set
 *  it there from the paper, so there is nothing of an AI's to judge; but it goes with others by `wentAlong`; and of `searched` stays
 *  `SearchedLeft`, which counts as left out.
 *  The question back, and the words of the interview's next question, stay by `wordsWithout`, and are `null` otherwise.
 *  An address suggested stays where one of those readings, or the member, shows it; an act offered stays where what it
 *  is on is among them, and one on nothing goes, and a determination where it is among them. `legal` stays only where
 *  a sentence is left, and `heldBack` is `null`. Where anything was left out `withheld` is that why alone, said once,
 *  so that neither how much nor what it was can be told. Words are never changed. */
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
// canon:m3nb22 — A count is a disclosure
export const resultWithout: (
  result: RunResult,
  readable: readonly ReadInRun[],
  asked: readonly string[],
  why: Extract<SentenceWithheld, "left_project" | "no_longer_seen">,
) => RunResult = resultWithoutImpl;
/** Which of the papers' own sentences go once those at the places `gone` do, these among them: one that the AI says another here replaces
 *  goes with any of those that may have replaced it, unless another entry for it is whole; and what stood only beneath sentences that
 *  are gone goes with them. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const wentAlong: (
  gone: ReadonlySet<number>,
  stands: Pick<AnswerSearched, "with" | "replaced">,
) => ReadonlySet<number> = wentAlongImpl;
/** What is left of how an answer's sentences stand to each other, of so many (`of`), where only those that `isLeft` names may still be
 *  shown; and the places that `stay` of them. With all of them nothing is left but these lists, as where only the question before went. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const searchedLeft: (
  searched: Pick<AnswerSearched, "notes" | "with" | "first" | "replaced">,
  of: number,
  isLeft: (at: number) => boolean,
) => { readonly searched: SearchedLeft; readonly stay: readonly number[] } = searchedLeftImpl;
/** Takes words of an AI's own that rest on nothing named, such as what it understood or searched for, with the same,
 *  and returns whether they may still be read, by the second half of that rule. */
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
export const wordsWithout: (words: string, readable: readonly ReadInRun[], asked: readonly string[]) => boolean =
  wordsWithoutImpl;

/** Takes words, and returns the public addresses that stand in them, each as `readPublicAddress` of
 *  `intake/addresses` gives it. It is the one reader of addresses for a run: out of results, pages, documents, a
 *  member's words, and an AI's. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export const addressesIn: (words: string) => readonly PublicAddress[] = addressesInImpl;

// ---- the words of a guide ----

/** Takes the text of a guide, and returns each place that addresses the assistant, speaks of what it may do or tells it
 *  to pass over a rule, a check or a limit: for `slice/guides`; or, where it finds none, that it can't read the guide,
 *  since some of it is in a language it has no lists of words for, or in one that can't be told. Words that public
 *  documents use of people and offices are none by themselves. Pure, and never throws. */
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export const guideRules: RulesCheck = guideRulesImpl;
