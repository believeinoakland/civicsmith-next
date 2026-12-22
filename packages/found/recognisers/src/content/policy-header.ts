// The header block of a policy: what the document claims about itself, each field read by the labels the active
// profiles give for it, and its series by the view's standard sources that have one. The words a policy's writers print
// around it (a number's label, page furniture, a contents page, the abbreviations a line may end with) are the view's
// `policy_words`, and the names of months and the blanks of a date left unfilled are its language's. What is
// place-free stays here: outline numbering, calendar date shapes, and that a label is followed by its value.
//
// The header is anchored where a line opens with a series' label and its number follows (a series printing its number
// under its own label is anchored by the label alone); a label a layout scatters across lines is matched word by word
// at the opening of successive lines. The block runs from the start of the anchor's page to the first line of page
// furniture, outline heading or body text after it. A date that is not a whole calendar date is kept as written with
// no date and why, never completed; a field not read is named in `missing`.

import type { View } from "@civicsmith/found-jurisdictions";
import type {
  HeaderField,
  HeaderFieldWhy,
  HeaderWhy,
  Locate,
  PolicyHeader,
  PolicyHeaderValue,
} from "../../contract.ts";
import { languageEntries, languagePiece, list, usePiece, vocabRegex, vocabulary } from "./vocab.ts";

const W = "policy_words";

/** The words a header is read by, taken from the view once per reading. */
export interface HeaderWords {
  readonly view: View;
  /** A line of page furniture: a page number, a roman page number, the writers' furniture, or a contents line. */
  readonly furniture: RegExp;
  /** A line ending with an abbreviation, which ends no sentence. */
  readonly abbreviated: RegExp;
  readonly date: RegExp;
  readonly placeholder: RegExp;
  readonly blank: RegExp;
}
export function headerWords(view: View): HeaderWords {
  const furniture = usePiece(view, W, "furniture");
  const contents = usePiece(view, W, "contents");
  const mon = `(?:${languagePiece(view, "months")}|${languagePiece(view, "month_abbreviations")})`;
  const blank = (value: string): string => {
    const srcs = languageEntries(view, "date_blanks")
      .filter((w) => w.value === value)
      .map((w) => w.pattern.re);
    return srcs.length ? `(?:${srcs.join("|")})` : "(?!)";
  };
  return {
    view,
    furniture: new RegExp(`^\\s*(?:\\d{1,3}|[ivxlc]{1,6})\\s*$|${furniture}|${contents}`, "i"),
    abbreviated: new RegExp(`\\b${usePiece(view, W, "abbreviation")}\\.$`),
    date: new RegExp(
      `(?<![A-Za-z0-9])(?:(?<d1>\\d{1,2})[ \\t]+(?<m1>${mon})\\.?[ \\t]+(?<y1>\\d{4}|\\d{2})|(?<m2>${mon})\\.?[ \\t]+(?<d2>\\d{1,2}),?[ \\t]+(?<y2>\\d{4})|(?<m3>\\d{1,2})/(?<d3>\\d{1,2})/(?<y3>\\d{4}|\\d{2}))(?![A-Za-z0-9])`,
      "gi",
    ),
    placeholder: new RegExp(
      `(?<![A-Za-z0-9])(?:${blank("any")}|${blank("day")}|\\d{1,2})[ \\t]+(?:${blank("any")}|${blank("month")}|[A-Za-z]{3,9})\\.?[ \\t]+(?:${blank("any")}|${blank("year")}|\\d{2,4})(?![A-Za-z0-9])`,
    ),
    blank: new RegExp(`\\b(?:${blank("any")}|${blank("month")}|${blank("day")}|${blank("year")})\\b`),
  };
}

export const HEADER_FIELDS: readonly HeaderField[] = Object.freeze([
  "type",
  "number",
  "title",
  "effective",
  "supersedes",
  "reference",
  "coordinator",
  "review_due",
  "revision_cycle",
]);
const DATE_FIELDS = new Set<string>(["effective", "review_due"]);
// The fields an out-of-sample measure read right for fewer than 90% of the policies printing them: each is marked so
// a member checks it before relying on it.
export const BELOW_TARGET: readonly HeaderField[] = Object.freeze(["coordinator", "review_due", "revision_cycle"]);
const ONE_LINE = new Set<string>(["number", "revision_cycle"]);

