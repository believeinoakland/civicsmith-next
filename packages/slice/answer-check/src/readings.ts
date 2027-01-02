// What a run read, as the check asks of it. Each reading is worked out once for a check, and only as far as asked.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { ReadInRun, SentenceRests } from "../contract.ts";
import { type Cell, cellsOf, startsAnew } from "./cells.ts";
import { keysInWords, keysOf } from "./figures.ts";
import {
  asWritten,
  type Formed,
  formed,
  plainly,
  type Stretch,
  sentencesOf,
  textOf,
  wholeOf,
  wordSet,
} from "./form.ts";
import { LISTS } from "./lists/index.ts";
import { type Beside, type Source, Sources } from "./sources.ts";
import { placeIn, placeOfLines } from "./standing.ts";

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
  /** Whether a quote is a line that the program cut, and reads on into the next one as one figure. */
  readonly isParted: boolean;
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

/** The fields in which a thing says how it stands. */
const STANDING = /^(?:state|status|standing)$/u;
/** By these nothing of a thing is so, or not so yet, and by those beside them nobody settled what it says. */
const VOID =
  /^(?:dismissed|proposed|suggested|draft|withdrawn|retracted|superseded|replaced|corrected|obsolete|rejected|refused|refuted|disproved|removed|void|voided|canceled|cancelled|expunged)$/u;
const UNSETTLED =
  /^(?:open|surfaced|deferred|divided|set_aside|reopened|disputed|contested|alleged|unverified|unconfirmed|pending|undecided|inconclusive)$/u;
/** What somebody claims is settled by nothing else, so that a state that isn't known here settles nothing. */
const CLAIMING = /^(?:claim|allegation|finding|hypothesis)$/u;
const SETTLED = /^(?:concluded|settled|accepted|adopted|confirmed|verified|established|final|current|proven)$/u;
/** States by which a thing is as it says. Any other may take it back, so its fields are told only with it. */
const AS_IT_SAYS =
  /^(?:active|answered|approved|awarded|certified|closed|complete|completed|done|ended|filed|finished|granted|held|in_force|issued|kept|known|live|met|paid|present|published|read|ready|received|recorded|registered|resolved|sent|signed|stands|standing|valid)$/u;
/** Fields in which something is noted beside what a thing says. */
const NOTING = /^(?:notes?|comments?|remarks?|caveats?|warnings?)$/u;
type Fields = { readonly [key: string]: JsonValue };
const standsAs = (its: Fields, like: (how: string) => boolean): boolean =>
  Object.entries(its).some(([field, how]) => STANDING.test(field) && typeof how === "string" && like(how));
/** Fields by whose name what a thing says was taken back, where they hold anything: `reversed`, `wasVoided`. */
const UNDONE =
  /(?:^|_)(?:reversed|voided|undone|cancell?ed|rescinded|revoked|repealed|withdrawn|retracted|refunded|waived|annulled|overturned|vacated|nullified|superseded|invalidated)(?:_|$)/u;
const isUndoing = (field: string, how: JsonValue): boolean =>
  how !== null &&
  how !== false &&
  how !== "" &&
  !(Array.isArray(how) && how.length === 0) &&
  UNDONE.test(field.replace(/([a-z0-9])([A-Z])/gu, "$1_$2").toLowerCase());
/** Whether a field says that its thing was taken back: by its own name, or one level down in how the thing stands, as an edition
 *  of a published case does: `standing: {withdrawn: true}`. */
const takesBack = (field: string, how: JsonValue): boolean =>
  isUndoing(field, how) ||
  (field === "standing" &&
    how !== null &&
    typeof how === "object" &&
    Object.entries(how as Fields).some(([within, one]) => isUndoing(within, one)));
