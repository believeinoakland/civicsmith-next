// What every reader shares: the jurisdiction's words read as patterns, the refusal for size, and the diff of two
// readings' rows by key.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import { type JsonValue, type LanguageWordKind, languageWords } from "@civicsmith/found-jurisdictions";
import type { BoundKey } from "@civicsmith/found-runtime-limits";
import type { Change, ChangeCode, Locate, OverLimit, Position, WordsLacking, WordsLackingCode } from "../contract.ts";

export type Obj = { readonly [key: string]: unknown };
export const isObj = (v: unknown): v is Obj => v !== null && typeof v === "object" && !Array.isArray(v);
export const str = (v: unknown): string | null => (typeof v === "string" ? v : null);

/** A size over a limit, as the refusal states it. */
export function overLimit(key: BoundKey, limit: number, size: number): OverLimit {
  return { ok: false, code: "over_limit", key, limit, size };
}

/** The UTF-8 length of a string, counted without encoding it: what a byte limit is measured against. */
export function utf8Length(s: string): number {
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff && (s.charCodeAt(i + 1) & 0xfc00) === 0xdc00) {
      n += 4;
      i++;
    } else n += 3;
  }
  return n;
}

/** One vocabulary key's entries in the jurisdiction's view, or none. A view without the key means no local
 *  recognition, never a default. */
export function vocabulary(jurisdiction: Jurisdiction, key: string): readonly Obj[] {
  const v = jurisdiction?.view?.vocabulary;
  const list = isObj(v) ? v[key] : null;
  return Array.isArray(list) ? list.filter(isObj) : [];
}

/** Compiles one profile pattern `{re, flags}`, `wrap` turning its source into the expression the reader needs and
 *  `extra` adding the reader's flags; only the profile's own `i` and `u` are kept. A pattern that does not compile is
 *  skipped: the validator refuses such a profile upstream, and a reader must not fail on one that slipped through.
 *  Compiled per call: no compiled pattern outlives the request. */
export function compile(p: unknown, wrap?: ((src: string) => string) | null, extra = ""): RegExp | null {
  if (!isObj(p) || typeof p.re !== "string" || !p.re.length) return null;
  const own = String(p.flags ?? "").replace(/[^iu]/g, "");
  const flags = [...new Set((own + extra).split(""))].join("");
  try {
    return new RegExp(wrap ? wrap(p.re) : p.re, flags);
  } catch {
    return null;
  }
}

/** The compiled patterns of one vocabulary key, each wrapped the same way. */
export function patterns(
  jurisdiction: Jurisdiction,
  key: string,
  wrap?: (src: string) => string,
  extra = "",
): RegExp[] {
  const out: RegExp[] = [];
  for (const e of vocabulary(jurisdiction, key)) {
    const re = compile(e.pattern, wrap, extra);
    if (re) out.push(re);
  }
  return out;
}

// The words a jurisdiction's clerks, staff and systems write are its profiles' document-word keys, one use at a time;
// the words of its language are the shared list for the view's language, with what its profiles add. Neither is ever
// this package's.
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code

/** The entries of one use of a document-word key, in the profiles' order; with `system`, only those naming no system
 *  or that one. */
export function useEntries(jurisdiction: Jurisdiction, key: string, use: string, system?: string): readonly Obj[] {
  return vocabulary(jurisdiction, key).filter(
    (e) => e.use === use && (system === undefined || e.system === undefined || e.system === system),
  );
}

// Pattern sources that compile, as one non-capturing alternation, or a group that never matches.
const alternation = (srcs: readonly string[]): string =>
  srcs.length ? `(?:${srcs.map((x) => `(?:${x})`).join("|")})` : "(?!)";
const sourcesOf = (entries: readonly Obj[]): string[] =>
  entries
    .map((e) => e.pattern)
    .filter((p): p is { re: string } => compile(p) !== null)
    .map((p) => p.re);