// ---- the view's series ----

// The source of a pattern's named group, so a number can be found after the series' label as well as in a citation.
function groupSource(src: string, name: string): string | null {
  const at = src.indexOf(`(?<${name}>`);
  if (at < 0) return null;
  let depth = 0;
  for (let i = at; i < src.length; i++) {
    const c = src[i];
    if (c === "\\") {
      i++;
      continue;
    }
    if (c === "[") {
      const j = src.indexOf("]", i + 1);
      if (j < 0) return null;
      i = j;
      continue;
    }
    if (c === "(") depth++;
    else if (c === ")" && --depth === 0) return src.slice(at + name.length + 4, i);
  }
  return null;
}
const escapeRe = (s: string): string => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const compile = (src: string, flags: string): RegExp | null => {
  try {
    return new RegExp(src, flags);
  } catch {
    return null;
  }
};

type NormalPart =
  string | { readonly group?: unknown; readonly upper?: unknown; readonly unpad?: unknown; readonly default?: unknown };

export interface Series {
  readonly key: string;
  readonly series: string;
  readonly issuer: string;
  readonly label: RegExp;
  readonly labelText: string;
  readonly numberOnly: RegExp | null;
  readonly number: RegExp | null;
  readonly cite: RegExp | null;
  readonly normal: readonly NormalPart[] | null;
}

/** The policy series the view names: each with its label as printed at the head of a document, its number's form and
 *  its citation pattern. A standard's designation is cited inside a header, never the series it names. */
export function policySeries(view: View): Series[] {
  const out: Series[] = [];
  // The label a series' number may be printed after.
  const numberLabel = usePiece(view, W, "number_label");
  for (const s of list(view, "standard_sources")) {
    const sr = s.series as { label?: unknown; key?: unknown } | undefined;
    if (s.kind !== "policy" || !sr || typeof sr !== "object" || typeof sr.label !== "string" || !sr.label.trim())
      continue;
    if (typeof s.key !== "string" || typeof sr.key !== "string") continue;
    const citeP = s.cite as { re?: unknown; flags?: unknown } | undefined;
    const cite = citeP && typeof citeP.re === "string" ? (citeP as { re: string; flags?: unknown }) : null;
    const flags = String(cite?.flags ?? "").replace(/[^iu]/g, "");
    const numSrc = cite ? groupSource(cite.re, "number") : null;
    const words = sr.label.trim().split(/\s+/).map(escapeRe);
    // One line, or the label's words each opening a line, with what a column layout prints beside them in between.
    const label = compile(
      `^[ \\t]*(?:${words.join("[ \\t]+")}|${words.join("(?:[ \\t]+[^\\n]*)?\\n[ \\t]*")})(?![A-Za-z])`,
      "gim",
    );
    const number = numSrc
      ? compile(
          `^[ \\t:.,#–—-]*${numberLabel}?[ \\t:#]*\\n?[ \\t]*(${numSrc})(?![A-Za-z0-9])`,
          `i${flags.replace("i", "")}`,
        )
      : null;
    if (!label) continue;
    out.push({
      key: `${s.key}.${sr.key}`,
      series: sr.key,
      issuer: s.key,
      label,
      labelText: sr.label,
      numberOnly: numSrc ? compile(`^(?<number>${numSrc})$`, flags) : null,
      number,
      cite: cite ? compile(cite.re, `${flags}g`) : null,
      normal: Array.isArray(s.normal) ? (s.normal as NormalPart[]) : null,
    });
  }
  return out;
}

// A number's normal form from the series' parts over the match's groups; with none, the number as matched.
function normalOf(parts: readonly NormalPart[] | null, m: RegExpExecArray): string {
  const number = m.groups?.number ?? "";
  if (!parts || !parts.length) return number;
  let out = "";
  for (const part of parts) {
    if (typeof part === "string") {
      out += part;
      continue;
    }
    if (!part || (typeof part.group !== "number" && typeof part.group !== "string")) continue;
    let g = typeof part.group === "number" ? m[part.group] : m.groups?.[part.group];
    if (g == null) g = typeof part.default === "string" ? part.default : "";
    if (part.unpad) g = g.replace(/^0+(?=.)/, "");
    if (part.upper) g = g.toUpperCase();
    out += g;
  }
  return out || number;
}

