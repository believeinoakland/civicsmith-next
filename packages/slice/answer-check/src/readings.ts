// What a run read, as the check asks of it. Each reading is worked out once for a check, and only as far as asked.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { ReadInRun, SentenceRests } from "../contract.ts";
import { keysInWords, keysOf } from "./figures.ts";
import { type Formed, formed, standsIn, wordSet } from "./form.ts";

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
  /** The texts in which a source, or a finding that is concluded, may state a cause. */
  readonly sourced: readonly string[];
  readonly drawn: boolean;
  readonly looks: readonly { readonly level: string; readonly found: boolean }[];
  /** All of each reading that a rest was found in. */
  readonly about: readonly Reading[];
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

/** Whether a value anywhere has a field, or an item of a list, for which this holds. */
function holds(value: JsonValue, is: (field: string, value: JsonValue) => boolean): boolean {
  const waiting: { readonly field: string; readonly value: JsonValue }[] = [{ field: "", value }];
  for (let at = waiting.pop(); at !== undefined; at = waiting.pop()) {
    if (is(at.field, at.value)) return true;
    if (at.value !== null && typeof at.value === "object") {
      for (const [field, item] of Object.entries(at.value)) waiting.push({ field, value: item as JsonValue });
    }
  }
  return false;
}

/** A finding is concluded where the record says so of it: by its state, or by a conclusion that stands. */
const concluded = (thing: JsonValue): boolean =>
  holds(thing, (field, value) => value === "concluded" || (field === "conclusion" && value !== null));

/** A draw is recorded with its method (`draw` of `found/calc`). */
const drawn = (thing: JsonValue): boolean =>
  holds(thing, (_, value) => typeof value === "string" && /^bio-draw\/\d+$/u.test(value));

const lower = (text: Formed): string => text.text.toLowerCase();

export function groundOf(texts: readonly Formed[], values: readonly JsonValue[]): Ground {
  const keys = new Set<string>();
  for (const text of texts) for (const key of keysInWords(text.source)) keys.add(key);
  for (const value of values) for (const key of keysOf(value)) keys.add(key);
  const all = [...texts, ...values.flatMap(textsOf).map(formed)];
  return { texts: all.map(lower), words: wordSet(all.map((text) => text.text)), keys };
}

export const joined = (grounds: readonly Ground[]): Ground => ({
  texts: grounds.flatMap((ground) => ground.texts),
  words: new Set(grounds.flatMap((ground) => [...ground.words])),
  keys: new Set(grounds.flatMap((ground) => [...ground.keys])),
});

/** One reading. */
export class Reading {
  readonly read: ReadInRun;
  #parts: { readonly document: string; readonly address: string; readonly words: Formed }[] | null = null;
  #ground: Ground | null = null;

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
  #ground: Ground | null = null;

  constructor(read: readonly ReadInRun[], asked: readonly string[]) {
    this.all = read.map((one) => new Reading(one));
    this.asked = groundOf(asked.map(formed), []);
  }

  get ground(): Ground {
    this.#ground ??= joined(this.all.map((one) => one.ground));
    return this.#ground;
  }

  /** The words of a document as it has them where they are said to stand, or `null` where they don't. */
  quoted(document: string, address: string, quote: string): { readonly words: string; readonly of: Reading } | null {
    const sought = formed(quote).text.trim();
    for (const of of this.all) {
      for (const part of of.parts) {
        if (part.document !== document || part.address !== address) continue;
        const words = standsIn(sought, part.words);
        if (words !== null) return { words, of };
      }
    }
    return null;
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
    const things: JsonValue[] = [];
    const texts: Formed[] = [];
    const looks: { readonly level: string; readonly found: boolean }[] = [];
    const about = new Set<Reading>();
    for (const rest of rests) {
      if (rest.on === "words") {
        const found = this.quoted(rest.document, rest.address, rest.quote);
        if (found === null) return { ok: false, missing: rest };
        kept.push({ ...rest, quote: found.words });
        quotes.push(formed(found.words));
        about.add(found.of);
      } else if (rest.on === "held") {
        const id: string = rest.id;
        const of = this.all.filter((one) => one.names(id));
        if (of.length === 0) return { ok: false, missing: rest };
        kept.push(rest);
        for (const one of of) {
          about.add(one);
          const its = thingsOf(one.read.answered, id);
          things.push(...(its.length > 0 ? its : [one.read.answered]));
          if (one.read.own?.document === id) texts.push(...one.parts.map((part) => part.words));
        }
      } else {
        const made = this.all.some(
          ({ read: { looked } }) => looked?.level === rest.level && looked.found === rest.found,
        );
        if (!made) return { ok: false, missing: rest };
        kept.push(rest);
        looks.push(rest);
      }
    }
    const held = [...texts, ...things.flatMap(textsOf).map(formed)];
    return {
      ok: true,
      rests: kept,
      rested: {
        ground: groundOf([...quotes, ...texts], things),
        quotes,
        held,
        sourced: [...quotes, ...texts, ...things.filter(concluded).flatMap(textsOf).map(formed)].map(lower),
        drawn: things.some(drawn),
        looks,
        about: [...about],
      },
    };
  }
}