const isUndone = (its: Fields): boolean => Object.entries(its).some(([field, how]) => takesBack(field, how));
const isVoid = (its: Fields): boolean => standsAs(its, (how) => VOID.test(how)) || isUndone(its);
const isUnsettled = (its: Fields): boolean =>
  isVoid(its) ||
  standsAs(its, (how) => UNSETTLED.test(how)) ||
  (Object.keys(its).some((field) => CLAIMING.test(field)) && standsAs(its, (how) => !SETTLED.test(how)));
/** The fields in which a thing holds what it asks or supposes, such as the words by which a question knows its answer
 *  (`form` of `slice/norm-answers`), and what it says no longer, not yet or not at all. */
const SUPPOSING =
  /^(?:hypothes[ie]s|question|questions|asks?|form|versions?|accounts?|suggest(?:ed|ions?)|history|earlier|former|previous|prior|proposals?|proposed|supposed|draft|drafts|reject(?:ed|ions?)|refus(?:ed|als?)|dismissed|discarded|ruled_out|alternatives?|considered|retracted|withdrawn|superseded|replaced|corrected|removed|disputed|contested|denied|objections?|allegations?|claims?_against)$/u;

/** What a thing says beside one of its fields and is not known to leave it as it is: how the thing stands, and what is
 *  noted of it. */
const besides = (of: string, its: Fields): Beside[] =>
  Object.entries(its).flatMap(([field, how]) => {
    if (field === of) return [];
    if (STANDING.test(field) && typeof how === "string")
      return how === "" || SETTLED.test(how) || AS_IT_SAYS.test(how)
        ? []
        : [{ words: how.replace(/_/gu, " "), follows: false }];
    if (!NOTING.test(field)) return [];
    return textsOf(how)
      .filter((note) => /\p{L}/u.test(note) && !LISTS.some(({ around }) => around.leavesWhole(note)))
      .map((words) => ({ words, follows: false }));
  });

/** One text of a thing the record holds, and how the thing says it: that it only supposes or asks it, and that it is
 *  what the thing itself concludes. */
type HeldText = {
  readonly text: string;
  readonly supposed: boolean;
  readonly concluded: boolean;
  readonly unless: readonly Beside[];
};

/** Every text of a thing. A conclusion is the thing's own alone: a finding concluded
 *  somewhere inside another says nothing for that one, and nothing else in a concluded one was concluded with it. */
function saidBy(thing: JsonValue): readonly HeldText[] {
  const texts: HeldText[] = [];
  const waiting: (Omit<HeldText, "text"> & { readonly value: JsonValue })[] = [];
  const own = thing !== null && typeof thing === "object" && !Array.isArray(thing) ? thing : null;
  const state = (own as { readonly state?: JsonValue } | null)?.state;
  const concludes = own !== null && (state === undefined || state === "concluded") && !isUnsettled(own as Fields);
  waiting.push({ value: thing, supposed: false, concluded: false, unless: [] });
  for (let next = waiting.pop(); next !== undefined; next = waiting.pop()) {
    const { value, supposed, concluded, unless } = next;
    if (typeof value === "string" || typeof value === "number")
      texts.push({ text: String(value), supposed, concluded, unless });
    else if (Array.isArray(value)) for (const item of value) waiting.push({ value: item, supposed, concluded, unless });
    else if (value !== null && typeof value === "object") {
      const its = value as { readonly [key: string]: JsonValue };
      const unsettled = supposed || isUnsettled(its);
      for (const [field, item] of Object.entries(its)) {
        const conclusion = value === own && concludes && field === "conclusion";
        // Of a conclusion its claim is what was concluded, and the rest is how it was made.
        const claim = concluded && (field === "claim" || !("claim" in its));
        const under = conclusion || (claim && !SUPPOSING.test(field));
        const isAside = unsettled || SUPPOSING.test(field) || (concluded && !claim);
        waiting.push({
          value: item,
          supposed: !under && isAside,
          concluded: under,
          unless: [...(startsAnew(its) ? [] : unless), ...besides(field, its)],
        });
      }
    }
  }
  return texts;
}

/** A draw is recorded with its method (`draw` of `found/calc`). */
const drawn = (thing: JsonValue): boolean => holds(thing, (text) => /^bio-draw\/\d+$/u.test(text));