export interface HeaderLabel {
  readonly field: HeaderField;
  readonly re: RegExp;
}

/** The header labels the view gives, by field. */
export function headerLabels(view: View): HeaderLabel[] {
  const out: HeaderLabel[] = [];
  for (const e of vocabulary(view, "policy_headers")) {
    if (!HEADER_FIELDS.includes(e.field as HeaderField)) continue;
    const re = vocabRegex(e.pattern, (src) => `(?<![A-Za-z0-9(])(?:${src})(?![A-Za-z0-9])[ \\t]*:?`, "gm");
    if (re) out.push({ field: e.field as HeaderField, re });
  }
  return out;
}

// ---- the lines ----

interface RawLine {
  readonly start: number;
  readonly end: number;
  readonly text: string;
}

function linesOf(raw: string): RawLine[] {
  const out: RawLine[] = [];
  let at = 0;
  for (const text of raw.split("\n")) {
    out.push({ start: at, end: at + text.length, text });
    at += text.length + 1;
  }
  return out;
}
const OUTLINE = /^\s*(?:[IVXL]{1,6}|[A-Z]|\d{1,2}|[a-z])[.)][ \t]+\S/;
// Body text: a line of prose, eight words or more and mostly lower case, as no header value is printed.
const isBody = (t: string): boolean => {
  const words = t.trim().split(/\s+/);
  const letters = t.replace(/[^A-Za-z]/g, "");
  return words.length >= 8 && letters.length >= 30 && t.replace(/[^a-z]/g, "").length / letters.length >= 0.7;
};
export const caps = (t: string): boolean => {
  const letters = t.replace(/[^A-Za-z]/g, "");
  return letters.length >= 4 && t.replace(/[^A-Z]/g, "").length / letters.length >= 0.85;
};

// ---- the dates ----

// A date with blanks left in it ("XX XX 21", "DD MMM YY"): a placeholder, kept as written.
const isPlaceholder = (hw: HeaderWords, t: string): boolean => hw.placeholder.test(t) && hw.blank.test(t);

// A month's number from its name or abbreviation in the view's language, or 0.
function monthOf(view: View, name: string): number {
  for (const kind of ["months", "month_abbreviations"] as const)
    for (const w of languageEntries(view, kind))
      if (typeof w.value === "number" && vocabRegex(w.pattern, (x) => `^(?:${x})$`, "i")?.test(name)) return w.value;
  return 0;
}

/** A whole calendar date read off a text, or null. A two-digit year 00–49 is the 2000s and 50–99 the 1900s, which the
 *  measured headers (1981 to 2024) bear out. */
export function readDate(hw: HeaderWords, text: string): { date: string; index: number; text: string } | null {
  hw.date.lastIndex = 0;
  const m = hw.date.exec(String(text ?? ""));
  if (!m) return null;
  const g = m.groups ?? {};
  const y = g.y1 ?? g.y2 ?? g.y3 ?? "";
  const mname = g.m1 ?? g.m2;
  const month = mname ? monthOf(hw.view, mname) : Number(g.m3);
  const day = Number(g.d1 ?? g.d2 ?? g.d3);
  const year = y.length === 4 ? Number(y) : Number(y) + (Number(y) < 50 ? 2000 : 1900);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (!(month >= 1 && month <= 12) || probe.getUTCDate() !== day || probe.getUTCMonth() !== month - 1) return null;
  return {
    date: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    index: m.index,
    text: m[0],
  };
}

// ---- the header ----

const tidy = (s: string): string =>
  String(s ?? "")
    .replace(/[ \t]*\n[ \t]*/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s:–—-]+|[\s:;,]+$/g, "");

type Value = { -readonly [K in keyof PolicyHeaderValue]: PolicyHeaderValue[K] };

