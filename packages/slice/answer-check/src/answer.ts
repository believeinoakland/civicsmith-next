// The form of an AI's answer, how it is read, and what passes of it.

import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemRef } from "@civicsmith/kernel-notice";
import type { InterviewQuestion } from "@civicsmith/slice-project-journal";
import type {
  AccusingFinder,
  AnswerSentence,
  AnswerUnreadable,
  CheckedAgainst,
  ContactGiven,
  ProposedText,
  RunResult,
  SentenceRests,
  SentenceWithheld,
  SuggestedWhy,
} from "../contract.ts";
import { publicOf } from "./addresses.ts";
import { formed, wordsOf } from "./form.ts";
import { type Failed, judge } from "./judge.ts";
import { listsFor } from "./lists/index.ts";
import { namesIt, standsAsCell } from "./names.ts";
import { quotedOutright, wholeAround } from "./quotes.ts";
import { Part, Readings } from "./readings.ts";
import { standsIn } from "./standing.ts";

// ---- the form ----

const SAYS = ["quote", "figure", "rule", "not_held", "joins"] as const satisfies readonly AnswerSentence["says"][];
const LEVELS = ["meaning", "content", "documents", "internet"] as const satisfies readonly Level[];
type Level = Extract<SentenceRests, { readonly on: "look" }>["level"];
/** Each of the interview's questions, by the type that says which there are. */
const QUESTIONS = Object.keys({
  what_happened: true,
  which_body_and_where: true,
  since_when: true,
  what_was_promised: true,
  what_you_have: true,
  what_you_want: true,
} satisfies Record<InterviewQuestion, true>) as InterviewQuestion[];

type Schema = { readonly [key: string]: JsonValue };
const TEXT: Schema = { type: "string" };
const oneOf = (values: readonly string[]): Schema => ({ type: "string", enum: values });
const listOf = (items: Schema): Schema => ({ type: "array", items });
const orNull = (schema: Schema): Schema => ({ anyOf: [schema, { type: "null" }] });
const fields = (properties: { readonly [key: string]: Schema }): Schema => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

const RESTS = listOf({
  anyOf: [
    fields({ on: oneOf(["words"]), document: TEXT, address: TEXT, quote: TEXT }),
    fields({ on: oneOf(["held"]), id: TEXT }),
    fields({ on: oneOf(["look"]), level: oneOf(LEVELS), found: { type: "boolean" } }),
  ],
});
const SENTENCES = listOf(fields({ words: TEXT, says: oneOf(SAYS), rests: RESTS }));
const SUGGESTS = listOf(TEXT);

const FORMS: { readonly [is in RunResult["is"]]: Schema } = {
  answer: fields({
    sentences: SENTENCES,
    asksBack: orNull(TEXT),
    offers: listOf(fields({ act: TEXT, on: orNull(fields({ kind: TEXT, id: TEXT })) })),
    determinations: {
      ...listOf(TEXT),
      description: "The id of each determination you read that bears on what was asked. Say nothing of what it states.",
    },
    suggests: SUGGESTS,
  }),
  draft: fields({ framings: listOf(fields({ words: TEXT, rests: RESTS })), suggests: SUGGESTS }),
  note: fields({ document: TEXT, sentences: SENTENCES, suggests: SUGGESTS }),
  interview: fields({
    next: orNull(fields({ to: oneOf(QUESTIONS), words: TEXT })),
    answers: listOf(fields({ to: oneOf(QUESTIONS), words: TEXT })),
    suggests: SUGGESTS,
  }),
  proposed: fields({ suggests: SUGGESTS }),
};

export const answerForm = (is: RunResult["is"]): JsonValue => FORMS[is];

/** Whether a value has a form, as the few words of JSON Schema used above say it. */
function fits(value: JsonValue, form: Schema): boolean {
  if (form["anyOf"] !== undefined) return (form["anyOf"] as readonly Schema[]).some((one) => fits(value, one));
  if (form["type"] === "null") return value === null;
  if (form["type"] === "boolean") return typeof value === "boolean";
  if (form["type"] === "string") {
    const among = form["enum"] as readonly string[] | undefined;
    return typeof value === "string" && (among === undefined || among.includes(value));
  }
  if (form["type"] === "array") {
    return Array.isArray(value) && value.every((item) => fits(item as JsonValue, form["items"] as Schema));
  }
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const properties = form["properties"] as { readonly [key: string]: Schema };
  const given = Object.keys(value);
  return (
    given.length === Object.keys(properties).length &&
    given.every((key) => {
      const its = Object.hasOwn(properties, key) ? properties[key] : undefined;
      return its !== undefined && fits((value as { readonly [key: string]: JsonValue })[key] as JsonValue, its);
    })
  );
}

