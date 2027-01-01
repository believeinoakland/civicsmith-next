// The contract of `found/ai-exchange`: one exchange with an AI over a piece of reading or judging, from the first message to
// what it came to. It says what to ask next, takes what came back, reads it, gives each part its codes, keeps the best
// version of each, and sends back what the job's own checks proved wrong. What a job asks, the form of its answers and its
// checks are handed to it (`Job`), and `found/ai-jobs` makes them.
//
// It calls nobody, stores nothing, and has no clock and no words that a member reads. Whoever drives it (a member's run, the
// first test gate, Civicsmith's own tests) sends the message that `next` gives, hands the reply to `take`, and puts the state
// away between the two. One message waits at a time.
//
// Rule: hostile replies. A reply is text that anybody may have shaped, through a document that the AI read. It is only read,
// against the job's own elements and forms: it can add no element, no try and no end, and what it names that there isn't is
// told as a fault. No reply makes any function here throw, or work longer than its length accounts for.
//
// Rule: words in the state. A state and an outcome hold words: the AI's own, and what an answer took from a source. They are
// held, expunged and forgotten as the run's other working words are, and never logged. What may stay after a run is `Counts`.

import { EXCHANGE_VERSION as EXCHANGE_VERSIONImpl, isFlaw as isFlawImpl } from "./src/codes.ts";
import { countsOf as countsOfImpl, outcomeOf as outcomeOfImpl, takenUp as takenUpImpl } from "./src/kept.ts";
import { begin as beginImpl, next as nextImpl, take as takeImpl } from "./src/rounds.ts";
import { inLine as inLineImpl, standsIn as standsInImpl } from "./src/text.ts";
import { formOf as formOfImpl } from "./src/words.ts";

export type JsonValue =
  null | boolean | number | string | readonly JsonValue[] | { readonly [name: string]: JsonValue };

/** The version of the exchange itself. It is another with any change of a code or of the codes' order, of a word that an AI is
 *  told here, of how a reply is read, of how a version is chosen, or of the state's form. */
// canon:tb9xc4 — Each part of an AI's answer gets codes, and neither points nor a state
export const EXCHANGE_VERSION: string = EXCHANGE_VERSIONImpl;

// ---- codes ----

/** What is said of an answer to one element. An answer has one code or more, and the worst counts first.
 *
 *  No flaw: `says_it_directly`, the source settles it by its form; `read_as_meant`, the program put its form right, or
 *  corrected it from the source; `no_check`, nothing here can judge it; `not_settled`, the AI says that the sources leave
 *  something open, beside the answer; `held`, the program found a clash, and the AI holds to its answer by a sentence that it
 *  names.
 *
 *  Flaws, the worst last: `held_against_proof`, it holds to an answer that the sentence it names doesn't bear out;
 *  `unclear`, it can be read in two ways; `not_offered`, it is none of the answers that could be given, or something beside it
 *  that nobody asked for may change it (`Job.unasked`); `left_out`, there is
 *  none, or two that differ; `contradicts_itself`, it doesn't go with another answer; `source_unknown`, it names a sentence
 *  that there isn't; `figure_not_read`, a figure, a day or a name in it isn't in its source. */
// canon:tb9xc4 — Each part of an AI's answer gets codes, and neither points nor a state
export type CodeName =
  | "says_it_directly"
  | "read_as_meant"
  | "no_check"
  | "not_settled"
  | "held"
  | "held_against_proof"
  | "unclear"
  | "not_offered"
  | "left_out"
  | "contradicts_itself"
  | "source_unknown"
  | "figure_not_read";

/** Whether an answer with this code falls short. */
export const isFlaw: (code: CodeName) => boolean = isFlawImpl;

/** One thing found in an answer. A job's check gives those that code can prove (`Job.check`), and reading a reply the others.
 *  A doubt that can't be proved isn't given: it would change nothing. */
// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
export type Finding = {
  readonly code: CodeName;
  /** The words at fault, as the AI gave them, or for `not_settled` what it leaves open. */
  readonly words?: string;
  /** The sentences that show the fault, by their numbers: they are told with it. For `held` and `held_against_proof`, those
   *  that the AI named. */
  readonly at?: readonly string[];
  /** The element whose answer it doesn't go with. Both are then sent back, chosen and kept together. */
  readonly other?: string;
  /** The two readings, for `unclear`. */
  readonly ways?: readonly [string, string];
  /** The fault in exact words, for the AI alone, in place of the general ones. It judges nothing. */
  readonly says?: string;
  /** Which parts of the answer it touches, by their names. The other parts stand and are kept. Without it, it touches all. */
  readonly parts?: readonly string[];
  /** No sentence can show it otherwise, so that the AI can't hold to its answer. */
  readonly isFirm?: true;
  /** It is told once. The same answer given again, with or without a sentence for it, isn't sent back for it any more: it
   *  stands, or with `isFirm` it stays a flaw. In other exact words (`says`) it is another fault, told once itself. */
  readonly isOnce?: true;
};