// A span of the raw text as a field, as written, trimmed of space and the label's colon.
function field(raw: string, start: number, end: number, locate: Locate): Value | null {
  let s = start;
  let e = end;
  while (s < e && /[\s:]/.test(raw[s] ?? "")) s++;
  while (e > s && /[\s:;,]/.test(raw[e - 1] ?? "")) e--;
  if (e <= s) return null;
  return { text: tidy(raw.slice(s, e)), start: s, end: e, source: locate(s) ?? null };
}

interface Anchor {
  readonly series: Series;
  readonly start: number;
  readonly end: number;
  readonly number: { start: number; end: number; text: string } | null;
}

// Where a header may be anchored: each line opening with a series' label, with its number where the series prints it
// beside the label; the earliest first, one with a number first where two begin together.
function anchors(raw: string, series: readonly Series[], labels: readonly HeaderLabel[]): Anchor[] {
  const out: Anchor[] = [];
  for (const s of series) {
    s.label.lastIndex = 0;
    for (const m of raw.matchAll(s.label)) {
      // A label opening a line of prose is the body naming its own kind, not the header.
      const lineEnd = raw.indexOf("\n", m.index + m[0].length);
      if (isBody(raw.slice(m.index, lineEnd < 0 ? raw.length : lineEnd))) continue;
      const after = raw.slice(m.index + m[0].length, m.index + m[0].length + 80);
      const n = s.number ? s.number.exec(after) : null;
      const nText = n?.[1];
      const number =
        n && nText !== undefined
          ? (() => {
              const start = m.index + m[0].length + n.index + n[0].indexOf(nText);
              return { start, end: start + nText.length, text: nText };
            })()
          : null;
      const hit: Anchor = {
        series: s,
        start: m.index + (m[0].length - m[0].trimStart().length),
        end: m.index + m[0].length,
        number,
      };
      // A header prints its labels around its series' name: one within the next few lines, else this is a citation.
      const from = number ? number.end : hit.end;
      let stop = from;
      for (let k = 0; k < 6 && stop >= 0; k++) stop = raw.indexOf("\n", stop + 1);
      const near = raw.slice(m.index, stop < 0 ? raw.length : stop);
      if (
        !labels.some((l) => {
          l.re.lastIndex = 0;
          return l.re.test(near);
        })
      )
        continue;
      out.push(hit);
    }
  }
  return out.sort((x, y) => x.start - y.start || (y.number ? 1 : 0) - (x.number ? 1 : 0));
}

// Where the block begins: the anchor's line and the lines a boxed layout prints above it, back to the first line that
// ends a sentence or reads as prose, so a revision memorandum's own fields are never the order's.
function blockStart(hw: HeaderWords, lines: readonly RawLine[], offset: number): number {
  let i = lines.findIndex((l) => offset >= l.start && offset <= l.end);
  if (i < 0) return 0;
  let k = 0;
  while (i > 0 && k < 12) {
    const t = (lines[i - 1] as RawLine).text.trim();
    if (t && (isBody(t) || (/\.\s*$/.test(t) && !hw.abbreviated.test(t)) || t.split(/\s+/).length > 12)) break;
    i--;
    k++;
  }
  return (lines[i] as RawLine).start;
}

export type HeaderReading =
  { readonly header: PolicyHeader; readonly why: null } | { readonly header: null; readonly why: HeaderWhy };

/** The header block of a policy, or none and why. Where the same series and number anchor again further on and that
 *  block reads more fields, it is that one: a revision memorandum's running header prints the order's name above the
 *  order's own header. */
export function readHeader(view: View, raw: string, locate: Locate = () => null): HeaderReading {
  const text = String(raw ?? "");
  const series = policySeries(view);
  const labels = headerLabels(view);
  if (!series.length && !labels.length) return { header: null, why: "no_series_or_labels" };
  const all = anchors(text, series, labels);
  const first = all[0] ?? null;
  const hw = headerWords(view);
  let best = readAt(hw, text, labels, first, locate);
  const fields = (r: HeaderReading): number => (r.header ? HEADER_FIELDS.length - r.header.missing.length : -1);
  for (const a of all.slice(1)) {
    if (!first || a.series !== first.series || !a.number || !first.number || a.number.text !== first.number.text)
      continue;
    const r = readAt(hw, text, labels, a, locate);
    if (fields(r) > fields(best)) best = r;
  }
  return best;
}