/** What an answer is once it fits its form. */
type Given = {
  readonly answer: {
    readonly sentences: readonly AnswerSentence[];
    readonly asksBack: string | null;
    readonly offers: readonly { readonly act: string; readonly on: ItemRef | null }[];
    readonly determinations: readonly Id<string>[];
    readonly suggests: readonly string[];
  };
  readonly draft: {
    readonly framings: readonly { readonly words: string; readonly rests: readonly SentenceRests[] }[];
    readonly suggests: readonly string[];
  };
  readonly note: {
    readonly document: Id<string>;
    readonly sentences: readonly AnswerSentence[];
    readonly suggests: readonly string[];
  };
  readonly interview: {
    readonly next: { readonly to: InterviewQuestion; readonly words: string } | null;
    readonly answers: readonly { readonly to: InterviewQuestion; readonly words: string }[];
    readonly suggests: readonly string[];
  };
  readonly proposed: { readonly suggests: readonly string[] };
};

// ---- what passes ----

/** Whether a sentence speaks of what a law or a rule says: by what it is said to do, or by its words. */
export function speaksOfLaw({ words, says }: AnswerSentence): boolean {
  if (says === "rule") return true;
  const text = formed(words).text.toLowerCase();
  const lists = listsFor(wordsOf(text).map(({ word }) => word));
  return lists !== null && text.search(lists.rule) !== -1;
}

/** Whether an id is of a determination that is among what was read. */
export const isDetermination = (id: string, readings: Readings): boolean =>
  id.startsWith("DETR-") && readings.all.some((one) => one.names(id));

/** Judges one sentence of an answer or a note. In a note each is tied to a quote of the very document it stands beside. */
// canon:fen5qw — A note beside a source ties every sentence to a quote and is never shown in place of the source
export function judgeSentence(
  { words, says, rests }: AnswerSentence,
  beside: string | null,
  readings: Readings,
  accuses: AccusingFinder | null,
): { readonly sentence: AnswerSentence; readonly failed: Failed | null } {
  const judged = judge(words, says, rests, readings, accuses);
  const sentence = { words: judged.words, says, rests: judged.rests };
  const [first] = judged.failed;
  if (first !== undefined) return { sentence, failed: { words, why: first.why } };
  if (beside !== null && !rests.some((rest) => rest.on === "words" && rest.document === beside)) {
    return { sentence, failed: { words, why: "rests_on_nothing" } };
  }
  return { sentence, failed: null };
}

export function checkAnswer(
  is: RunResult["is"],
  answer: JsonValue,
  against: CheckedAgainst,
): Outcome<
  {
    readonly result: RunResult;
    readonly failed: readonly Failed[];
    readonly why: readonly (SentenceWithheld | null)[];
  },
  AnswerUnreadable
> {
  if (!fits(answer, FORMS[is])) return { ok: false, code: "answer_unreadable" };
  const readings = new Readings(against.read, against.asked, against.isCutByProgram);
  const failed: Failed[] = [];
  const why: (SentenceWithheld | null)[] = [];
  const given = <K extends RunResult["is"]>(_: K): Given[K] => answer as unknown as Given[K];

  const sentences = (all: readonly AnswerSentence[], beside: string | null): AnswerSentence[] =>
    all.flatMap((one) => {
      const judged = judgeSentence(one, beside, readings, against.accuses);
      why.push(judged.failed?.why ?? null);
      if (judged.failed === null) return [judged.sentence];
      failed.push(judged.failed);
      return [];
    });
  /** Words for a member to keep: whole, or not at all, since a text with a sentence out of it is another text. */
  const text = (words: string, rests: readonly SentenceRests[]): Omit<ReturnType<typeof judge>, "failed"> | null => {
    const judged = judge(words, "text", rests, readings, against.accuses);
    for (const one of judged.failed) failed.push(one);
    return judged.failed.length === 0 ? judged : null;
  };
  const joining = (words: string | null): string | null => {
    if (words === null) return null;
    const [first] = judge(words, "joins", [], readings, against.accuses).failed;
    if (first === undefined) return words;
    failed.push({ words, why: first.why });
    return null;
  };

  const passed = ((): DistributiveOmit<RunResult, "withheld" | "suggests"> => {
    if (is === "answer") {
      const { sentences: all, asksBack, offers, determinations } = given(is);
      const kept = sentences(all, null);
      return {
        is,
        sentences: kept,
        asksBack: joining(asksBack),
        offers: offers.flatMap(({ act, on }) => {
          const may = against.offers.find((one) => one === act);
          return may === undefined ? [] : [{ act: may, on }];
        }),
        legal: kept.some(speaksOfLaw),
        determinations: [...new Set(determinations)].filter((one) => isDetermination(one, readings)),
      };
    }
    if (is === "draft") {
      return {
        is,
        framings: given(is).framings.flatMap(({ words, rests }) => {
          const kept = text(words, rests);
          return kept === null ? [] : [{ draft: against.draft(), words: kept.words, rests: kept.rests }];
        }),
      };
    }
    if (is === "note") {
      const { document, sentences: all } = given(is);
      return { is, document, sentences: sentences(all, document) };
    }
    if (is === "interview") {
      const { next, answers } = given(is);
      return {
        is,
        next: next === null ? null : { to: next.to, words: joining(next.words) },
        answers: answers.flatMap(({ to, words }) => {
          const kept = text(words, []);
          return kept === null ? [] : [{ to, words: kept.words, draft: against.draft() }];
        }),
      };
    }
    // What was proposed, and what of it was held back, is counted by whoever proposes.
    return { is, heldBack: 0 };
  })();

  const suggests = new Map<string, SuggestedWhy>();
  for (const spelled of given(is).suggests) {
    const address = publicOf(spelled.trim());
    const why = address === null ? null : against.suggests(address);
    if (address !== null && why !== null) suggests.set(address, why);
  }
  return {
    ok: true,
    value: {
      result: {
        ...passed,
        withheld: failed.map(({ why }) => why),
        suggests: [...suggests].map(([address, why]) => ({ address, why })),
      },
      failed,
      why,
    },
  };
}
type DistributiveOmit<T, K extends string> = T extends unknown ? Omit<T, K> : never;

