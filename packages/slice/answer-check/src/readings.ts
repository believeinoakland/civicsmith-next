// What a run read, as the check asks of it. Each reading is worked out once for a check, and only as far as asked.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { ReadInRun, SentenceRests } from "../contract.ts";
import { keysInWords, keysOf } from "./figures.ts";
import { asWritten, type Formed, formed, placeIn, sentencesOf, wordSet } from "./form.ts";
import { type Source, Sources } from "./sources.ts";

/** What words may be borne out by: texts, each in the one form and in small letters, and the words and the figures of
 *  them and of what the record gave. */
export type Ground = {
  readonly texts: readonly string[];
  readonly words: ReadonlySet<string>;
  readonly keys: ReadonlySet<string>;
};

export const NO_GROUND: Ground = { texts: [], words: new Set(), keys: new Set() };

/** What one sentence rests on, once every rest of it is found among what was read. */
export type Rested = {
  readonly ground: Ground;
  /** The words quoted, as their documents have them. */
  readonly quotes: readonly Formed[];
  /** Texts of what it rests on that a quote may be taken from beside those: the record's own. */
  readonly held: readonly Formed[];
  /** The sentences that it rests on: each as its document has it, and of a quote what it takes of them. */
  readonly sources: readonly Sources[];
  /** What dates and the numbers of things may be borne out by: those sentences whole, and the places they stand at. */
  readonly context: Ground;
  readonly drawn: boolean;
  readonly looks: readonly { readonly level: string; readonly found: boolean }[];
};

/** Every text in a value, and every number as text. It goes by a list and not by calls, so that no depth stops it. */
function textsOf(value: JsonValue): string[] {
  const found: string[] = [];
  const waiting: JsonValue[] = [value];
  for (let at = waiting.pop(); at !== undefined; at = waiting.pop()) {
    if (typeof at === "string") found.push(at);
    else if (typeof at === "number") found.push(String(at));
    else if (at !== null && typeof at === "object") {
      for (const item of Array.isArray(at) ? at : Object.values(at)) waiting.push(item as JsonValue);
    }
  }
  return found;
}

/** The objects of a value that are the thing of an id: those whose own `id` it is, or, where there are none, those
 *  that name it in a field. */
function thingsOf(value: JsonValue, id: string): JsonValue[] {
  const its: JsonValue[] = [];
  const naming: JsonValue[] = [];
  const waiting: JsonValue[] = [value];
  for (let at = waiting.pop(); at !== undefined; at = waiting.pop()) {
    if (at === null || typeof at !== "object") continue;
    if (Array.isArray(at)) {
      for (const item of at) waiting.push(item as JsonValue);
      continue;
    }
    const of = at as { readonly [key: string]: JsonValue };
    if (of["id"] === id) its.push(of);
    else if (Object.values(of).includes(id)) naming.push(of);
    for (const item of Object.values(of)) waiting.push(item);
  }
  return its.length > 0 ? its : naming;
}

/** Whether a value anywhere has a text for which this holds. */
const holds = (value: JsonValue, is: (text: string) => boolean): boolean => textsOf(value).some(is);

/** The states of a thing by which what it says is settled by nobody. */
const UNSETTLED =
  /^(?:open|surfaced|deferred|dismissed|divided|proposed|suggested|set_aside|draft|reopened|withdrawn)$/u;
/** The fields in which a thing holds what it asks or supposes, and what it says no longer or not yet. */
const SUPPOSING =
  /^(?:hypothes[ie]s|question|questions|asks?|versions?|accounts?|suggest(?:ed|ions?)|history|earlier|proposals?|supposed)$/u;

/** One text of a thing the record holds, and how the thing says it: that it only supposes or asks it, and that it is
 *  what the thing itself concludes. */
type HeldText = { readonly text: string; readonly supposed: boolean; readonly concluded: boolean };

/** Every text of a thing, and the names of its fields. A conclusion is the thing's own alone: a finding concluded
 *  somewhere inside another says nothing for that one, and nothing else in a concluded one was concluded with it. */
function saidBy(thing: JsonValue): { readonly texts: HeldText[]; readonly fields: Set<string> } {
  const texts: HeldText[] = [];
  const fields = new Set<string>();
  const waiting: { readonly value: JsonValue; readonly supposed: boolean; readonly concluded: boolean }[] = [];
  const own = thing !== null && typeof thing === "object" && !Array.isArray(thing) ? thing : null;
  const state = (own as { readonly state?: JsonValue } | null)?.state;
  const concludes = own !== null && (state === undefined || state === "concluded");
  waiting.push({ value: thing, supposed: false, concluded: false });
  for (let next = waiting.pop(); next !== undefined; next = waiting.pop()) {
    const { value, supposed, concluded } = next;
    if (typeof value === "string" || typeof value === "number")
      texts.push({ text: String(value), supposed, concluded });
    else if (Array.isArray(value)) for (const item of value) waiting.push({ value: item, supposed, concluded });
    else if (value !== null && typeof value === "object") {
      const its = value as { readonly [key: string]: JsonValue };
      const unsettled = supposed || (typeof its["state"] === "string" && UNSETTLED.test(its["state"]));
      for (const [field, item] of Object.entries(its)) {
        fields.add(field);
        const conclusion = value === own && concludes && field === "conclusion";
        // Of a conclusion its claim is what was concluded, and the rest is how it was made.
        const claim = concluded && (field === "claim" || !("claim" in its));
        const under = conclusion || (claim && !SUPPOSING.test(field));
        waiting.push({ value: item, supposed: !under && (unsettled || SUPPOSING.test(field)), concluded: under });
      }
    }
  }
  return { texts, fields };
}