// The lines from `lo` (a line's start) to the end of the line holding `hi`.
function linesBetween(raw: string, lo: number, hi: number): { lines: RawLine[]; full: boolean } {
  const nl = hi >= raw.length ? -1 : raw.indexOf("\n", hi);
  const stop = nl < 0 ? raw.length : nl;
  const out: RawLine[] = [];
  let at = lo;
  for (const t of raw.slice(lo, stop).split("\n")) {
    out.push({ start: at, end: at + t.length, text: t });
    at += t.length + 1;
  }
  return { lines: out, full: nl < 0 };
}
const REGION = 1 << 16;
// How far into a text a first label is looked for when no series anchors one, and how far past its anchor a block
// runs: a header stands on the first page.
export const HEADER_SCAN = 1 << 14;
export const HEADER_BLOCK = 1 << 16;

// The block read from one anchor (or, with none, from the first label), from the lines around it, widened until the
// reading stays inside them, so a large text is never cut into a list of all its lines.
function readAt(
  hw: HeaderWords,
  raw: string,
  labels: readonly HeaderLabel[],
  a: Anchor | null,
  locate: Locate,
): HeaderReading {
  if (!a) return readAtLines(hw, raw, labels, null, locate, null, true).result;
  let lo = a.start > 0 ? raw.lastIndexOf("\n", a.start - 1) + 1 : 0;
  for (let k = 0; k < 14 && lo > 0; k++) lo = lo - 1 > 0 ? raw.lastIndexOf("\n", lo - 2) + 1 : 0;
  for (let hi = a.start + REGION; ; hi *= 2) {
    const { lines, full } = linesBetween(raw, lo, hi);
    const r = readAtLines(hw, raw, labels, a, locate, lines, full);
    if (full || !r.exhausted) return r.result;
  }
}

type Header = { -readonly [K in keyof PolicyHeader]: PolicyHeader[K] } & Partial<Record<HeaderField, Value>>;

