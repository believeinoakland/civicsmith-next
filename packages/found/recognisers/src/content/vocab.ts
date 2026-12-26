// Local vocabulary comes from the view of the active jurisdiction profiles, never from here: the words a jurisdiction's
// clerks, staff and systems write to mark a document or its parts are its profiles' document-word keys, and the words
// of the language itself (month names, number words, time units) are the shared list of the view's language, with what
// its profiles add. What stays in code is a publishing vendor's page shapes and measured structural floors. A view
// without a fact means no recognition, said by a code, never a default. A pattern is used as its profile wrote it,
// anchors and all, wherever it names a whole thing a line may be; a reader wraps it only where the reader supplies the
// position. A pattern that does not compile is skipped.
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
import {
  bodyLevels,
  type DocumentWordKey,
  documentWordUses,
  type LanguageWordKind,
  languageWords,
  type View,
} from "@civicsmith/found-jurisdictions";
import type {
  DetectWhy,
  EnactmentForm,
  Pattern,
  PracticeValue,
  TaggedPattern,
  VocabularyEntry,
} from "../../contract.ts";

/** A section of the view as a plain object, or null. */
export function section(view: View, name: string): Record<string, unknown> | null {
  const v = (view as unknown as Record<string, unknown>)[name];
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

/** A section of the view as a list of plain objects, or an empty list. */
export function list(view: View, name: string): Record<string, unknown>[] {
  const v = (view as unknown as Record<string, unknown>)[name];
  return Array.isArray(v) ? v.filter((e): e is Record<string, unknown> => !!e && typeof e === "object") : [];
}

const isPattern = (p: unknown): p is Pattern =>
  !!p && typeof p === "object" && typeof (p as { re?: unknown }).re === "string" && (p as { re: string }).re.length > 0;

/** One profile pattern compiled, `wrap` turning its source into the expression a reader needs and `extra` adding
 *  reader-side flags; only the profile's own `i` and `u` are kept. Null when it cannot compile. */
export function vocabRegex(p: unknown, wrap?: ((source: string) => string) | null, extra?: string): RegExp | null {
  if (!isPattern(p)) return null;
  const own = String(p.flags ?? "").replace(/[^iu]/g, "");
  const flags = [...new Set((own + (extra ?? "")).split(""))].join("");
  const src = typeof wrap === "function" ? wrap(p.re) : p.re;
  try {
    return new RegExp(src, flags);
  } catch {
    return null;
  }
}

/** The entries of one vocabulary key in the view, or an empty list. */
export function vocabulary(view: View, key: string): VocabularyEntry[] {
  const v = section(view, "vocabulary");
  const l = v ? v[key] : null;
  return Array.isArray(l) ? l.filter((e): e is VocabularyEntry => !!e && typeof e === "object") : [];
}

/** The compiled patterns of one vocabulary key, each wrapped the same way. */
export function vocabPatterns(
  view: View,
  key: string,
  wrap?: ((source: string) => string) | null,
  extra?: string,
): RegExp[] {
  const out: RegExp[] = [];
  for (const e of vocabulary(view, key)) {
    const re = vocabRegex(e.pattern, wrap, extra);
    if (re) out.push(re);
  }
  return out;
}

/** The compiled patterns of one use of a document-word key, each wrapped the same way, in the profiles' order. */
export function usePatterns(
  view: View,
  key: string,
  use: string,
  wrap?: ((source: string) => string) | null,
  extra?: string,
): RegExp[] {
  const out: RegExp[] = [];
  for (const e of vocabulary(view, key)) {
    if (e.use !== use) continue;
    const re = vocabRegex(e.pattern, wrap, extra);
    if (re) out.push(re);
  }
  return out;
}

// Several patterns read as one: each source a group of one alternation, the flags their union with the reader's.
function joined(pats: readonly { re: string; flags?: string | undefined }[], extra?: string): RegExp | null {
  const ok = pats.filter((p) => vocabRegex(p) !== null);
  if (!ok.length) return null;
  const flags = ok.map((p) => p.flags ?? "").join("");
  return vocabRegex({ re: ok.map((p) => `(?:${p.re})`).join("|"), flags }, null, extra);
}

/** One use of a document-word key read as one pattern: its entries' alternation, their flags united; null when the
 *  view holds none. For a use whose groups a reader reads, `usePatterns` keeps each entry's own. */
export function useRegex(view: View, key: string, use: string, extra?: string): RegExp | null {
  const pats: { re: string; flags?: string }[] = [];
  for (const e of vocabulary(view, key)) if (e.use === use && isPattern(e.pattern)) pats.push(e.pattern);
  return joined(pats, extra);
}

/** One use of a document-word key as one non-capturing group to compose into a reader's own pattern (its entries'
 *  flags are the reader's to give), or a group that never matches when the view holds none. */
export function usePiece(view: View, key: string, use: string): string {
  const srcs: string[] = [];
  for (const e of vocabulary(view, key))
    if (e.use === use && isPattern(e.pattern) && vocabRegex(e.pattern) !== null) srcs.push(e.pattern.re);
  return srcs.length ? `(?:${srcs.map((x) => `(?:${x})`).join("|")})` : "(?!)";
}

/** What a content type reads by: the uses of each document-word key it asks for, and whether it reads words of the
 *  view's language. */
export interface WordNeeds {
  readonly keys: Partial<Readonly<Record<ReadKey, readonly string[]>>>;
  readonly language: boolean;
}

/** The document-word keys a content type reads. */
export type ReadKey = Exclude<DocumentWordKey, "financial_words" | "register_words">;

/** Every use of a key: what a type reading all of that key's words needs. */
export const allUses = (key: ReadKey): readonly string[] => documentWordUses[key];

// The code each key's lack is answered with.
const LACKS: Readonly<Record<ReadKey, DetectWhy>> = {
  agenda_words: "no_agenda_words",
  minutes_words: "no_minutes_words",
  report_words: "no_report_words",
  calendar_words: "no_calendar_words",
  law_words: "no_law_words",
  policy_words: "no_policy_words",
  directory_words: "no_directory_words",
};

/** Why a type cannot read by the view's words: a use of a key it reads that the view gives no entry for, or a language
 *  whose words cannot be read (none named, withheld, or with no shared list); null when it has every word it reads by.
 *  A type lacking one word reads nothing, never fewer words than it reads by. */
export function wordsLacking(view: View, needs: WordNeeds): DetectWhy | null {
  for (const [key, uses] of Object.entries(needs.keys) as [ReadKey, readonly string[]][])
    if (!uses.every((use) => usePiece(view, key, use) !== "(?!)")) return LACKS[key];
  return needs.language && !languageWords(view).ok ? "no_language" : null;
}

/** The words of one kind of the view's language, with their values, or an empty list when the view names no language
 *  or its language has none of that kind. */
export function languageEntries(
  view: View,
  kind: LanguageWordKind,
): { readonly pattern: Pattern; readonly value?: number | string }[] {
  const r = languageWords(view);
  return r.ok ? r.words.words[kind].filter((w) => isPattern(w.pattern)) : [];
}

/** The words of one kind of the view's language read as one pattern (see `useRegex`), or null. */
export function languageRegex(view: View, kind: LanguageWordKind, extra?: string): RegExp | null {
  return joined(
    languageEntries(view, kind).map((w) => w.pattern),
    extra,
  );
}

/** The words of one kind of the view's language as one non-capturing group to compose into a reader's own pattern, or
 *  a group that never matches when there are none. */
export function languagePiece(view: View, kind: LanguageWordKind): string {
  const srcs = languageEntries(view, kind)
    .map((w) => w.pattern.re)
    .filter((re) => vocabRegex({ re }) !== null);
  return srcs.length ? `(?:${srcs.map((s) => `(?:${s})`).join("|")})` : "(?!)";
}

/** A body's name ending a line. */
export const lineEnd = (re: string): string => `(?:${re})\\s*$`;
/** A reference bounded by non-letters inside prose. */
export const inProse = (re: string): string => `(?<![A-Za-z0-9])(${re})(?![A-Za-z0-9])`;

export function anyMatch(patterns: readonly RegExp[], s: string): boolean {
  for (const re of patterns) {
    re.lastIndex = 0;
    if (re.test(s)) return true;
  }
  return false;
}

/** Every match of several global patterns over one string, in reading order, overlaps dropped (the earlier, then the
 *  longer, kept); each carries its pattern's tag. */
export function allMatches<T>(tagged: readonly TaggedPattern<T>[], s: string): { m: RegExpExecArray; tag: T }[] {
  const hits: { m: RegExpExecArray; tag: T }[] = [];
  for (const { re, tag } of tagged) {
    if (!re || !re.global) continue;
    re.lastIndex = 0;
    for (let m = re.exec(s); m; m = re.exec(s)) {
      if (m[0].length) hits.push({ m, tag });
      else re.lastIndex++;
    }
  }
  hits.sort((a, b) => a.m.index - b.m.index || b.m[0].length - a.m[0].length);
  const out: { m: RegExpExecArray; tag: T }[] = [];
  let end = -1;
  for (const h of hits) {
    if (h.m.index < end) continue;
    out.push(h);
    end = h.m.index + h.m[0].length;
  }
  return out;
}

// A pattern's source as a piece of a larger expression, its own anchors removed.
const piece = (re: string): string =>
  String(re)
    .replace(/^\^/, "")
    .replace(/(?<!\\)\$$/, "");

/** The enactment space's recognizers: one per kind of instrument, its words, an optional `No.`, and a number in one of
 *  the space's forms (group `num`), then any series marker the view's `enactment_markers` hold. With `blankNumber`, the
 *  number may be blank, for a proposed instrument's own caption. */
export function enactmentPatterns(
  view: View,
  { blankNumber = false }: { readonly blankNumber?: boolean } = {},
): TaggedPattern<{ readonly kind: string; readonly forms: readonly EnactmentForm[] }>[] {
  const spaces = section(view, "spaces");
  const sp = spaces?.enactment;
  if (!sp || typeof sp !== "object") return [];
  const space = sp as { forms?: unknown; kinds?: unknown };
  const formList = (Array.isArray(space.forms) ? space.forms : []).filter(
    (f): f is EnactmentForm =>
      !!f &&
      typeof f === "object" &&
      isPattern((f as EnactmentForm).pattern) &&
      vocabRegex((f as EnactmentForm).pattern) !== null,
  );
  const forms = formList.map((f) => piece(f.pattern.re));
  const markers = vocabulary(view, "enactment_markers")
    .map((e) => (isPattern(e.pattern) ? e.pattern.re : null))
    .filter((s): s is string => !!s && vocabRegex({ re: s }) !== null);
  if (!forms.length && !blankNumber) return [];
  const num = forms.length ? `(?<num>${forms.map((s) => `(?:${s})`).join("|")})` : "(?<num>(?!))";
  const tail = markers.length ? `(?:\\s*(?:${markers.map((s) => `(?:${s})`).join("|")}))?` : "";
  const out: TaggedPattern<{ readonly kind: string; readonly forms: readonly EnactmentForm[] }>[] = [];
  for (const k of Array.isArray(space.kinds) ? space.kinds : []) {
    const kind = k as { kind?: unknown; prefix?: unknown };
    if (!kind || typeof kind.kind !== "string" || !isPattern(kind.prefix)) continue;
    const prefix = kind.prefix;
    // A caption, not the kind's word in a sentence: after it comes `No.`, the form's blank, or the number.
    const body = blankNumber
      ? `(?<![A-Za-z0-9])(?:${piece(prefix.re)})(?=\\s*(?:[Nn][Oo](?![A-Za-z])|_|\\d))\\s*(?:[Nn][Oo]\\.?\\s*)?[_\\s]*${num}?\\s*[_\\s]*${tail}`
      : `(?<![A-Za-z0-9])(?:${piece(prefix.re)})\\s*(?:[Nn][Oo]\\.?\\s*)?${num}(?![0-9])${tail}`;
    // The kind's own flags decide case.
    const re = vocabRegex({ re: body, ...(prefix.flags !== undefined ? { flags: prefix.flags } : {}) }, null, "g");
    if (re) out.push({ re, tag: { kind: kind.kind.toLowerCase(), forms: formList } });
  }
  return out;
}

/** An instrument's number as the space's form normalizes it: cleaned as the form says, matched by the form as written,
 *  composed from its parts. A form never changes a digit; a text no form recognizes gives null. */
export function enactmentNumber(forms: readonly EnactmentForm[], text: string | undefined | null): string | null {
  if (typeof text !== "string" || !text.trim()) return null;
  for (const f of forms) {
    let t = text.trim();
    const c = (f.clean ?? {}) as { strip?: unknown; spaces?: unknown; upper?: unknown };
    for (const s of Array.isArray(c.strip) ? c.strip : []) {
      const re = vocabRegex(s, (x) => `^(?:${x})`);
      if (re) t = t.replace(re, "");
    }
    if (c.spaces === "remove") t = t.replace(/\s+/g, "");
    else if (c.spaces === "collapse") t = t.replace(/\s+/g, " ");
    if (c.upper === true) t = t.toUpperCase();
    const re = vocabRegex(f.pattern);
    const m = re?.exec(t);
    if (!m) continue;
    let out = "";
    for (const part of Array.isArray(f.normal) ? f.normal : []) {
      if (typeof part === "string") {
        out += part;
        continue;
      }
      if (!part || typeof part !== "object" || !Number.isInteger(part.group)) continue;
      let g: string = m[part.group as number] ?? (typeof part.default === "string" ? part.default : "");
      if (part.unpad) g = g.replace(/^0+(?=.)/, "");
      if (part.upper) g = g.toUpperCase();
      out += g;
    }
    if (out) return out;
  }
  return null;
}

/** The codes of law the view names, each as a recognizer for a citation of one of its parts (group `sec`) by the word
 *  the view's `law_words` give a part (`code_part`); the tag carries the code's key and label. With no such word there
 *  is none. */
export function codePatterns(view: View): TaggedPattern<{ readonly key: string; readonly label: string }>[] {
  const out: TaggedPattern<{ readonly key: string; readonly label: string }>[] = [];
  const part = usePiece(view, "law_words", "code_part");
  if (part === "(?!)") return out;
  for (const c of vocabulary(view, "codes")) {
    if (typeof c.key !== "string" || !c.key) continue;
    const re = vocabRegex(
      c.pattern,
      (s) => `(?<![A-Za-z0-9])(?:${piece(s)})\\s+${part}\\s+(?<sec>\\d[\\d.]*[\\w.]*)`,
      "g",
    );
    if (re) out.push({ re, tag: { key: c.key, label: typeof c.label === "string" && c.label ? c.label : c.key } });
  }
  return out;
}

/** The view's `practice` value for a name, with the unit the profile counts it in, or null when none supplies it. A
 *  reader never counts business days as calendar days. */
export function practiceValue(view: View, name: string): PracticeValue | null {
  const p = section(view, "practice");
  const v = p
    ? (p[name] as { value?: unknown; basis?: unknown; count?: unknown; bodies?: unknown } | undefined)
    : undefined;
  return v && typeof v === "object" && Number.isInteger(v.value) && (v.value as number) > 0
    ? {
        value: v.value as number,
        basis: (v.basis ?? null) as PracticeValue["basis"],
        count: typeof v.count === "string" && v.count ? v.count : null,
        bodies: Array.isArray(v.bodies) ? bodyLevels.filter((one) => (v.bodies as unknown[]).includes(one)) : null,
      }
    : null;
}
