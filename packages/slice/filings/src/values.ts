// Makers of the shared result shapes, readers of values from outside, and the one spelling of what is kept (the
// contract's head, "one spelling"). Pure.
import { type Accepted, type JsonValue, type Outcome, type Refused, sha256 } from "@civicsmith/kernel-grammar";
import { parseDraftMark } from "@civicsmith/kernel-work";
import { spelled, wordsOf } from "@civicsmith/slice-filing-facts";
import type * as C from "../contract.ts";

export { spelled, wordsOf };

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<K extends string>(code: K): Refused<K>;
export function refuse<K extends string, D extends object>(code: K, detail: D): Refused<K, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`filings: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

// ---- arguments ----

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** A value that holds exactly the fields named. */
export const fields =
  (checks: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(checks, key)) &&
    Object.entries(checks).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
const exactly =
  (word: string): Check =>
  (value) =>
    value === word;
/** One of a closed list of codes. */
export const among = (...codes: readonly string[]): Check => either(...codes.map(exactly));
export const flag: Check = (value) => typeof value === "boolean";
/** A member's wording: its words, and the mark of the draft it began as, which is stated also where there is none. */
export const wording: Check = fields({ words: text, drafted: (value) => parseDraftMark(value).ok });
/** A member's reason, which no machine's draft may be. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const reason: Check = fields({ words: text, drafted: (value) => value === null });
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser = <A>(checks: Readonly<Record<string, Check>>) => {
  const holds = fields(checks);
  return (input: unknown): Outcome<A, "arguments_malformed"> =>
    holds(input) ? accept(input as A) : refuse("arguments_malformed");
};
export const ground: Check = either(
  fields({ ground: exactly("unlawful_to_hold") }),
  fields({ ground: exactly("confidential") }),
  fields({ ground: exactly("court_order"), order: text }),
  fields({ ground: exactly("lawful_demand"), demandKind: text, demand: text }),
);

/** The most of one page: a limit past it is read as it, and one that is no positive whole number as 1. */
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

// ---- columns ----

/** A column's text, or `null`. */
export const textOf = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));
/** A column that holds JSON this package wrote. */
export const jsonOf = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null => {
  const held = textOf(value);
  return held === null ? null : (JSON.parse(held) as T);
};
export const asJson = (value: unknown): JsonValue => value as JsonValue;

// ---- one spelling ----

export const fingerprintOf = (words: string): ReturnType<typeof sha256> => sha256(spelled(words));
/** A sentence is named by what this answers of its words: trimmed, its blanks filled. */
export const sentenceKey = (words: string): string => sha256(spelled(words).trim());

const BLANK = /\{\{([a-z_]+)\}\}/g;
/** What stands between double braces in words, each once, in its order; which of it names a blank the caller judges, so
 *  that a name that is slightly off is told of, and never printed in what is sent. */
export const blanksIn = (words: string): readonly string[] => [
  ...new Set([...words.matchAll(/\{\{(.*?)\}\}/gs)].map(([, name = ""]) => name)),
];
/** The name of a blank that a quotation stands in (`quoted.ts`), by its place among those of a version. No member gives one. */
export const quotedName = (place: number): C.QuotedName => `quoted_${lettersOf(place)}`;
const lettersOf = (place: number): string =>
  `${place < 26 ? "" : lettersOf(Math.floor(place / 26) - 1)}${String.fromCharCode(97 + (place % 26))}`;
export const isQuoted = (name: string): name is C.QuotedName => /^quoted_[a-z]+$/.test(name);
/** A pair of quotation marks with what stands between them, one pair within another among it; and a mark that opens a
 *  paragraph's quotation which only a later paragraph closes. */
const QUOTED =
  /“(?:[^“”]|“[^“”]*”)*”|“[^“”\n]*(?=\n|$)|„[^„“”]*[“”]|«(?:[^«»]|«[^«»]*»)*»|(?<!\d)"[^"]*"|(?<![\p{L}\p{N}])‘(?:[^‘’]|’(?=\p{L}))*’(?!\p{L})|(?<![\p{L}\p{N}])'(?=\p{L})(?:[^'\n]|'(?=\p{L}))*'(?!\p{L})/gu;
export type Stretch = { readonly from: number; readonly to: number };
/** What stands within the marks of each quotation of words, from a place on. */
export const quotationsIn = (words: string, { from, to }: Stretch): readonly Stretch[] =>
  [...words.slice(from, to).matchAll(QUOTED)].map(({ 0: all, index }) => ({
    from: from + index + 1,
    to: from + index + all.length - (/[“”»"’']$/u.test(all) && all.length > 1 ? 1 : 0),
  }));
/** Words with a sign of leaving out in the place of all that stands between quotation marks. */
export function unquoted(words: string): string {
  let [said, at] = ["", 0];
  for (const { from, to } of quotationsIn(words, { from: 0, to: words.length })) {
    said += `${words.slice(at, from)}…`;
    at = to;
  }
  return said + words.slice(at);
}
/** Words with the blanks that have a value filled, in one pass, so that a blank within a value stays as it is. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
export const filled = (words: string, values: ReadonlyMap<string, string | null>): string => {
  let [said, from] = ["", 0];
  for (const { blank, value, at, to } of blanksAt(words, values)) {
    said += words.slice(from, at) + (value ?? blank);
    from = to;
  }
  return said + words.slice(from);
};
type BlankAt = { readonly name: string; readonly blank: string; readonly at: number; readonly to: number };
/** Each blank as it stands in words, with its value, `undefined` for one that nothing is said of. The one that no
 *  statement fills takes the lines after it along, since it stands as a paragraph and reads as nothing. */
const blanksAt = (
  words: string,
  values: ReadonlyMap<string, string | null>,
): readonly (BlankAt & { readonly value: string | null | undefined })[] =>
  [...words.matchAll(BLANK)].map((found) => {
    const [blank, name = ""] = found;
    const value = values.get(name);
    const end = found.index + blank.length;
    const lines = name === STATEMENT && value === "" ? (/^\n*/.exec(words.slice(end))?.[0].length ?? 0) : 0;
    return { name, blank, value, at: found.index, to: end + lines };
  });
/** The blank that Civicsmith's own statement stands in, and no word of a member's. */
export const STATEMENT = "statement";
/** Words with that blank set apart as a paragraph of its own, wherever a member put it. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export function statementApart(words: string): string {
  const blank = `{{${STATEMENT}}}`;
  const parts = words.split(blank);
  if (parts.length === 1) return words;
  const trimmed = parts.map((one, at) => {
    const from = at === 0 ? one : one.trimStart();
    return at === parts.length - 1 ? from : from.trimEnd();
  });
  return trimmed.join(`\n\n${blank}\n\n`).trim();
}

/** The same, with where the value of each filled blank stands in it; and `at`, where a place of the words, outside their
 *  blanks, came to stand; `opens` and `closes`, where in the words a stretch begins and ends that stands outside the
 *  values. */
export function filledAt(words: string, values: ReadonlyMap<string, string | null>) {
  const spans: { readonly blank: string; readonly from: number; readonly to: number; readonly after: number }[] = [];
  let grown = 0;
  for (const { name, value = null, at, to } of blanksAt(words, values)) {
    if (value === null) continue;
    const from = at + grown;
    spans.push({ blank: name, from, to: from + value.length, after: to });
    grown += value.length - (to - at);
  }
  const at = (place: number): number => {
    const last = spans.findLast(({ after }) => after <= place);
    return last === undefined ? place : last.to + place - last.after;
  };
  const back = (place: number, last: (typeof spans)[number] | undefined): number =>
    last === undefined ? place : last.after + place - last.to;
  const opens = (place: number): number =>
    back(
      place,
      spans.findLast(({ to }) => to <= place),
    );
  const closes = (place: number): number =>
    back(
      place,
      spans.findLast(({ from }) => from < place),
    );
  return { words: filled(words, values), spans, at, opens, closes } as const;
}

/** The same in their order, with a place where a blank that was filled has no value any more. */
export function partsFilled(
  words: string,
  values: ReadonlyMap<string, string | null>,
): readonly (string | { readonly blank: string })[] {
  const parts: (string | { readonly blank: string })[] = [];
  let from = 0;
  let before = "";
  for (const { name, blank, value, at, to } of blanksAt(words, values)) {
    before += words.slice(from, at);
    from = to;
    if (value !== null) before += value ?? blank;
    else {
      if (before !== "") parts.push(before);
      parts.push({ blank: name });
      before = "";
    }
  }
  const last = before + words.slice(from);
  return last === "" ? parts : [...parts, last];
}

// ---- telling words in a copy of them ----

/** Letters, digits and marks alone, by which words are told wherever the lines and pages of a copy end. */
export const bareOf = (words: string): string => words.normalize("NFKC").replace(/[^\p{L}\p{M}\p{N}]/gu, "");
/** By what words are told in a copy once some of them are removed here: the digest of all of them, bare, and how many
 *  characters those are; and, where that digest is kept under a secret of the team's copy, by which (`key`). */
export type Print = { readonly digest: string; readonly length: number; readonly key?: string };
/** A print that this copy alone can read, by one of its secrets. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const keyedPrint = ({ digest, length }: Print, key: string, secret: string): Print => ({
  ...{ digest: underSecret(digest, secret), length, key },
});
/** A fingerprint as it is kept once the words it is of went unsent: by the name of the secret it is under. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const keyedFingerprint = (fingerprint: string, key: string, secret: string): string =>
  `${key}.${underSecret(fingerprint, secret)}`;
const underSecret = (digest: string, secret: string): string => sha256(`${secret}\n${digest}`);
export const printOf = (words: string): Print => {
  const all = bareOf(words);
  return { digest: sha256(all), length: all.length };
};
/** The most characters digested to tell words in one copy. */
const DIGESTED = 8_000_000;
/** Whether a copy holds the words of a print, one after another; `null` where that can't be told: the secret of the print
 *  isn't here (`secret`, `null`), or too many places would have to be tried. `left` is what is left of them here, by which
 *  the places where they may begin are found. `false` never says that the copy is of other words. */
export function holdsPrinted(
  copy: string,
  { digest, length, key }: Print,
  left: ReturnType<typeof partsFilled>,
  secret: string | null,
): boolean | null {
  if (key !== undefined && secret === null) return null;
  const within = bareOf(copy);
  const [first, last] = [left[0], left.at(-1)].map((one) => (typeof one === "string" ? bareOf(one) : "")) as [
    string,
    string,
  ];
  let digested = 0;
  for (let at = within.indexOf(first); at !== -1 && at + length <= within.length; at = within.indexOf(first, at + 1)) {
    if (!within.startsWith(last, at + length - last.length)) continue;
    digested += length;
    if (length === 0) return false;
    if (digested > DIGESTED) return null;
    const found = sha256(within.slice(at, at + length));
    if ((key === undefined || secret === null ? found : underSecret(found, secret)) === digest) return true;
  }
  return false;
}

/** A word; of a script that puts no space between words, a letter. */
const WORD =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]|[\p{L}\p{M}\p{N}]+/gu;
const RUN = 3;
/** Whether words hold three words of a passage in a row, or all of a shorter one, in any case. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function holdsPassage(words: string, passage: string): boolean {
  const inOrder = (of: string) => of.normalize("NFKC").toLowerCase().match(WORD) ?? [];
  const [mine, theirs] = [` ${inOrder(words).join(" ")} `, inOrder(passage)];
  const run = Math.min(RUN, theirs.length);
  if (run === 0) return false;
  return theirs.some(
    (_, at) => at + run <= theirs.length && mine.includes(` ${theirs.slice(at, at + run).join(" ")} `),
  );
}

declare const TextEncoder: new () => { encode(text: string): Uint8Array };
export const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