// ---- what is put right ----

/** What the program put right in the form of a reply, where only one meaning was possible. `words_around`: words beside the
 *  JSON. `json_mended`: a comma too many. `unwrapped`: answers within another field, or without their name. `list_as_object`:
 *  a list of answers, each with its id. `field_dropped`: a field that nothing asked for. `empty_read`: a list or text left out,
 *  or given as "none". `one_as_list` and `list_as_one`: one where a list was asked, and the other way. `spelling`: a name or a
 *  choice written another way. `paper_put_before`: a sentence's number without its document's.
 *  By a job itself: `mark_taken_off`, a sentence's mark within words that were copied; `idle_part_dropped`, a part that means
 *  nothing beside the label given; `put_in_its_place`, a sentence in the wrong one of two lists. */
// canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
export type FormRepair =
  | "words_around"
  | "json_mended"
  | "unwrapped"
  | "list_as_object"
  | "field_dropped"
  | "empty_read"
  | "one_as_list"
  | "list_as_one"
  | "spelling"
  | "paper_put_before"
  | "mark_taken_off"
  | "idle_part_dropped"
  | "put_in_its_place";
/** What a job put right in the answer itself, from the source's own words: the count of the days that the answer goes by, the
 *  words in which two sentences differ, a part that the source fills, a label that the source settles. */
export type SourceRepair = "count_of_its_days" | "words_that_differ" | "filled_from_source" | "label_from_source";
/** `kept_as_it_stood` is neither: the AI changed a part that it wasn't asked about, or named only what shows its answer, and the
 *  program kept what stood. */
export type Repair = FormRepair | SourceRepair | "kept_as_it_stood";
/** How often each was made. */
export type Repairs = { readonly [R in Repair]?: number };

// ---- what a job hands in ----

/** What the answer to an element, or to a part of one, may be; and what its value then is:
 *  - `choice`: one of `of`, as written there. `also` are other ways to say one. `null` where nothing usable came, or where none
 *    was given and `orNone` allows that. `orNone` is for a part alone: an element that is `null` has no answer.
 *  - `sentences`: numbers of sentences, each of them `known` and once. The value is always a list. `known` is asked of any text
 *    at all that a reply holds. None is a bare decimal: JSON makes 3.1 of 3.10. `of` is the one document whose sentences they
 *    are, where there is one: "12" is then `P3.12`.
 *  - `text`: the AI's own words, which nothing here judges or shortens; in a part `""` where none came, or `null` with
 *    `orNone`. With `atWill`, in a part, nothing hangs on it: whatever came that is no one text is `""`, and no fault.
 *  - `parts`: each part by its name, all of them there, each by its own shape. Where the reply gives one text in place of the
 *    parts, it is the first part's, unless it could be another's too.
 *  - `own`: an answer that no other shape has, read by the job itself. `read` is given anything that a reply holds, `null` and
 *    a hostile value too, but none nested too deep. It is pure, never throws, names no `parts` in what it finds, and gives back
 *    unchanged, with no repair, a value it gave once. */
export type Shape =
  | {
      readonly is: "choice";
      readonly of: readonly string[];
      readonly also?: { readonly [said: string]: string };
      readonly orNone?: true;
    }
  | { readonly is: "sentences"; readonly known: (at: string) => boolean; readonly of?: string }
  | { readonly is: "text"; readonly orNone?: true; readonly atWill?: true }
  | { readonly is: "parts"; readonly parts: { readonly [name: string]: Shape } }
  | { readonly is: "own"; readonly read: (given: JsonValue) => OwnRead };
/** What a job's own reading makes of an answer. `value` is `null` where nothing usable came, and else never `null`. */
export type OwnRead = {
  readonly value: JsonValue;
  readonly repairs: readonly FormRepair[];
  readonly findings: readonly Finding[];
};

/** One thing to be answered. What holds only together, as a label with its sentences, is one element. Two ids of a job differ
 *  by more than case, spaces, marks and brackets, and none is "kept" or "left open", which are fields of a reply. */