function readAtLines(
  hw: HeaderWords,
  raw: string,
  labels: readonly HeaderLabel[],
  a: Anchor | null,
  locate: Locate,
  given: RawLine[] | null,
  full: boolean,
): { exhausted: boolean; result: HeaderReading } {
  let exhausted = false;
  const from = a && given ? blockStart(hw, given, a.start) : 0;
  // With no anchor the first label is looked for only in the first HEADER_SCAN characters.
  let firstLabel: number | null = null;
  if (!a) {
    const head = raw.length > HEADER_SCAN ? raw.slice(0, HEADER_SCAN) : raw;
    for (const l of labels) {
      l.re.lastIndex = from;
      const m = l.re.exec(head);
      if (m && (firstLabel === null || m.index < firstLabel)) firstLabel = m.index;
    }
  }
  const after = a ? (a.number ? a.number.end : a.end) : firstLabel;
  if (after === null)
    return { exhausted, result: { header: null, why: raw.length > HEADER_SCAN ? "no_block_in_scan" : "no_block" } };
  const lines = given ?? linesOf(raw);
  let end = raw.length;
  let endLine = lines.length;
  let stopped = false;
  let blockCut = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i] as RawLine;
    if (l.start <= after) continue;
    if (l.start - after > HEADER_BLOCK) {
      end = l.start;
      endLine = i;
      stopped = true;
      blockCut = true;
      break;
    }
    if (
      hw.furniture.test(l.text) ||
      OUTLINE.test(l.text) ||
      (isBody(l.text) &&
        !labels.some((x) => {
          x.re.lastIndex = 0;
          const m = x.re.exec(l.text);
          return m && m.index <= l.text.length - l.text.trimStart().length;
        }))
    ) {
      end = l.start;
      endLine = i;
      stopped = true;
      break;
    }
  }
  if (!full && !stopped) exhausted = true;

  // Every label printed in the block, the longest first where two begin together, never two overlapping; the anchor
  // and its number are boundaries too.
  const hits: { field: HeaderField; start: number; end: number }[] = [];
  const block = raw.slice(from, end);
  for (const l of labels) {
    l.re.lastIndex = 0;
    for (const m of block.matchAll(l.re))
      hits.push({ field: l.field, start: from + m.index, end: from + m.index + m[0].length });
  }
  hits.sort((x, y) => x.start - y.start || y.end - y.start - (x.end - x.start));
  const taken: typeof hits = [];
  for (const h of hits) if (!taken.some((t) => h.start < t.end && t.start < h.end)) taken.push(h);
  const bounds = taken.map((t) => t.start);
  if (a) {
    bounds.push(a.start);
    if (a.number) bounds.push(a.number.start);
  }
  bounds.sort((x, y) => x - y);
  const nextBound = (at: number): number => {
    for (const b of bounds) if (b >= at) return b;
    return end;
  };

  const header: Partial<Record<HeaderField, Value>> = {};
  const why: Partial<Record<HeaderField, HeaderFieldWhy>> = {};
  const usedDates = new Set<number>();
  const spans = taken.map((t) => ({ ...t, vEnd: Math.min(nextBound(t.end), end) }));
  for (const s of spans) {
    // A label of the type bounds the fields beside it; the type itself is the series the anchor names.
    if (s.field === "type" || header[s.field]) continue;
    let vEnd = s.vEnd;
    if (ONE_LINE.has(s.field)) {
      const rest = raw.slice(s.end);
      const nl = raw.indexOf(
        "\n",
        raw.slice(s.end, vEnd).trim() ? s.end + (rest.length - rest.trimStart().length) : s.end,
      );
      if (nl >= 0 && nl < vEnd) vEnd = nl;
    }
    if (DATE_FIELDS.has(s.field)) {
      const beside = field(raw, s.end, vEnd, locate);
      if (beside && !readDate(hw, beside.text) && isPlaceholder(hw, beside.text)) {
        header[s.field] = { ...beside, date: null, why: "placeholder_date" };
        continue;
      }
      // Beside its label; else, as a boxed layout prints it, below labels that are not dates, to the next date label.
      let d = readDate(hw, raw.slice(s.end, vEnd));
      const base = s.end;
      if (!d) {
        const nextDateLabel = spans.find((o) => o !== s && o.start >= s.end && DATE_FIELDS.has(o.field));
        d = readDate(hw, raw.slice(s.end, nextDateLabel ? nextDateLabel.start : end));
      }
      if (d && !usedDates.has(base + d.index)) {
        const start = base + d.index;
        usedDates.add(start);
        header[s.field] = {
          text: d.text,
          date: d.date,
          start,
          end: start + d.text.length,
          source: locate(start) ?? null,
        };
        continue;
      }
      why[s.field] = beside ? "no_date_beside" : "nothing_beside";
      continue;
    }
    // A value beside its label ends at its line where the next line is set in capitals and the value is not: that line
    // is the order's own name under the block. The title is excepted.
    if (s.field !== "title") {
      const nl = raw.indexOf("\n", s.end);
      const own = nl < 0 ? "" : raw.slice(s.end, nl);
      if (nl >= 0 && nl < vEnd && own.trim() && !caps(own)) {
        const nn = raw.indexOf("\n", nl + 1);
        const next = raw.slice(nl + 1, nn < 0 ? raw.length : nn);
        if (caps(next)) vEnd = nl;
      }
    }
    const f = field(raw, s.end, vEnd, locate);
    if (f) header[s.field] = f;
    else why[s.field] = "nothing_beside";
  }

  // The series and number: the anchor's.
  if (a) {
    header.type = {
      text: tidy(raw.slice(a.start, a.end)),
      key: a.series.key,
      series: a.series.series,
      start: a.start,
      end: a.end,
      source: locate(a.start) ?? null,
    };
    if (a.number)
      header.number = {
        text: a.number.text,
        start: a.number.start,
        end: a.number.end,
        source: locate(a.number.start) ?? null,
      };
  }
  // A number is the series' only where the series reads it.
  const num = header.number;
  if (num && a) {
    const m = a.series.numberOnly ? a.series.numberOnly.exec(num.text.trim()) : null;
    if (!m) {
      why.number = "number_form";
      delete header.number;
    } else num.normal = normalOf(a.series.normal, m);
  }

  // The title: beside the number ("K-03: USE OF FORCE"), else the order's own name in capitals under the block, else
  // the title label's value.
  let inline = false;
  if (a?.number) {
    const lineEnd = raw.indexOf("\n", a.number.end);
    const rest = raw.slice(a.number.end, lineEnd < 0 ? raw.length : lineEnd);
    const m = /^[ \t]*:[ \t]*(\S.*)$/.exec(rest);
    const value = m?.[1];
    if (value !== undefined) {
      const start = a.number.end + rest.indexOf(value);
      let stop = lineEnd < 0 ? raw.length : lineEnd;
      for (const l of lines) {
        if (l.start <= stop) continue;
        if (
          l.start >= end ||
          taken.some((t) => t.start >= l.start && t.start <= l.start + (l.text.length - l.text.trimStart().length))
        )
          break;
        stop = l.end;
      }
      const f = field(raw, start, stop, locate);
      if (f) {
        header.title = f;
        inline = true;
      }
    }
  }
  if (!inline) {
    let i = endLine;
    while (i < lines.length && (hw.furniture.test((lines[i] as RawLine).text) || !(lines[i] as RawLine).text.trim()))
      i++;
    if (!full && i >= lines.length - 1) exhausted = true;
    const li = lines[i];
    if (li && !OUTLINE.test(li.text) && caps(li.text)) {
      let j = i;
      while (
        j + 1 < lines.length &&
        caps((lines[j + 1] as RawLine).text) &&
        !OUTLINE.test((lines[j + 1] as RawLine).text) &&
        !hw.furniture.test((lines[j + 1] as RawLine).text)
      )
        j++;
      if (!full && j + 1 >= lines.length - 1) exhausted = true;
      const f = field(raw, li.start, (lines[j] as RawLine).end, locate);
      if (f) header.title = f;
    }
  }
  // A title label's value ending in the order's own name in capitals: the title is that name.
  const t0 = header.title;
  if (t0 && !inline) {
    const inTitle = lines.filter((l) => l.start >= t0.start && l.end <= t0.end && l.text.trim());
    let k = inTitle.length;
    while (k > 0 && caps((inTitle[k - 1] as RawLine).text)) k--;
    if (k > 0 && k < inTitle.length) {
      const f = field(raw, (inTitle[k] as RawLine).start, (inTitle[inTitle.length - 1] as RawLine).end, locate);
      if (f) header.title = f;
    }
  }
  // A footnote's mark printed against a title's last word.
  const t1 = header.title;
  if (t1 && /[a-z]\d{1,2}$/.test(t1.text)) {
    const cut = (/\d{1,2}$/.exec(t1.text)?.[0] ?? "").length;
    header.title = { ...t1, text: t1.text.slice(0, -cut), end: t1.end - cut };
  }
  // The dates a boxed layout prints beside a title, taken out.
  const t2 = header.title;
  if (t2?.text) {
    const d = readDate(hw, t2.text);
    if (d && d.index > 0 && d.index + d.text.length >= t2.text.length - 1) t2.text = tidy(t2.text.slice(0, d.index));
  }

  for (const f of BELOW_TARGET) {
    const v = header[f];
    if (v) v.measured = "below_target";
  }
  const missing = HEADER_FIELDS.filter((f) => !header[f]);
  for (const f of missing) if (!why[f]) why[f] = f === "type" ? "no_series_named" : "no_label";
  const out: Header = {
    ...header,
    missing,
    missingWhy: why,
    start: from,
    end,
    ...(blockCut ? { blockCut: true as const } : {}),
  };
  return { exhausted, result: { header: out, why: null } };
}

/** Whether any line opens with a series' label of the view's, with header labels near it. */
export function headerAnchored(view: View, raw: string): boolean {
  return anchors(String(raw ?? ""), policySeries(view), headerLabels(view)).length > 0;
}