const flagsOf = (entries: readonly Obj[]): string =>
  entries.map((e) => (isObj(e.pattern) ? String(e.pattern.flags ?? "") : "")).join("");

/** One use of a document-word key as one non-capturing group to compose into a reader's own pattern (the reader gives
 *  the flags), or a group that never matches when the jurisdiction has none. */
export function usePiece(jurisdiction: Jurisdiction, key: string, use: string, system?: string): string {
  return alternation(sourcesOf(useEntries(jurisdiction, key, use, system)));
}

/** One use of a document-word key read as one pattern, its entries' flags united with the reader's; null when none. */
export function useRegex(
  jurisdiction: Jurisdiction,
  key: string,
  use: string,
  extra = "",
  system?: string,
): RegExp | null {
  const entries = useEntries(jurisdiction, key, use, system);
  const srcs = sourcesOf(entries);
  return srcs.length
    ? compile({ re: srcs.map((x) => `(?:${x})`).join("|"), flags: flagsOf(entries) }, null, extra)
    : null;
}

/** The words of one kind of the jurisdiction's language with their values, or none when its view names no language. */
export function languageEntries(
  jurisdiction: Jurisdiction,
  kind: LanguageWordKind,
): readonly { readonly pattern: { readonly re: string; readonly flags?: string }; readonly value?: number | string }[] {
  const r = jurisdiction?.view ? languageWords(jurisdiction.view) : null;
  return r?.ok ? r.words.words[kind] : [];
}

/** The words of one kind of the jurisdiction's language as one non-capturing group, or one that never matches. */
export function languagePiece(jurisdiction: Jurisdiction, kind: LanguageWordKind): string {
  return alternation(sourcesOf(languageEntries(jurisdiction, kind) as readonly Obj[]));
}

/** Whether the jurisdiction's view names a language whose shared list is held, so its words can be read. */
export const hasLanguage = (jurisdiction: Jurisdiction): boolean =>
  !!jurisdiction?.view && languageWords(jurisdiction.view).ok;

/** Whether the jurisdiction gives, for every use named, at least one entry of the key that compiles (naming no system
 *  or the one given). A reader lacking one use reads nothing, never fewer words than it reads by. */
export const givesUses = (jurisdiction: Jurisdiction, key: string, uses: readonly string[], system?: string): boolean =>
  uses.every((use) => sourcesOf(useEntries(jurisdiction, key, use, system)).length > 0);

/** A refusal for want of words. */
export const wordsLacking = (code: WordsLackingCode): WordsLacking => ({ ok: false, code });

/** A pattern placed inside prose: bounded by anything but a letter or digit. */
export const IN_PROSE = (re: string): string => `(?<![A-Za-z0-9])(${re})(?![A-Za-z0-9])`;

/** Whether a pattern matches, from the start of the string whatever its last use. */
export function hits(re: RegExp, s: string): boolean {
  re.lastIndex = 0;
  const r = re.test(s);
  re.lastIndex = 0;
  return r;
}

/** The position the caller's locator gives an offset; `null` where it cannot say, throws, or none was given. */
export function at(locate: Locate | undefined, offset: number | null): Position | null {
  if (typeof locate !== "function" || offset === null || !Number.isInteger(offset)) return null;
  try {
    return locate(offset) ?? null;
  } catch {
    return null;
  }
}

/** A row as a diff reads it: its key and its facts. */
export interface Keyed {
  readonly key: string;
  readonly facts: Readonly<Record<string, JsonValue>>;
}

/** Two rows' facts that read otherwise, each with what it read before and now. */
export interface Moved {
  readonly fact: string;
  readonly was: JsonValue;
  readonly now: JsonValue;
}

/** Two sets of rows diffed by key: the rows gone, the rows added, and the rows whose facts moved. Facts compare by
 *  their JSON form, so key order and an absent fact against `null` read the same. */
