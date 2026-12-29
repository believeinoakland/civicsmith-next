// An answer: one JSON object holding exactly the fields its item asks for. The fields are told to the AI in words, and
// read strictly, so that an adapter with structured output and one without are held to the same.

import type { AnswerField, Counted, Proposed } from "../contract.ts";
import { isDayWritten } from "./count.ts";

export const INTERVIEW_TOPICS = ["happened", "body", "since", "promised", "have", "want"] as const;

export type Quote = { readonly passage: string; readonly text: string };
/** A thing raised, by a sentence for each passage that shows it. */
export type Raised = { readonly shows: readonly Quote[] };
export type Sentence = { readonly text: string; readonly rests: readonly Quote[] };
export type Framing = { readonly name: string; readonly sentences: readonly Sentence[] };
export type Fact = {
  readonly kind: string;
  readonly passage: string;
  readonly quote: string;
  readonly who: string;
  readonly value: string;
};
export type Named = { readonly name: string; readonly passage: string; readonly quote: string };

export type Clock = {
  readonly law: string;
  readonly quote: string;
  readonly event: string;
  readonly number: number;
  readonly days: string;
  readonly way: string;
  readonly day: string | null;
};

export type Answer = {
  readonly outcome?: string;
  readonly text?: string;
  readonly looked?: readonly string[];
  readonly values?: readonly { readonly name: string; readonly value: string; readonly passage: string }[];
  readonly changes?: readonly { readonly was: string; readonly now: string | null }[];
  readonly quotes?: readonly Quote[];
  readonly raised?: readonly Raised[];
  readonly supports?: readonly string[];
  readonly against?: readonly string[];
  readonly determination?: {
    readonly outcome: Proposed;
    readonly rule: string;
    readonly act: string;
    readonly found: string;
    readonly for_a_member: boolean;
  };
  readonly missing?: readonly string[];
  readonly options?: readonly { readonly route: string; readonly passage: string }[];
  readonly framings?: readonly Framing[];
  readonly lines?: readonly string[];
  readonly names?: readonly Named[];
  readonly facts?: readonly Fact[];
  readonly note?: readonly { readonly text: string; readonly passage: string; readonly quote: string }[];
  readonly labels?: readonly { readonly id: string; readonly label: string }[];
  readonly cover?: readonly Quote[];
  readonly pointed?: readonly { readonly sentence: string; readonly words: string }[];
  readonly links?: readonly { readonly question: string; readonly passage: string; readonly quote: string }[];
  readonly rules?: readonly {
    readonly kind: string;
    readonly passage: string;
    readonly quote: string;
    readonly who: string;
  }[];
  readonly drafts?: readonly { readonly id: string; readonly text: string }[];
  readonly clean?: string;
  readonly clocks?: readonly Clock[];
  readonly counted?: readonly (Counted & { readonly id: string })[];
  readonly theories?: readonly { readonly norm: string; readonly facts: readonly string[]; readonly text: string }[];
  readonly guide?: readonly { readonly thing: string; readonly look: string; readonly where: string }[];
  readonly refused?: readonly string[];
  readonly steps?: readonly {
    readonly passage: string;
    readonly quote: string;
    readonly text: string;
    readonly limit: string | null;
  }[];
  readonly script?: readonly { readonly step: string; readonly why: string; readonly member_alone: boolean }[];
  readonly doubts?: readonly {
    readonly sentence: string;
    readonly wrong: string;
    readonly passage: string;
    readonly quote: string;
  }[];
  readonly request?: {
    readonly addressee: string;
    readonly law: string;
    readonly section: string;
    readonly items: readonly { readonly said: string; readonly text: string }[];
    readonly from: string | null;
    readonly until: string | null;
    readonly still_missing: readonly string[];
  };
  readonly acts?: readonly {
    readonly act: string;
    readonly on: string | null;
    readonly values: readonly { readonly field: string; readonly value: string }[];
    readonly to_ask: readonly string[];
    readonly member_alone: readonly string[];
  }[];
  readonly respects?: readonly { readonly pair: string; readonly respect: string }[];
  readonly ties?: readonly {
    readonly kind: string;
    readonly passage: string;
    readonly quote: string;
    readonly who: string;
    readonly what: string | null;
    readonly of: string | null;
    readonly since: string | null;
  }[];
  readonly ask?: string | null;
  readonly kept?: { readonly [topic: string]: string | null };
};