/** A draw is recorded with its method (`draw` of `found/calc`). */
const drawn = (thing: JsonValue): boolean => holds(thing, (text) => /^bio-draw\/\d+$/u.test(text));

const lower = (text: Formed): string => text.text.toLowerCase();

const SENTENCES = new WeakMap<Formed, readonly { readonly from: number; readonly to: number }[]>();
/** The sentences of a text that was read, found once. */
function sentencesIn(of: Formed): readonly { readonly from: number; readonly to: number }[] {
  const found = SENTENCES.get(of) ?? sentencesOf(of, of.text, true);
  SENTENCES.set(of, found);
  return found;
}
const eachSentence = (of: Formed, how: Omit<Source, "text" | "inside">): Source[] =>
  sentencesIn(of).map(({ from, to }) => ({ ...how, text: of.text.slice(from, to), inside: null }));

export function groundOf(texts: readonly Formed[], values: readonly JsonValue[]): Ground {
  const keys = new Set<string>();
  for (const text of texts) for (const key of keysInWords(text.source)) keys.add(key);
  for (const value of values) for (const key of keysOf(value)) keys.add(key);
  const all = [...texts, ...values.flatMap(textsOf).map(formed)];
  return { texts: all.map(lower), words: wordSet(all.map((text) => text.text)), keys };
}

export function joined(grounds: readonly Ground[]): Ground {
  if (grounds.length <= 1) return grounds[0] ?? NO_GROUND;
  const words = new Set<string>();
  const keys = new Set<string>();
  for (const ground of grounds) {
    for (const word of ground.words) words.add(word);
    for (const key of ground.keys) keys.add(key);
  }
  return { texts: grounds.flatMap((ground) => ground.texts), words, keys };
}

/** What a document says is said by a source; what a member said is theirs. */
const DOCUMENT = { by: "document", supposed: false, states: true } as const;
const MEMBER = { by: "member", supposed: false, states: false } as const;

/** Each sentence that a thing of the record gives, the labels in it, and the names of its fields. */
function sourcesOf(thing: JsonValue): { readonly sources: readonly Source[]; readonly names: string } {
  const { texts, fields } = saidBy(thing);
  const sources: Source[] = [];
  for (const { text, supposed, concluded } of texts) {
    const of = formed(text);
    for (const one of eachSentence(of, { by: "record", supposed, states: concluded })) sources.push(one);
    if (!supposed && text.length <= LABEL_LENGTH) {
      sources.push({ by: "label", supposed: false, states: false, text: of.text, inside: null });
    }
  }
  const names = [...fields].map((field) => field.replace(/([a-z0-9])([A-Z])/gu, "$1 $2").replace(/_/gu, " "));
  return { sources, names: names.join(" ") };
}
/** How long a text of the record may be and still name something and not tell of it. */
const LABEL_LENGTH = 60;

type HeldThing = {
  readonly ground: Ground;
  readonly held: readonly Formed[];
  readonly sources: Sources;
  readonly drawn: boolean;
};

/** One reading. */
export class Reading {
  readonly read: ReadInRun;
  #parts: { readonly document: string; readonly address: string; readonly words: Formed }[] | null = null;
  #ground: Ground | null = null;
  #sources: Sources | null = null;

  constructor(read: ReadInRun) {
    this.read = read;
  }

  get parts(): readonly { readonly document: string; readonly address: string; readonly words: Formed }[] {
    const own = this.read.own;
    this.#parts ??=
      own === null
        ? []
        : own.parts.map(({ address, words }) => ({ document: own.document, address, words: formed(words) }));
    return this.#parts;
  }

  /** Each sentence of what was read. */
  get sources(): Sources {
    if (this.#sources === null) {
      const { sources, names } = sourcesOf(this.read.answered);
      this.#sources = new Sources(
        [...this.parts.flatMap((part) => eachSentence(part.words, DOCUMENT)), ...sources],
        names,
      );
    }
    return this.#sources;
  }

  get ground(): Ground {
    this.#ground ??= groundOf(
      this.parts.map((part) => part.words),
      [this.read.answered],
    );
    return this.#ground;
  }

  /** Every text that the record answered, as it was given. */
  get texts(): readonly string[] {
    return textsOf(this.read.answered);
  }

  /** Whether an id is of something here: a document its words are of, or a thing the record answered. */
  names(id: string): boolean {
    return this.read.documents.some((document) => document === id) || thingsOf(this.read.answered, id).length > 0;
  }
}