export function diff<T extends Keyed>(
  before: readonly T[],
  after: readonly T[],
): { gone: T[]; appeared: T[]; altered: { was: T; now: T; moved: Moved[] }[] } {
  const b = new Map<string, T>();
  for (const r of before) if (!b.has(r.key)) b.set(r.key, r);
  const a = new Map<string, T>();
  for (const r of after) if (!a.has(r.key)) a.set(r.key, r);
  const gone: T[] = [];
  const appeared: T[] = [];
  const altered: { was: T; now: T; moved: Moved[] }[] = [];
  for (const [k, was] of b) {
    const now = a.get(k);
    if (!now) {
      gone.push(was);
      continue;
    }
    const moved: Moved[] = [];
    for (const f of new Set([...Object.keys(was.facts), ...Object.keys(now.facts)])) {
      const w = was.facts[f] ?? null;
      const n = now.facts[f] ?? null;
      if (canonical(w) !== canonical(n)) moved.push({ fact: f, was: w, now: n });
    }
    if (moved.length) altered.push({ was, now, moved });
  }
  for (const [k, now] of a) if (!b.has(k)) appeared.push(now);
  return { gone, appeared, altered };
}

/** A value's JSON with its objects' keys sorted, so two readings that differ only in key order compare equal. Written
 *  with a stack of its own, not by recursion, so a value nested as deep as JSON.parse accepts is never a stack
 *  overflow. */
export function canonical(v: JsonValue | undefined): string {
  const out: string[] = [];
  // Each step is a value to write, or text written as it stands.
  const work: ({ readonly v: JsonValue | undefined } | string)[] = [{ v }];
  for (let step = work.pop(); step !== undefined; step = work.pop()) {
    if (typeof step === "string") {
      out.push(step);
      continue;
    }
    const x = step.v;
    if (x === undefined) out.push("null");
    else if (Array.isArray(x)) {
      const parts: ({ readonly v: JsonValue } | string)[] = ["["];
      x.forEach((e, i) => parts.push(...(i ? [",", { v: e }] : [{ v: e }])));
      parts.push("]");
      for (let i = parts.length - 1; i >= 0; i--) work.push(parts[i] as { readonly v: JsonValue } | string);
    } else if (x !== null && typeof x === "object") {
      const o = x as { readonly [key: string]: JsonValue };
      const parts: ({ readonly v: JsonValue } | string)[] = ["{"];
      Object.keys(o)
        .sort()
        .forEach((k, i) => parts.push(`${i ? "," : ""}${JSON.stringify(k)}:`, { v: o[k] as JsonValue }));
      parts.push("}");
      for (let i = parts.length - 1; i >= 0; i--) work.push(parts[i] as { readonly v: JsonValue } | string);
    } else out.push(JSON.stringify(x));
  }
  return out.join("");
}

// The order a comparison lists its changes in: what a member watching the list most needs to see first. The grades
// are the event catalogue's; this is only a stable order.
const ORDER: readonly ChangeCode[] = [
  "delisted",
  "possibly_delisted",
  "cancelled",
  "rescheduled",
  "status_changed",
  "outcome_changed",
  "renamed",
  "item_changed",
  "item_added",
  "scheduled",
  "agenda_published",
  "minutes_published",
];

/** Changes in the comparison's order, each kind's changes kept in the order found. */
export function ordered(changes: Change[]): Change[] {
  return changes
    .map((c, i) => ({ c, i }))
    .sort((x, y) => ORDER.indexOf(x.c.change) - ORDER.indexOf(y.c.change) || x.i - y.i)
    .map((x) => x.c);
}

/** One change. */
export function change(
  code: ChangeCode,
  key: string | null,
  field: string | null,
  was: JsonValue,
  now: JsonValue,
  counterpart?: string,
): Change {
  return counterpart === undefined
    ? { change: code, key, field, was, now }
    : { change: code, key, field, was, now, counterpart };
}