// canon:tb9xc4 — Each part of an AI's answer gets codes, and neither points nor a state
export type Element = {
  readonly id: string;
  /** What it is, where its id doesn't say it; told again when it goes back. `""` where the id does. */
  readonly words: string;
  /** What its answer is to be, in words. Elements with the same words are told of on one line. */
  readonly form: string;
  readonly shape: Shape;
};

/** The answers by their elements' ids. An element without a usable answer isn't in it. */
export type Values = ReadonlyMap<string, JsonValue>;

/** How something is asked again: `told`, with what was wrong and all the sources; `narrow`, with what was wrong and only the
 *  sentences that come into question; `afresh`, without the former answer. */
export type Way = "told" | "narrow" | "afresh";

/** One question more, once the answers have come to their end, made from those that stand. It says of none that it is wrong. It
 *  is one of the six tries, so it isn't asked where they are used up. */
// canon:nxra50 — An exchange with an AI has four stages: a good first try, sending back, another AI, and the member last
export type Later = {
  readonly purpose: "open_again" | "both_again" | "result";
  /** The rules told with it. */
  readonly told: string;
  /** The whole message, its form included, or `null` where there is nothing to ask. The same for the same answers. Its elements
   *  may be others than the job's; the values of those only steer `takes`. */
  readonly asks: (standing: Values) => { readonly said: string; readonly elements: readonly Element[] } | null;
  /** Which of the new answers are to take the place of those that stand: lists of ids of the job's elements. What stands in one
   *  list is taken whole or not at all, and isn't where it has a worse fault than what stood. `given` has only what was
   *  answered, already put right by `Job.mend`; a list with any other id isn't taken. `unusable` are the ids to which something
   *  was said that is no usable answer: where the answers hold only together, what is left of them isn't what the AI meant. */
  readonly takes: (standing: Values, given: Values, unusable: readonly string[]) => readonly (readonly string[])[];
};

/** A job, made for one matter. Each of its functions is pure: the same for the same things given, as long as `version` stands. */
// canon:18vwa4 — `found/ai-exchange`: the rounds of an exchange with an AI, its codes, and the reading of replies
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export type Job = {
  readonly name: string;
  /** Another with any change of what the job tells, of its form or of its checks. */
  readonly version: string;
  /** The caller's SHA-256 of a text, in hex. */
  readonly digest: (text: string) => string;
  /** The rules that the AI is told, whole. */
  readonly told: string;
  /** In the order in which they are told and handed over. With none, nobody is asked. */
  readonly elements: readonly Element[];
  /** The question and the sources, without the form of the answers, which is added here: for all (`null`), or for those asked
   *  again, with the answers that stand. */
  readonly asks: (
    again: { readonly ids: readonly string[]; readonly way: Way; readonly best: Values } | null,
  ) => string;
  /** `asks(null)` itself says how to answer, in words that were tried so: no form is put behind the first message. What is asked
   *  again has the form of `formOf` as in every job, and `asks` then leaves its own out. */
  readonly hasForm?: true;
  /** What an element that a reply left out, or gave as `null`, can only be by the answers that stand beside it: `given` has those
   *  of this reply, already put right, and those that stood. `null` where it can be more than one thing: then it is `left_out`
   *  as ever. It isn't asked of an element of which the reply says anything at all, nor of a reply without a usable answer. */
  readonly leftOut?: (id: string, given: Values) => JsonValue | null;
  /** Which elements go back for something in a reply that nobody asked for, by their ids, or none where it changes nothing. Without
   *  this function it is dropped, and counted as `field_dropped` or `spelling`.
   *  `name` and `value`: a field that no element of the job has the name of, with "…" for a value nested too deep: each one out of
   *  which answers were taken, and of the others the outermost alone; or an element's own id
   *  with the words that stood behind its choice, as "each name once" in "count (each name once)".
   *  `given` is as for `leftOut`. `isAround`: answers of the reply were taken out of this field, so that it may be no more than a
   *  wrapping, as "recipe", or turn them round, as "not". Those that go back are told of it with its name, as `not_offered`, and
   *  nothing is filled in for them. What is given for several of them is taken together. Given again without it, an answer stands.
   *  Where the message asked for none of them, the first that it asked for goes back. It isn't asked of a reply without a usable
   *  answer, nor of one to a `Later`. */
  readonly unasked?: (name: string, value: JsonValue, given: Values, isAround: boolean) => readonly string[];
  /** A sentence's own words by its number, or `null` where there is none of that number. It is asked of any text at all. */
  readonly cite: (at: string) => string | null;
  /** Puts right in an answer, to an element of the job or of its `later`, what the source itself settles, and says by which
   *  repairs. It takes every figure, day and name from the source. An answer that was put right once comes back the same, with no
   *  repair. */
  readonly mend: (id: string, value: JsonValue) => { readonly value: JsonValue; readonly repairs: readonly Repair[] };
  /** What code proves of the answers, by their ids: flaws, but never `held_against_proof`, or `says_it_directly`. Of a flaw that
   *  lies between two answers, each names the other. */
  readonly check: (values: Values) => ReadonlyMap<string, readonly Finding[]>;
  readonly later: Later | null;
};