type Sentence = Omit<Stretch, "of"> & { readonly isQuoted: boolean; readonly unless: readonly Beside[] };
/** The sentences of a text that was read. One that begins within quotation marks opened before it is somebody else's,
 *  whom that one names, so the text doesn't say it; and one that the next speaks of, or that stands under a heading such
 *  as "Rumors", is told only with that. */
function sentencesIn(of: Formed): readonly Sentence[] {
  const { text, source, from: at } = of;
  const quoted: Omit<Stretch, "of">[] = [];
  for (const m of text.matchAll(/(?<![\p{L}\p{N}.,!?])"([^"]*)"/gu)) {
    const stretch = { from: m.index, to: m.index + m[0].length };
    // A mark that its own paragraph doesn't close is taken for none.
    const written = source.slice(at[stretch.from], at[stretch.to - 1]).replace(/\r\n?/gu, "\n");
    if (!/\n[^\S\n]*\n/u.test(written)) quoted.push(stretch);
  }
  let next = 0;
  const all = sentencesOf(of, text, true);
  let over: Beside | null = null;
  return all.map(({ from, to }, n) => {
    while ((quoted[next]?.to ?? Number.POSITIVE_INFINITY) <= from) next += 1;
    const words = text.slice(from, to).trim();
    const after = all[n + 1];
    const follows = after === undefined ? "" : text.slice(after.from, after.to);
    const isHeading = after !== undefined && words.length <= HEADING_LENGTH && !/[.?!;,]["')\]]*$/u.test(words);
    if (isHeading && /\p{L}/u.test(words))
      over = LISTS.some(({ around }) => around.empties(words)) ? { words, follows: false } : null;
    const isSpokenOf = !isHeading && LISTS.some(({ around }) => around.speaksOfLast(follows));
    const unless = [
      ...(over === null || isHeading ? [] : [over]),
      ...(isSpokenOf ? [{ words: follows, follows: true }] : []),
    ];
    return { from, to, isQuoted: (quoted[next]?.from ?? from) < from, unless };
  });
}
/** How long a line may be and still be the heading of what is below it. */
const HEADING_LENGTH = 80;
/** Who says a sentence, and how. */
type Telling = Omit<Source, "text" | "at" | "inside">;
/** A sentence as one that may be told: what the member said is theirs, whatever stands about it. */
function toldAs(how: Telling, { isQuoted, unless }: Sentence): Telling {
  const waits = how.supposed || isQuoted || how.by === "member" ? [] : [...how.unless, ...unless];
  return { ...how, supposed: how.supposed || isQuoted || waits.length > 0, unless: waits };
}
const eachSentence = (of: Formed, how: Telling, sentences: readonly Sentence[] = sentencesIn(of)): Source[] =>
  sentences.map((one) => {
    const at = { of, from: one.from, to: one.to };
    return { ...toldAs(how, one), text: textOf(at), at, inside: null };
  });