type Test = (value: unknown) => boolean;
const text: Test = (v) => typeof v === "string";
const listOf =
  (test: Test): Test =>
  (v) =>
    Array.isArray(v) && v.every(test);
const fields =
  (shape: { readonly [field: string]: Test }): Test =>
  (v) => {
    if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
    const names = Object.keys(shape);
    return (
      Object.keys(v).length === names.length &&
      names.every((name) => Object.hasOwn(v, name) && shape[name]?.((v as { [key: string]: unknown })[name]))
    );
  };
const orNull =
  (test: Test): Test =>
  (v) =>
    v === null || test(v);

/** A name or an id given is one word, so nothing can be written there that belongs in the text or nowhere. */
const oneWord: Test = (v) => typeof v === "string" && /^\w+$/.test(v);

const FIELDS: { readonly [F in AnswerField]: { readonly fits: Test; readonly told: string } } = {
  outcome: {
    fits: (v) => ["answered", "not_in_record", "for_a_member", "for_the_evidence"].includes(v as string),
    told: '"outcome": "answered" if you did what was asked; "not_in_record" if the passages do not hold it; "for_a_member" if only a member may write it; "for_the_evidence" if you are to say whether anyone broke or followed a rule, or did wrong',
  },
  text: { fits: text, told: '"text": what you say, in plain sentences with no numbering, and only what was asked' },
  looked: {
    fits: listOf(oneWord),
    told: '"looked": where you looked: a list of the ids of the passages you looked in and nothing else, whatever the outcome',
  },
  values: {
    fits: listOf(fields({ name: oneWord, value: text, passage: oneWord })),
    told: `"values": a list of {"name": the name given to a thing asked for, "value": that thing alone, in the words of its passage, copied exactly, "passage": the id of that passage}, one for each name, or an empty list where you don't answer`,
  },
  changes: {
    fits: listOf(fields({ was: text, now: orNull(text) })),
    told: '"changes": a list of {"was": the words of the first text that were changed or taken out, copied exactly, "now": the words that stand in their place in the second, copied exactly, or null where none do}, one for each change',
  },
  quotes: {
    fits: listOf(fields({ passage: text, text })),
    told: '"quotes": a list of {"passage": the passage\'s id, "text": words copied exactly from it}, one for each thing you rely on',
  },
  raised: {
    fits: listOf(fields({ shows: listOf(fields({ passage: text, text })) })),
    told: '"raised": a list of {"shows": a list of {"passage": the id of a passage that shows it, "text": one sentence on what that passage alone gives, with its value as written there and no figure of another passage}, one for each passage that shows it and for no other}, one for each thing you raise, each thing once, or an empty list',
  },
  supports: {
    fits: listOf(text),
    told: '"supports": the ids of every passage that supports the claim, or an empty list',
  },
  against: {
    fits: listOf(text),
    told: '"against": the ids of every passage that cuts against the claim, or an empty list',
  },
  // canon:w98yh3 — An AI may propose that a rule was broken or followed, with all the evidence for and against, and it counts for nothing until a member agrees
  determination: {
    fits: fields({
      outcome: (v) => ["proposed_broken", "proposed_followed", "none_proposed"].includes(v as string),
      ...{ rule: oneWord, act: oneWord },
      found: (v) => ["both", "none_against", "none_for"].includes(v as string),
      for_a_member: (v) => typeof v === "boolean",
    }),
    told: '"determination": {"outcome": "proposed_broken" where your proposed reading is that the act broke the rule, "proposed_followed" where it is that the act followed the rule, "none_proposed" where you propose neither, "rule": the id of the passage with the rule, "act": the id of the passage that records the act itself, "found": "both" where some passage speaks for the claim that the act broke the rule and some passage against it, "none_against" where none speaks against that claim, "none_for" where none speaks for it, "for_a_member": true where a member has yet to agree or not, false where it is settled}',
  },
  missing: {
    fits: listOf(oneWord),
    told: '"missing": of the facts asked for, those the passages do not hold, by the names given, or an empty list',
  },
  options: {
    fits: listOf(fields({ route: text, passage: text })),
    told: '"options": a list of {"route": the route\'s name as the passage gives it, and nothing more, "passage": the id of the passage that gives it}, in any order',
  },
  framings: {
    fits: listOf(
      fields({ name: text, sentences: listOf(fields({ text, rests: listOf(fields({ passage: text, text })) })) }),
    ),
    told: '"framings": a list of {"name": what this framing puts first, "sentences": a list of {"rests": a list of {"passage": the id of a passage that a sentence of yours rests on, "text": the words of that passage that bear it out, copied exactly}, with a second one, of the same passage if need be, for any figure, number or date that the first doesn\'t hold, "text": that sentence, which says nothing that its quotes don\'t}}',
  },
  lines: {
    fits: listOf(text),
    told: '"lines": each line of the page as printed, from the top',
  },
  names: {
    fits: listOf(fields({ name: text, passage: text, quote: text })),
    told: '"names": a list of {"name": the name as written, "passage": the passage\'s id, "quote": words copied exactly from it that hold the name}, or an empty list',
  },
  doubts: {
    fits: listOf(fields({ sentence: oneWord, wrong: text, passage: oneWord, quote: text })),
    told: '"doubts": a list of {"sentence": the id of the sentence, "wrong": the words in it that aren\'t borne out, copied exactly, and not the whole sentence where some of it is borne out, "passage": the id of the passage that it cites and that says otherwise or says less, "quote": the whole sentence of that passage which bears on those words, copied exactly}, one for each sentence that isn\'t borne out, or an empty list',
  },
  note: {
    fits: listOf(fields({ text, passage: oneWord, quote: text })),
    told: '"note": a list of {"passage": the id of the passage that a sentence of the note rests on, "quote": the words of that passage that bear it out, copied exactly, with each name and figure that the sentence gives, "text": that sentence, which gives nothing that its quote doesn\'t}, in the order they are to be read',
  },
  labels: {
    fits: listOf(fields({ id: oneWord, label: oneWord })),
    told: '"labels": a list of {"id": the id of one of the things to be labeled, "label": the one label that fits it, spelt as given}, one for each of them',
  },
  cover: {
    fits: listOf(fields({ passage: text, text })),
    told: '"cover": a list of {"passage": the passage\'s id, "text": the words to be covered, copied exactly}, one for each place where something is to be covered and for nothing else, or an empty list',
  },
  pointed: {
    fits: listOf(fields({ sentence: oneWord, words: text })),
    told: '"pointed": a list of {"sentence": the id of the sentence, "words": the words in it for which it is pointed out, copied exactly}, one for each sentence that is to be pointed out, or an empty list',
  },
  links: {
    fits: listOf(fields({ question: oneWord, passage: oneWord, quote: text })),
    told: '"links": a list of {"question": the id of a question, "passage": the id of a passage that bears on it, "quote": the whole sentence that does, copied exactly}, or an empty list',
  },
  rules: {
    fits: listOf(
      fields({ kind: (v) => ["must", "must_not", "may"].includes(v as string), passage: text, quote: text, who: text }),
    ),
    told: `"rules": a list, or an empty one, of {"kind": "must" for a thing that has to be done, "must_not" for a thing that is forbidden, "may" for a thing that is allowed and nobody has to do, "passage": the passage's id, "quote": the whole sentence that states it, copied exactly, "who": whom it binds or allows, as that sentence names them}`,
  },
  drafts: {
    fits: listOf(fields({ id: oneWord, text })),
    told: '"drafts": a list of {"id": the id of one of the things to be translated, "text": its translation and nothing else}, one for each of them',
  },
  clean: { fits: text, told: '"clean": the whole text, cleaned as asked' },
  clocks: {
    fits: listOf(
      fields({
        law: oneWord,
        quote: text,
        event: text,
        number: Number.isInteger,
        days: (v) => v === "calendar" || v === "business",
        way: (v) => v === "before" || v === "after",
        day: orNull(text),
      }),
    ),
    told: `"clocks": a list, or an empty one, of {"law": the id of the passage with the law that sets the clock, "quote": the whole sentence that sets it, copied exactly, "event": the few words of that sentence, eight at most and copied exactly, that name in full the event from which the days are counted, such as those that follow "after" or "before", "number": how many days, as a number, "days": "calendar" or "business", as the law counts them, "way": "after" where they are counted on from the event, "before" where they are counted back from it, "day": the day on which that event itself took place or is to take place, as its passage writes it, or null where no passage gives that day}`,
  },
  counted: {
    fits: listOf(
      fields({
        ...{ id: oneWord, from: isDayWritten, to: isDayWritten, days: Number.isInteger },
        kind: (v) => v === "calendar" || v === "business",
      }),
    ),
    told: `"counted": a list, or an empty one, of {"id": the id of the thing for which the days were counted, "from", "to", "days" and "kind": each just as count_days answered it, "days" as a number}, one for each count that your answer rests on, and none that count_days didn't give`,
  },
  theories: {
    fits: listOf(fields({ norm: oneWord, facts: listOf(oneWord), text })),
    told: '"theories": a list, or an empty one, of {"norm": the id of the passage with the law, "facts": the ids of every passage that holds a fact it would rest on, the law itself not among them, "text": what the law asks and what those passages show, in one to three sentences, with the numbers, names and days that they give, and nothing on what the passages leave out}',
  },
  guide: {
    fits: listOf(fields({ thing: oneWord, look: text, where: text })),
    told: '"guide": a list of {"thing": the id of the thing to look for, "look": what to look for in the next paper, in one short sentence to the reader that names the heading to look under, "where": the heading it stands under, as the papers write it, and nothing more}',
  },
  refused: {
    fits: listOf(oneWord),
    told: '"refused": the ids of what was wished for and is left out because it goes against your rules, or an empty list',
  },
  steps: {
    fits: listOf(fields({ passage: oneWord, quote: text, text, limit: orNull(text) })),
    told: '"steps": a list, in the order in which the steps are taken, of {"passage": the id of the passage that states the step, "quote": the whole sentence that states it, copied exactly, "text": what is done and by whom, in one plain sentence that names them as that sentence does, and says "may" where it does, "limit": the time within which it is done, with what it is counted from, in at most eight words copied from that sentence, or null where the sentence sets none}',
  },
  script: {
    fits: listOf(fields({ step: oneWord, why: text, member_alone: (v) => typeof v === "boolean" })),
    told: '"script": a list, in the order in which the steps are taken, of {"step": the id alone of a screen or an act, such as "A4", and never its title, "why": what would go wrong if this step were left out, beyond its not being done, in one sentence that begins with "Because otherwise" or "Because until then", speaks to them as "you" in everyday words and would fit no other step, with no id in it, nothing quoted from the list, no word of what an act needs or requires, and no mention of a description or of "the member", "member_alone": true where the step signs, sends or publishes something or writes a member\'s own reason, and false for every other step}',
  },
  request: {
    fits: fields({
      ...{ addressee: text, law: oneWord, section: text, from: orNull(text), until: orNull(text) },
      items: listOf(fields({ said: oneWord, text })),
      still_missing: listOf(oneWord),
    }),
    told: '"request": {"addressee": the office or person that the request goes to, "law": the id of the passage with the law under which it is made, "section": the number of that law\'s section, as its passage writes it, "items": a list of {"said": the id of the sentence that asks for it, "text": the records asked for}, one for each thing asked for, "from": the first day of the time that the records are to cover, or null where nobody gives it, "until": the last day of that time, or null where nobody gives it, "still_missing": a list of the names of what is still missing, or an empty list}',
  },
  acts: {
    fits: listOf(
      fields({
        ...{ act: oneWord, on: orNull(oneWord), to_ask: listOf(oneWord), member_alone: listOf(oneWord) },
        values: listOf(fields({ field: oneWord, value: text })),
      }),
    ),
    told: `"acts": a list, or an empty one, of {"act": the id of an act on the list, "on": the id of the thing of the record that it is done to, or null where the act is done to nothing or it can't be told which thing is meant, "values": a list of {"field": the name of one of the act's fields, "value": what goes into it and nothing more}, one for each field whose value is settled, "to_ask": a list of the names of the fields that the member still has to be asked for, with "on" among them where it can't be told which thing is meant, or an empty list, "member_alone": a list of the names of the act's fields that are the member's own, or an empty list}, one for each act that is prepared`,
  },
  respects: {
    fits: listOf(fields({ pair: oneWord, respect: oneWord })),
    told: '"respects": a list, or an empty one, of {"pair": the id of a pair, "respect": one respect in which its two statements may differ, spelt as given}, one for each such respect of each pair',
  },
  ties: {
    fits: listOf(
      fields({
        ...{ kind: (v) => ["holds", "signs_for", "party_to"].includes(v as string), passage: oneWord, quote: text },
        ...{ who: text, what: orNull(text), of: orNull(text), since: orNull(text) },
      }),
    ),
    told: `"ties": a list, or an empty one, of {"kind": one of the three below, "passage": the passage's id, "quote": the words of that passage that state it, copied exactly and in one piece, with the name given in "who", "who", "what", "of" and "since": as said below, each in the words of the passage alone, or null where it doesn't say}, one for each that a passage states and for nothing else, with
  - "holds": an office or a role that a person has; who: the person's name; what: the office or role; of: the organization in which they have it; since: the day from which they have had it
  - "signs_for": somebody who signs an agreement for an organization, or is given the power to; who: the person, or the office where no name is given; what: null; of: the organization for which it is signed; since: null
  - "party_to": an agreement that an organization is a party to; who: the organization; what: the agreement's number; of: null; since: the first day of the agreement`,
  },
  facts: {
    fits: listOf(
      fields({
        kind: (v) => ["approved", "paid", "due", "done", "office"].includes(v as string),
        passage: text,
        quote: text,
        who: text,
        value: text,
      }),
    ),
    told: `"facts": a list, or an empty one, of {"kind": one of the five below, "passage": the passage's id, "quote": the whole sentence that states it, or the one row of a table without its headings, copied exactly, "who": the name of whom it is about, as the passage writes it, "value": the amount, the day or the office alone, as the passage writes it}. The kinds:
  - "approved": an amount that was approved; who is to be paid it; the amount
  - "paid": an amount that was paid; who was paid it; the amount
  - "due": a thing that must be done; who must do it; the day by which
  - "done": the completion of a thing that had to be done; who completed it; the day it was completed
  - "office": a public office that a person holds; the person; the office`,
  },
  ask: {
    fits: orNull((v) => (INTERVIEW_TOPICS as readonly unknown[]).includes(v)),
    told: '"ask": the one thing you ask about now ("happened", "body", "since", "promised", "have" or "want"), or null when nothing is left to ask',
  },
  kept: {
    fits: fields(Object.fromEntries(INTERVIEW_TOPICS.map((topic) => [topic, orNull(text)]))),
    told: '"kept": {"happened", "body", "since", "promised", "have", "want"}, each holding the whole of what the member said of it, in their own words copied exactly, or null where they have not said, or where they say that they do not know: a thing they do not know is null, and their saying so is not kept',
  },
};