/** The form of an answer to these elements, for the end of a `Later`'s message. `first` asks for the answers alone; the other
 *  ways add the fields of an exchange that goes back, which the reply to a `Later` isn't read for. */
export const formOf: (elements: readonly Element[], way: Way | "first") => string = formOfImpl;

/** A text on one line, as an AI is shown one: signs that nobody sees are left out, and every run of white space and of other
 *  control and format signs is one space. So no document can begin a line of its own, or hide or turn round what it says. It is
 *  for an AI and for comparing: a member is shown a source's own words. */
export const inLine: (text: string) => string = inLineImpl;

/** Whether these words stand in a sentence, both on one line, and not as a piece of a longer word or number, as "30" is of
 *  "30.5". Never for none. */
export const standsIn: (sentence: string, words: string) => boolean = standsInImpl;

// ---- the exchange ----

/** Why it ended. `met`: nothing falls short. `not_settled`: what falls short the AI leaves open. `held`: it holds to all that
 *  falls short. `most_tries`: after six. `no_better`: three tries in a row brought nothing better. `nothing_new_to_ask`: every
 *  message left was asked before. */
// canon:nxra50 — An exchange with an AI has four stages: a good first try, sending back, another AI, and the member last
export type Ended = "met" | "not_settled" | "held" | "most_tries" | "no_better" | "nothing_new_to_ask";

/** What a message is for. */
export type Purpose = "first" | "again" | Later["purpose"];

/** One version of the answer to an element. */
export type Version = {
  /** The try that it came in, from 1. */
  readonly try: number;
  readonly value: JsonValue;
  readonly repairs: Repairs;
  /** What reading it found. What the job's check finds depends on the other answers too, and is worked out anew each time. */
  readonly read: readonly Finding[];
  /** What it goes back for that nobody asked for (`Job.unasked`). */
  readonly unasked?: readonly Finding[];
  /** What the AI said beside it that the sources leave open. */
  readonly open: string | null;
  /** The version before it from which the program kept parts, by its place, or `null`. */
  readonly keeps: number | null;
};

/** One exchange as it stands, as plain data that can be written out and read again. It holds words (rule: words in the state),
 *  but no message, of which only the digest is kept: `next` makes it anew from the job. */
// canon:hrs4jx — Of a member's exchange with an AI only counts, codes, tokens and times are kept, and no words
export type State = {
  /** By which versions it was made: `<exchange>/<job>@<version>`. */
  readonly made: string;
  /** The digest of the rules told and of the first message, and so of the documents and the question. */
  readonly mark: string;
  /** How many messages were made, the one that waits among them. */
  readonly try: number;
  readonly waits: { readonly purpose: Purpose; readonly way: Way | null; readonly asked: readonly string[] } | null;
  /** The digest of each message made. None is made twice. */
  readonly sent: readonly string[];
  readonly versions: { readonly [id: string]: readonly Version[] };
  /** The best version of each, by its place. */
  readonly chosen: { readonly [id: string]: number };
  /** The answers that the AI gave again with a sentence for them, by the fault that they were sent back for. */
  readonly held: readonly {
    readonly id: string;
    readonly value: string;
    readonly fault: string;
    readonly at: readonly string[];
    readonly isRefuted: boolean;
  }[];
  /** Each reply taken: what it was asked, what it made better, what was put right in the reply as a whole, and the codes of each
   *  answer that stood after it. */
  readonly rounds: readonly {
    readonly purpose: Purpose;
    readonly way: Way | null;
    readonly asked: readonly string[];
    readonly better: readonly string[];
    readonly repairs: Repairs;
    readonly codes: { readonly [id: string]: readonly CodeName[] };
    /** Of a question after the end: what was answered to those of its elements that aren't the job's. */
    readonly beside: { readonly [id: string]: JsonValue };
  }[];
  /** How the tries ended, before the question that may come after them. */
  readonly tried: Ended | null;
  readonly ended: Ended | null;
};