export function groundOf(texts: readonly Stretch[], values: readonly JsonValue[]): Ground {
  const keys = new Set<string>();
  for (const text of texts) for (const key of keysInWords(text)) keys.add(key);
  for (const value of values) for (const key of keysOf(value)) keys.add(key);
  const all = [...texts.map(textOf), ...values.flatMap(textsOf).map((text) => formed(text).text)];
  return { texts: all.map((text) => text.toLowerCase()), words: wordSet(all), keys };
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
const DOCUMENT = { by: "document", supposed: false, states: true, unless: [] } as const;
/** What the team says itself in a case that it published, named by the edition: no source of a cause, which it states from others. */
// canon:8hbfjw — The assistant never infers a cause
const PUBLISHED = { ...DOCUMENT, states: false } as const;
const toldBy = (document: string): typeof DOCUMENT | typeof PUBLISHED =>
  document.startsWith("CASE-") ? PUBLISHED : DOCUMENT;
const MEMBER = { by: "member", supposed: false, states: false, unless: [] } as const;

/** Each sentence that a thing of the record gives, and its fields. */
function sourcesOf(thing: JsonValue): { readonly sources: readonly Source[]; readonly cells: readonly Cell[] } {
  const sources: Source[] = [];
  for (const { text, supposed, concluded, unless } of saidBy(thing)) {
    const of = formed(text);
    for (const one of eachSentence(of, { by: "record", supposed, states: concluded, unless })) sources.push(one);
  }
  // That it was taken back is told by the very field that says so.
  const cells = cellsOf(
    thing,
    (field, its) => (isVoid(its) && !takesBack(field, its[field] ?? null)) || SUPPOSING.test(field),
    besides,
  );
  return { sources, cells };
}

type HeldThing = {
  readonly ground: Ground;
  readonly held: readonly Formed[];
  readonly sources: Sources;
  readonly drawn: boolean;
};

/** A stretch of a document's own words, its sentences found once. */
export class Part {
  readonly document: string;
  readonly address: string;
  readonly words: Formed;
  #sentences: readonly Sentence[] | null = null;

  constructor(document: string, address: string, words: string) {
    this.document = document;
    this.address = address;
    this.words = formed(words);
  }

  get sentences(): readonly Sentence[] {
    this.#sentences ??= sentencesIn(this.words);
    return this.#sentences;
  }

  get sources(): Source[] {
    return eachSentence(this.words, toldBy(this.document), this.sentences);
  }
}

/** One reading. */
export class Reading {
  readonly read: ReadInRun;
  #parts: readonly Part[] | null = null;
  #ground: Ground | null = null;
  #wording: readonly Formed[] | null = null;
  #sources: Sources | null = null;

  constructor(read: ReadInRun) {
    this.read = read;
  }

  get parts(): readonly Part[] {
    const own = this.read.own;
    this.#parts ??= own === null ? [] : own.parts.map(({ address, words }) => new Part(own.document, address, words));
    return this.#parts;
  }

  /** Each sentence of what was read. */
  get sources(): Sources {
    if (this.#sources === null) {
      const { sources, cells } = sourcesOf(this.read.answered);
      this.#sources = new Sources([...this.parts.flatMap((part) => part.sources), ...sources], cells);
    }
    return this.#sources;
  }

  get ground(): Ground {
    this.#ground ??= groundOf(
      this.parts.map((part) => wholeOf(part.words)),
      [this.read.answered],
    );
    return this.#ground;
  }

  /** Every text of it in the one form, with the capitals it has. */
  get wording(): readonly Formed[] {
    this.#wording ??= [...this.parts.map((part) => part.words), ...this.texts.map(formed)];
    return this.#wording;
  }

  /** Every text that the record answered, as it was given. */
  get texts(): readonly string[] {
    return textsOf(this.read.answered);
  }

  /** Whether words of a document here name a thing, by one of these names in small letters, or what was answered does
   *  beside a document or a table: an excerpt, a fact that rests on one, or what stands under no id of its own where a
   *  document was read, as a sheet's cells do. What the thing's own entry says is none of that. */
  tellsOf(thing: string, names: readonly string[]): boolean {
    const isNamed = (text: string): boolean => names.some((name) => placeIn(name, plainly(text)) !== null);
    if (this.parts.some((part) => isNamed(part.words.text))) return true;
    const { answered, documents } = this.read;
    const isBeneath = (value: JsonValue): boolean =>
      typeof value === "string" && (documents.some((document) => document === value) || BENEATH.test(value));
    const waiting: { readonly value: JsonValue; readonly isLoose: boolean }[] = [
      { value: answered, isLoose: documents.length > 0 },
    ];
    for (let next = waiting.pop(); next !== undefined; next = waiting.pop()) {
      const { value, isLoose } = next;
      if (typeof value === "string" && isLoose && isNamed(formed(value).text)) return true;
      if (value === null || typeof value !== "object") continue;
      if (Array.isArray(value)) {
        for (const item of value) waiting.push({ value: item as JsonValue, isLoose });
        continue;
      }
      const of = value as Fields;
      if (of["id"] === thing) continue;
      const its = Object.values(of);
      const ids = its.filter((one) => typeof one === "string" && RECORD.test(one)) as string[];
      const isFact = ids.some((id) => !ASKING.test(id)) && holds(of, isBeneath);
      if ((isFact || its.some(isBeneath)) && holds(of, (text) => text === thing || isNamed(formed(text).text)))
        return true;
      for (const item of its) waiting.push({ value: item, isLoose: isLoose && ids.length === 0 });
    }
    return false;
  }

  /** Whether an id is of something here: a document its words are of, or a thing the record answered. */
  names(id: string): boolean {
    return this.read.documents.some((document) => document === id) || thingsOf(this.read.answered, id).length > 0;
  }
}