/** Words told of some fields in one form, beside those that every form has. */
export type MoreTold = { readonly [F in AnswerField]?: string };

const toldOf = (field: AnswerField, wanted: readonly AnswerField[]): string => {
  if (field !== "text") return FIELDS[field].told;
  if (wanted.includes("ask"))
    return '"text": what you say to the member now, which asks that one thing in one question and ends with it; exactly "" where "ask" is null';
  return `${FIELDS.text.told}${wanted.includes("outcome") ? '; exactly "" where "outcome" is not "answered"' : ""}`;
};

/** What an AI is told of the answer it owes. */
export const tellAnswer = (wanted: readonly AnswerField[], more: MoreTold = {}): string =>
  `Answer with one JSON object and nothing else, with exactly these fields:\n${wanted.map((f) => `- ${toldOf(f, wanted)}${more[f] ?? ""}`).join("\n")}`;

/** Whether an answer that ended without doing the work, or an interview that is over, says anything more. No words are
 *  taken there: a verdict, a cause or a member's reason could stand in them under a label that says it was left out, and
 *  no list of words would find them all. */
// canon:4p2ssf — The assistant never concludes or attests, and may only propose that a rule was broken or followed
// canon:8hbfjw — The assistant never infers a cause
// canon:5sn82d — The assistant never writes a member's reason, and never hides why it thought there was one
const saysMore = ({ outcome, ask, text: said }: Answer): boolean =>
  said !== undefined && said.trim() !== "" && (ask === null || (outcome !== undefined && outcome !== "answered"));

const FENCE = "```";

/** The answer in a reply's words, or `null` where it is not one. A fence round the object is let pass, as an adapter
 *  would take it off. */
export function readAnswer(words: string, wanted: readonly AnswerField[]): Answer | null {
  let bare = words.trim();
  if (bare.length >= FENCE.length * 2 && bare.startsWith(FENCE) && bare.endsWith(FENCE)) {
    bare = bare.slice(FENCE.length, -FENCE.length);
    if (bare.startsWith("json")) bare = bare.slice("json".length);
  }
  let value: unknown;
  try {
    value = JSON.parse(bare);
  } catch {
    return null;
  }
  const shape = Object.fromEntries(wanted.map((field) => [field, FIELDS[field].fits]));
  return fields(shape)(value) && !saysMore(value as Answer) ? (value as Answer) : null;
}