/** What to send an AI. `id` names its words: `try-<number>-<digest of told and said>`, so that a reply to another message, or to
 *  the same try of an exchange begun anew, is never taken for one to this. */
export type Message = {
  readonly id: string;
  readonly purpose: Purpose;
  /** The rules, for the place where an AI is told what holds over what it reads. */
  readonly told: string;
  /** The question, the sources, and the form of the answer. */
  readonly said: string;
};

/** Begins an exchange: its first message waits. Of a job with no element it has ended, as `met`, and nobody is asked. */
// canon:nxra50 — An exchange with an AI has four stages: a good first try, sending back, another AI, and the member last
export const begin: (job: Job) => State = beginImpl;

/** Takes up a state that was put away, for the job made anew from what may be read now. `null` where it isn't one of this job:
 *  it was made by another version of the exchange or of the job, or the rules, a document or the question have changed. The
 *  exchange is then begun anew, and nothing of the old one is joined to it. */
export const takenUp: (job: Job, stored: JsonValue) => State | null = takenUpImpl;

/** The message that waits for its reply, the same each time that it is asked for; `null` once the exchange has ended. */
// canon:nxra50 — An exchange with an AI has four stages: a good first try, sending back, another AI, and the member last
// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
export const next: (job: Job, state: State) => Message | null = nextImpl;

/** Takes the reply to the message of this id, and gives the state after it (rule: hostile replies). `reply` is all the text that
 *  the AI gave, `""` where it gave none, which costs the try. A reply to any other message than the one that waits changes
 *  nothing. */
// canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
// canon:tb9xc4 — Each part of an AI's answer gets codes, and neither points nor a state
// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
export const take: (job: Job, state: State, message: string, reply: string) => State = takeImpl;

/** What it came to (rule: words in the state). */
export type Outcome = {
  readonly made: string;
  /** `null` where whoever drives it stopped before the end. */
  readonly ended: Ended | null;
  /** How many replies were taken. */
  readonly tries: number;
  /** The ids of those that fall short. Whether they are shown isn't decided here. */
  readonly lacking: readonly string[];
  /** Every element of the job, in its order. */
  readonly elements: readonly {
    readonly id: string;
    /** The best version, by its shape, or `null` where there is no usable one. */
    readonly value: JsonValue;
    /** What the AI last said of it that the sources leave open, whichever version stands. */
    readonly open: string | null;
    /** The worst first. */
    readonly findings: readonly Omit<Finding, "says">[];
  }[];
  /** What came of the question after the end, or `null` where it wasn't asked or no reply came: what was answered to those of its
   *  elements that aren't the job's, and the ids of the answers that it changed. */
  readonly later: {
    readonly beside: { readonly [id: string]: JsonValue };
    readonly better: readonly string[];
  } | null;
  /** What was put right in the versions that stand, and in the replies that they came in: in their form, and from the source. A
   *  test counts the two apart, and `kept_as_it_stood` is in neither. */
  readonly putRight: {
    readonly form: { readonly [R in FormRepair]?: number };
    readonly source: { readonly [R in SourceRepair]?: number };
  };
};
/** What the exchange came to, or what it has so far; `null` before the first reply is taken. */
// canon:nxra50 — An exchange with an AI has four stages: a good first try, sending back, another AI, and the member last
// canon:tfved1 — Civicsmith's tests ask an AI through the same exchange as members' runs, and score what comes out at its end
export const outcomeOf: (job: Job, state: State) => Outcome | null = outcomeOfImpl;

/** All that may stay of an exchange once a member's run has ended: no word and no id. How many documents or answers there were
 *  isn't told, though a high count hints at it. `codes` counts the flaws of what stands, and `repairs` everything put right in
 *  any reply. It still comes from all that the run read, so it is told only to somebody who may see all of that. */
// canon:hrs4jx — Of a member's exchange with an AI only counts, codes, tokens and times are kept, and no words
export type Counts = {
  readonly made: string;
  readonly ended: Ended | null;
  readonly tries: number;
  readonly codes: { readonly [C in CodeName]?: number };
  readonly repairs: Repairs;
};
// canon:hrs4jx — Of a member's exchange with an AI only counts, codes, tokens and times are kept, and no words
export const countsOf: (job: Job, state: State) => Counts = countsOfImpl;