/** An id of the record's grammar, alone in its field. */
const RECORD = /^[A-Z]{2,}-[\w-]+$/u;
/** What a member asks about, and where they work: that one of these names a thing tells of nothing found on it. */
const ASKING = /^(?:INQ|PROJ|STEP)-/u;
/** What rests on a document though it names none: a fact of money, and a table or a file by its digest. */
const BENEATH = /^(?:MNY-[\w-]+|[0-9a-f]{64})$/u;
/** Every object of a value. */
function objectsIn(value: JsonValue): Fields[] {
  const found: Fields[] = [];
  const waiting: JsonValue[] = [value];
  for (let at = waiting.pop(); at !== undefined; at = waiting.pop()) {
    if (at === null || typeof at !== "object") continue;
    if (!Array.isArray(at)) found.push(at as Fields);
    for (const item of Object.values(at)) waiting.push(item as JsonValue);
  }
  return found;
}

function unfoundIn(all: readonly Reading[]): readonly (readonly string[])[] {
  const looks = all.flatMap(({ read: { looked } }) => (looked === null ? [] : [looked]));
  const found = new Set(looks.flatMap((look) => (look.found ? [look.of] : [])));
  // A look kept before it was kept whom it was for has no `of`, and is a look for nobody.
  const empty = new Set(
    looks.flatMap(({ level, of }) => (level === "content" && typeof of === "string" && !found.has(of) ? [of] : [])),
  );
  if (empty.size === 0) return [];
  const called = new Map<string, Set<string>>();
  for (const { read } of all)
    for (const { id, label, aliases } of objectsIn(read.answered)) {
      if (typeof id !== "string" || typeof label !== "string") continue;
      const names = called.get(id) ?? new Set<string>();
      for (const name of [label, ...(Array.isArray(aliases) ? aliases : [])])
        if (typeof name === "string" && /\p{L}/u.test(name)) names.add(formed(name).text.trim());
      called.set(id, names);
    }
  return [...empty].flatMap((of) => {
    const names = [...(called.get(of) ?? [])].sort((a, b) => b.length - a.length);
    const plain = names.map(plainly);
    const isOthers = [...called].some(
      ([id, its]) => id !== of && [...its].some((name) => plain.includes(plainly(name))),
    );
    return names.length === 0 || isOthers || all.some((one) => one.tellsOf(of, plain)) ? [] : [names];
  });
}

/** All that a run read, and what was asked of it. */
export class Readings {
  readonly all: readonly Reading[];
  readonly asked: Ground;
  /** Each sentence that the member said. */
  readonly said: Sources;
  readonly #held = new Map<string, HeldThing | null>();
  #ground: Ground | null = null;
  #unfound: readonly (readonly string[])[] | null = null;

  /** Whether each quote was cut out of its page by the program itself. */
  readonly #isCutByProgram: boolean;

  constructor(read: readonly ReadInRun[], asked: readonly string[], isCutByProgram = false) {
    this.#isCutByProgram = isCutByProgram;
    this.all = read.map((one) => new Reading(one));
    const said = asked.map(formed);
    this.asked = groundOf(said.map(wholeOf), []);
    this.said = new Sources(said.flatMap((of) => eachSentence(of, MEMBER)));
  }