export function checkJoiningWords(
  words: string,
  against: Pick<CheckedAgainst, "read" | "asked" | "accuses">,
): SentenceWithheld | null {
  const readings = new Readings(against.read, against.asked);
  return judge(words, "joins", [], readings, against.accuses).failed[0]?.why ?? null;
}

/** The texts that answers gave which have these words, each as a stretch of its own. */
const answeredWith = (words: string, readings: Readings): Part[] =>
  readings.all
    .flatMap(({ texts }) => texts)
    .filter((text) => standsIn(formed(words).text.trim(), formed(text)) !== null)
    .map((text) => new Part("", "", text));

/** Why a text may not be, by what its field says it is given as. */
function whyNot(
  one: ProposedText,
  text: string,
  cells: ReadonlySet<string>,
  readings: Readings,
  accuses: AccusingFinder,
): readonly SentenceWithheld[] {
  const sought = formed(text).text.trim();
  const own = () => judge(text, "proposed", [], readings, accuses).failed.map((failed) => failed.why);
  if (typeof one === "string") return own();
  if ("name" in one) {
    const named = namesIt(sought, readings);
    if (named === "whole") return accuses(sought)?.length ? ["verdict_given"] : [];
    return named === null ? own() : [named === "accuses" ? "verdict_given" : "rests_on_nothing"];
  }
  const parts = readings.all.flatMap((read) => read.parts);
  if ("cell" in one && !/[\p{L}\p{N}]/u.test(sought)) return [];
  const found =
    "cell" in one
      ? parts.map(({ words }) => standsAsCell(sought, words, cells))
      : ("repeats" in one ? answeredWith(text, readings) : parts).map((part) => quotedOutright(text, part));
  if (found.includes(true)) return [];
  return [found.includes(false) ? "rests_on_nothing" : "quote_not_read"];
}

export function checkProposed(
  words: readonly ProposedText[],
  against: Pick<CheckedAgainst, "read" | "contacts" | "accuses">,
): readonly (SentenceWithheld | ContactGiven)[] {
  const readings = new Readings(against.read, []);
  const why = new Set<SentenceWithheld | ContactGiven>();
  const cells = new Set(
    words.flatMap((one) => (typeof one !== "string" && "cell" in one ? [formed(one.cell).text.trim()] : [])),
  );
  cells.delete("");
  for (const one of words) {
    const text = typeof one === "string" ? one : (Object.values(one)[0] as string);
    for (const code of whyNot(one, text, cells, readings, against.accuses)) why.add(code);
    // The finder is asked of both forms, so that no unseen character parts a number that a reader would see whole.
    if ([text, formed(text).text].some((form) => against.contacts.in(form).length > 0)) why.add("contact_given");
  }
  return [...why];
}

export function sentenceAround(words: string, against: Pick<CheckedAgainst, "read">): string | null {
  const parts = new Readings(against.read, []).all.flatMap((read) => read.parts);
  const stands = parts.map((part) => quotedOutright(words, part));
  const less = stands.includes(true) ? undefined : parts[stands.indexOf(false)];
  return less === undefined ? null : wholeAround(words, less);
}