/** All that a run read, and what was asked of it. */
export class Readings {
  readonly all: readonly Reading[];
  readonly asked: Ground;
  /** Each sentence that the member said. */
  readonly said: Sources;
  readonly #held = new Map<string, HeldThing | null>();
  #ground: Ground | null = null;

  constructor(read: readonly ReadInRun[], asked: readonly string[]) {
    this.all = read.map((one) => new Reading(one));
    const said = asked.map(formed);
    this.asked = groundOf(said, []);
    this.said = new Sources(said.flatMap((of) => eachSentence(of, MEMBER)));
  }

  get ground(): Ground {
    this.#ground ??= joined(this.all.map((one) => one.ground));
    return this.#ground;
  }

  /** The sentences that a quote is taken from, where it stands in its document, or `null` where it doesn't. */
  quoted(document: string, address: string, quote: string): { readonly words: string; readonly of: Source[] } | null {
    const sought = formed(quote).text.trim();
    for (const { parts } of this.all) {
      for (const part of parts) {
        if (part.document !== document || part.address !== address) continue;
        const at = placeIn(sought, part.words);
        if (at === null) continue;
        const end = at + sought.length;
        const of = sentencesIn(part.words)
          .filter(({ from, to }) => from < end && to > at)
          .map(({ from, to }) => ({
            ...DOCUMENT,
            text: part.words.text.slice(from, to),
            inside: { from: Math.max(0, at - from), to: Math.min(to, end) - from },
          }));
        return { words: asWritten(part.words, at, end), of };
      }
    }
    return null;
  }

  /** What a thing of an id gives, worked out once: a document's own words, or what the record answered of it; `null`
   *  where nothing of it was read. */
  held(id: string): HeldThing | null {
    const known = this.#held.get(id);
    if (known !== undefined) return known;
    const of = this.all.filter((one) => one.names(id));
    const texts: Formed[] = [];
    const things: JsonValue[] = [];
    for (const one of of) {
      const found = thingsOf(one.read.answered, id);
      for (const thing of found.length > 0 ? found : [one.read.answered]) things.push(thing);
      if (one.read.own?.document === id) for (const part of one.parts) texts.push(part.words);
    }
    const its = things.map(sourcesOf);
    const sources = [...its.flatMap((one) => one.sources), ...texts.flatMap((text) => eachSentence(text, DOCUMENT))];
    const thing =
      of.length === 0
        ? null
        : {
            ground: groundOf(texts, things),
            held: [...texts, ...things.flatMap(textsOf).map(formed)],
            sources: new Sources(sources, its.map((one) => one.names).join(" ")),
            drawn: things.some(drawn),
          };
    this.#held.set(id, thing);
    return thing;
  }

  /** Takes what a sentence is said to rest on, and returns it as it was read, each quote as its document has it; or the
   *  first rest that nothing read bears out. */
  rested(
    rests: readonly SentenceRests[],
  ):
    | { readonly ok: true; readonly rests: readonly SentenceRests[]; readonly rested: Rested }
    | { readonly ok: false; readonly missing: SentenceRests } {
    const kept: SentenceRests[] = [];
    const quotes: Formed[] = [];
    const around: Source[] = [];
    const places: Formed[] = [];
    const things: HeldThing[] = [];
    const looks: { readonly level: string; readonly found: boolean }[] = [];
    for (const rest of rests) {
      if (rest.on === "words") {
        const found = this.quoted(rest.document, rest.address, rest.quote);
        if (found === null) return { ok: false, missing: rest };
        kept.push({ ...rest, quote: found.words });
        quotes.push(formed(found.words));
        for (const source of found.of) around.push(source);
        places.push(formed(rest.address));
      } else if (rest.on === "held") {
        const thing = this.held(rest.id);
        if (thing === null) return { ok: false, missing: rest };
        kept.push(rest);
        things.push(thing);
      } else {
        const made = this.all.some(
          ({ read: { looked } }) => looked?.level === rest.level && looked.found === rest.found,
        );
        if (!made) return { ok: false, missing: rest };
        kept.push(rest);
        looks.push(rest);
      }
    }
    const grounds = things.map((thing) => thing.ground);
    return {
      ok: true,
      rests: kept,
      rested: {
        ground: joined([...(quotes.length > 0 ? [groundOf(quotes, [])] : []), ...grounds]),
        context: joined([
          ...(quotes.length > 0 ? [groundOf([...places, ...around.map(({ text }) => formed(text))], [])] : []),
          ...grounds,
        ]),
        quotes,
        held: things.length === 1 ? (things[0]?.held ?? []) : things.flatMap((thing) => thing.held),
        sources: [...(around.length > 0 ? [new Sources(around)] : []), ...things.map((thing) => thing.sources)],
        drawn: things.some((thing) => thing.drawn),
        looks,
      },
    };
  }
}