  get ground(): Ground {
    this.#ground ??= joined(this.all.map((one) => one.ground));
    return this.#ground;
  }

  /** The names, each list the longest first, of every thing of which it may be said that nothing was found on it: one that
   *  a look at what the documents say was for, that no look of the run's found, and that nothing else it read of a
   *  document names. Its names are those its own entry gives, and that no other entry read has. */
  get unfound(): readonly (readonly string[])[] {
    this.#unfound ??= unfoundIn(this.all);
    return this.#unfound;
  }

  /** The sentences that a quote is taken from, where it stands in its document, or `null` where it doesn't. `isParted`: only as a line
   *  of its own, which reads on into the next as one figure. */
  quoted(
    document: string,
    address: string,
    quote: string,
  ): { readonly at: Stretch; readonly of: Source[]; readonly isParted: boolean } | null {
    const sought = formed(quote).text.trim();
    for (const { parts } of this.all) {
      for (const part of parts) {
        if (part.document !== document || part.address !== address) continue;
        const standing = placeIn(sought, part.words.text);
        const at = standing ?? (this.#isCutByProgram ? placeOfLines(sought, part.words) : null);
        if (at === null) continue;
        const end = at + sought.length;
        const of = part.sentences
          .filter(({ from, to }) => from < end && to > at)
          .map((one) => ({
            ...toldAs(toldBy(document), one),
            text: part.words.text.slice(one.from, one.to),
            at: { of: part.words, from: one.from, to: one.to },
            inside: { from: Math.max(0, at - one.from), to: Math.min(one.to, end) - one.from },
          }));
        return { at: { of: part.words, from: at, to: end }, of, isParted: standing === null };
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
    const parts: Part[] = [];
    const things: JsonValue[] = [];
    for (const one of of) {
      const found = thingsOf(one.read.answered, id);
      for (const thing of found.length > 0 ? found : [one.read.answered]) things.push(thing);
      if (one.read.own?.document === id) for (const part of one.parts) parts.push(part);
    }
    const its = things.map(sourcesOf);
    const sources = [...its.flatMap((one) => one.sources), ...parts.flatMap((part) => part.sources)];
    const texts = parts.map((part) => part.words);
    const thing =
      of.length === 0
        ? null
        : {
            ground: groundOf(texts.map(wholeOf), things),
            held: [...texts, ...things.flatMap(textsOf).map(formed)],
            sources: new Sources(
              sources,
              its.flatMap((one) => one.cells),
            ),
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
    const taken: Stretch[] = [];
    const around: Source[] = [];
    const places: Stretch[] = [];
    const things: HeldThing[] = [];
    const looks: { readonly level: string; readonly found: boolean }[] = [];
    let isParted = false;
    for (const rest of rests) {
      if (rest.on === "words") {
        const found = this.quoted(rest.document, rest.address, rest.quote);
        if (found === null) return { ok: false, missing: rest };
        isParted ||= found.isParted;
        const words = asWritten(found.at.of, found.at.from, found.at.to);
        kept.push({ ...rest, quote: words });
        quotes.push(formed(words));
        taken.push(found.at);
        for (const source of found.of) around.push(source);
        places.push(wholeOf(formed(rest.address)));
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
        ground: joined([...(quotes.length > 0 ? [groundOf(taken, [])] : []), ...grounds]),
        context: joined([
          ...(quotes.length > 0 ? [groundOf([...places, ...around.map(({ at }) => at)], [])] : []),
          ...grounds,
        ]),
        quotes,
        held: things.length === 1 ? (things[0]?.held ?? []) : things.flatMap((thing) => thing.held),
        sources: [...(around.length > 0 ? [new Sources(around)] : []), ...things.map((thing) => thing.sources)],
        drawn: things.some((thing) => thing.drawn),
        looks,
        isParted,
      },
    };
  }
}
