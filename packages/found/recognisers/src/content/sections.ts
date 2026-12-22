// The structure of an instrument or a code section: its sections (paths, headings and extents), and the passages that
// define a term or except something. A code's section numbers, the characters dividing their parts and the order of
// its subsection markers are the jurisdiction's, from the view, and so are the words of its legal drafting (`law_words`):
// the word a section heading opens with, an instrument's own `SECTION n.` headings, and the definitional and exceptive
// voices; the words joining a chain of terms and the abbreviations a sentence does not end after are its language's. A
// text no heading divides gives no sections and says why,
// never one section standing for the whole; a passage no section holds is listed with no section, never dropped.

import type { View } from "@civicsmith/found-jurisdictions";
import type { Definition, Exception, LawForm, Locate, Section, SectionsWhy, UnplacedWhy } from "../../contract.ts";
import { languagePiece, usePiece, useRegex, vocabulary } from "./vocab.ts";
import { type LineIndex, lineIndex, spend } from "./windows.ts";

// The view's words of legal drafting.
const W = "law_words";
const escapeClass = (s: string): string => String(s).replace(/[\\\]^-]/g, "\\$&");
const piece = (re: string): string =>
  String(re)
    .replace(/^\^/, "")
    .replace(/(?<!\\)\$$/, "");
const compile = (src: string, flags: string): RegExp | null => {
  try {
    return new RegExp(src, flags);
  } catch {
    return null;
  }
};
const ownFlags = (p: { flags?: unknown } | undefined): string => String(p?.flags ?? "").replace(/[^iu]/g, "");

const ROMAN = [
  "i",
  "ii",
  "iii",
  "iv",
  "v",
  "vi",
  "vii",
  "viii",
  "ix",
  "x",
  "xi",
  "xii",
  "xiii",
  "xiv",
  "xv",
  "xvi",
  "xvii",
  "xviii",
  "xix",
  "xx",
];
const nextLetter = (v: string): string | null =>
  v.length === 1 && v !== "z" && v !== "Z" ? String.fromCharCode(v.charCodeAt(0) + 1) : null;

interface MarkerKind {
  readonly re: RegExp;
  readonly first: readonly string[];
  next(v: string): string | null;
}

// The subsection marker kinds a profile may name, each as the marker opens a line. A letter's case is its level's own.
const MARKERS: Readonly<Record<string, MarkerKind>> = {
  letter: { re: /^([A-Za-z])\.(?=\s|$)/, first: ["A", "a"], next: nextLetter },
  numeral: { re: /^(\d{1,3})\.(?=\s|$)/, first: ["1"], next: (v) => String(Number(v) + 1) },
  paren_letter: { re: /^\(([A-Za-z])\)(?=\s|$)/, first: ["A", "a"], next: nextLetter },
  paren_numeral: { re: /^\((\d{1,3})\)(?=\s|$)/, first: ["1"], next: (v) => String(Number(v) + 1) },
  roman: {
    re: /^\(?([ivx]{1,5})[.)](?=\s|$)/,
    first: ["i"],
    next: (v) => {
      const i = ROMAN.indexOf(v);
      return i >= 0 && i + 1 < ROMAN.length ? (ROMAN[i + 1] ?? null) : null;
    },
  },
};
const marker = (name: string | undefined): MarkerKind => MARKERS[name ?? ""] ?? (MARKERS.letter as MarkerKind);

export interface CodeForm {
  readonly key: string;
  readonly label: string;
  readonly heading: RegExp;
  readonly cite: RegExp;
  readonly split: RegExp | null;
  readonly markers: readonly string[];
}

/** The codes the view names with a section-number form: each with its heading recognizer, the separators its number
 *  divides on, its subsection marker order, and a recognizer for a citation of one of its sections. */
export function codeForms(view: View): CodeForm[] {
  const out: CodeForm[] = [];
  for (const c of vocabulary(view, "codes")) {
    const s = c.sections as
      | { number?: { re?: unknown; flags?: unknown }; separators?: unknown; markers?: unknown }
      | undefined;
    if (!s || typeof s !== "object" || !s.number || typeof s.number.re !== "string" || !s.number.re) continue;
    if (typeof c.key !== "string" || !c.key) continue;
    const num = piece(s.number.re);
    const flags = ownFlags(s.number);
    // A heading: the number opening a line, optionally after the words a code is cited by, then a title (required).
    const heading = compile(
      `^[ \\t]*(?:${usePiece(view, W, "section_mark")}[ \\t]*)?(?<num>${num})(?![0-9A-Za-z])\\.?[ \\t]*(?:[-–—:][ \\t]*)?(?<rest>\\S.*)$`,
      flags,
    );
    const cite = compile(`(?<![0-9A-Za-z.])(?:${num})(?![0-9A-Za-z])`, `${flags}g`);
    if (!heading || !cite) continue;
    const seps = typeof s.separators === "string" && s.separators ? s.separators : "";
    const markers = (Array.isArray(s.markers) ? s.markers : []).filter(
      (m): m is string => typeof m === "string" && Object.hasOwn(MARKERS, m),
    );
    out.push({
      key: c.key,
      label: typeof c.label === "string" && c.label ? c.label : c.key,
      heading,
      cite,
      split: seps ? new RegExp(`[${escapeClass(seps)}]+`) : null,
      markers,
    });
  }
  return out;
}

/** A title as printed after a heading's number: to its own full stop, or the line's end. `stopped` requires the stop,
 *  as every measured code heading ends its title with one where a street address does not. */
function titleOf(rest: string | undefined, stopped = false): string | null {
  const t = String(rest ?? "").trim();
  const stop = t.search(/\.(?=\s|$)/);
  if (stopped && stop < 0) return null;
  const title = (stop >= 0 ? t.slice(0, stop) : t).trim();
  return /^[A-Z"“'‘(]/.test(title) && /[A-Za-z]{2}/.test(title) ? title.slice(0, 300) : null;
}

/** Two section paths in a code's order: part by part, numerically where both parts are numbers, else as text. */
function comparePaths(a: readonly string[], b: readonly string[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i];
    const y = b[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const nx = /^\d+/.exec(x);
    const ny = /^\d+/.exec(y);
    if (nx && ny && Number(nx[0]) !== Number(ny[0])) return Number(nx[0]) - Number(ny[0]);
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

interface Head {
  readonly start: number;
  readonly li: number;
  readonly number: string;
  readonly heading: string | null;
  readonly form: CodeForm | null;
  readonly path: readonly string[];
  entry?: MutableSection;
}

type MutableSection = { -readonly [K in keyof Section]: Section[K] };

// A code's headings in document order. One document is of one code, and a code is printed in its own order: a heading
// numbered before the one above it is a citation or a list line.
function codeHeadings(lines: LineIndex, forms: readonly CodeForm[]): Head[] {
  const out: Head[] = [];
  for (let li = 0; li < lines.length; li++) {
    const l = lines.at(li);
    const first = out[0];
    for (const f of first?.form ? [first.form] : forms) {
      const m = f.heading.exec(l.text);
      if (!m) continue;
      const title = titleOf(m.groups?.rest, true);
      if (!title) continue;
      const number = m.groups?.num ?? "";
      const path = f.split ? number.split(f.split).filter(Boolean) : [number];
      const last = out[out.length - 1];
      if (last && comparePaths(path, last.path) <= 0) break;
      out.push({
        start: l.start + (l.text.length - l.text.trimStart().length),
        li,
        number,
        heading: title,
        form: f,
        path,
      });
      break;
    }
  }
  return out;
}

// An instrument's own `SECTION n.` headings, read only in sequence from 1, by the view's words for them.
function instrumentHeadings(lines: LineIndex, view: View): Head[] {
  const out: Head[] = [];
  let expect = 1;
  const re = new RegExp(
    `^[ \\t]*${usePiece(view, W, "instrument_section")}[ \\t]+(\\d{1,3})[A-Z]?[ \\t]*\\.[ \\t]*(.*)$`,
  );
  for (let li = 0; li < lines.length; li++) {
    const l = lines.at(li);
    const m = re.exec(l.text);
    if (!m || Number(m[1]) !== expect) continue;
    expect++;
    const n = m[1] ?? "";
    out.push({
      start: l.start + (l.text.length - l.text.trimStart().length),
      li,
      number: n,
      heading: titleOf(m[2]),
      form: null,
      path: [n],
    });
  }
  return out;
}

// The subsections of one code section, from its marker lines, in the order the code's markers nest. A marker is read
// only where it continues its sequence or opens the next level at its first value, so prose opening with "3." is not one.
function subsections(
  lines: LineIndex,
  sec: Head,
  end: number,
  form: CodeForm | null,
  locate: Locate,
): MutableSection[] {
  const out: MutableSection[] = [];
  if (!form || !form.markers.length || !sec.entry) return out;
  const open: { level: number; value: string; entry: MutableSection }[] = [];
  const close = (depth: number, at: number): void => {
    while (open.length > depth) {
      const o = open.pop();
      if (o) o.entry.end = at;
    }
  };
  for (let li = sec.li + 1; li < lines.length && lines.start(li) < end; li++) {
    const l = lines.at(li);
    const t = l.text.trimStart();
    const at = l.start + (l.text.length - t.length);
    let placed: { depth: number; level: number; value: string } | null = null;
    // A sibling at this level or an ancestor's, deepest first.
    for (let d = open.length - 1; d >= 0 && !placed; d--) {
      const o = open[d];
      if (!o) continue;
      const k = marker(form.markers[o.level]);
      const m = k.re.exec(t);
      if (m && m[1] === k.next(o.value)) placed = { depth: d, level: o.level, value: m[1] ?? "" };
    }
    // Else a child of the deepest open level at its first value; with nothing open, only the code's first two levels
    // open (a first `i.` at the top of a section is a list in its prose).
    const deepest = open.length ? form.markers.length : Math.min(2, form.markers.length);
    const top = open[open.length - 1];
    for (let level = top ? top.level + 1 : 0; !placed && level < deepest; level++) {
      const k = marker(form.markers[level]);
      const m = k.re.exec(t);
      if (m && k.first.includes(m[1] ?? "")) placed = { depth: open.length, level, value: m[1] ?? "" };
    }
    // A marker alone on its line that continues no sequence still opens a subsection under the nearest open one of a
    // shallower level (measured: `D.`, then `a.` to `f.`, then `2.` with no `1.`; the `2.` is D's).
    if (!placed && /^\S+$/.test(t.trim())) {
      for (let level = 0; !placed && level < form.markers.length; level++) {
        const m = marker(form.markers[level]).re.exec(t);
        if (!m) continue;
        let depth = 0;
        while (depth < open.length && (open[depth]?.level ?? 0) < level) depth++;
        if (depth > 0) placed = { depth, level, value: m[1] ?? "" };
      }
    }
    if (!placed) continue;
    close(placed.depth, at);
    const parent = open[open.length - 1]?.entry ?? sec.entry;
    const entry: MutableSection = {
      path: [...parent.path, placed.value],
      number: `${parent.number}(${placed.value})`,
      heading: null,
      start: at,
      end,
      source: locate(at) ?? null,
    };
    out.push(entry);
    open.push({ level: placed.level, value: placed.value, entry });
  }
  close(0, end);
  return out;
}

/** The code headings of a text: how many, whether the first non-blank line is one, and the label of the code. */
export function codeHeadingsIn(raw: string, view: View): { count: number; first: boolean; label: string | null } {
  const s = String(raw ?? "");
  spend(s.length);
  const forms = codeForms(view);
  let count = 0;
  let firstForm: CodeForm | null = null;
  let lastPath: string[] = [];
  let firstHeadAt = -1;
  let firstLineAt = -1;
  for (let start = 0; ; ) {
    const nl = s.indexOf("\n", start);
    const text = s.slice(start, nl < 0 ? s.length : nl);
    if (firstLineAt < 0 && text.trim().length) firstLineAt = start;
    const candidates: readonly CodeForm[] = count && firstForm ? [firstForm] : forms;
    for (const f of candidates) {
      const m = f.heading.exec(text);
      if (!m) continue;
      const title = titleOf(m.groups?.rest, true);
      if (!title) continue;
      const num = m.groups?.num ?? "";
      const path = f.split ? num.split(f.split).filter(Boolean) : [num];
      if (count && comparePaths(path, lastPath) <= 0) break;
      if (!count) {
        firstForm = f;
        firstHeadAt = start;
      }
      count++;
      lastPath = path;
      break;
    }
    if (nl < 0) break;
    start = nl + 1;
  }
  return {
    count,
    first: !!(firstLineAt >= 0 && count && firstHeadAt === firstLineAt),
    label: count && firstForm ? firstForm.label : null,
  };
}

/** The sections of the text with each extent, or none and why. */
export function readSections(
  raw: string,
  form: LawForm | null,
  view: View,
  locate: Locate,
): { sections: Section[]; sectionsWhy: SectionsWhy | null } {
  const lines = lineIndex(raw);
  const forms = codeForms(view);
  const heads =
    form === "code" ? codeHeadings(lines, forms) : form === "instrument" ? instrumentHeadings(lines, view) : [];
  if (!heads.length) {
    const why: SectionsWhy =
      form === "code"
        ? forms.length
          ? "no_code_heading"
          : "no_code_forms"
        : form === "instrument"
          ? "no_instrument_heading"
          : forms.length
            ? "neither_form"
            : "neither_form_no_code_forms";
    return { sections: [], sectionsWhy: why };
  }
  const sections: Section[] = [];
  heads.forEach((h, i) => {
    const end = heads[i + 1]?.start ?? raw.length;
    h.entry = {
      path: h.path,
      number: h.number,
      heading: h.heading,
      start: h.start,
      end,
      source: locate(h.start) ?? null,
    };
    sections.push(h.entry);
    for (const s of subsections(lines, h, end, h.form, locate)) sections.push(s);
  });
  return { sections, sectionsWhy: null };
}

// The deepest section whose extent holds an offset, by looking through every section.
function holder(sections: readonly Section[], offset: number): Section | null {
  let best: Section | null = null;
  for (const s of sections)
    if (offset >= s.start && offset < s.end && (!best || s.path.length > best.path.length)) best = s;
  return best;
}

/** `holder` for many offsets over the same sections, in work that does not grow with the number of sections: sections
 *  nest, so the deepest holding an offset is the last to start at or before it, or one holding that one's start. */
export function holderOf(sections: readonly Section[]): (offset: number) => Section | null {
  const n = sections.length;
  const parent = new Int32Array(n);
  const open: number[] = [];
  for (let i = 0; i < n; i++) {
    const si = sections[i] as Section;
    if (i && si.start < (sections[i - 1] as Section).start) return (offset) => holder(sections, offset);
    while (open.length && (sections[open[open.length - 1] as number] as Section).end <= si.start) open.pop();
    parent[i] = open.length ? (open[open.length - 1] as number) : -1;
    open.push(i);
  }
  return (offset) => {
    let lo = 0;
    let hi = n - 1;
    let at = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if ((sections[mid] as Section).start <= offset) {
        at = mid;
        lo = mid + 1;
      } else hi = mid - 1;
    }
    while (at >= 0 && !(offset < (sections[at] as Section).end)) at = parent[at] ?? -1;
    return at >= 0 ? (sections[at] ?? null) : null;
  };
}

export const unplacedWhy = (sections: readonly Section[]): UnplacedWhy =>
  sections.length ? "before_first_heading" : "text_not_divided";

// ---- the definitions ----

// The definitional voice: a quoted term and the verbs that define it, or "as used in this <part>" before it.
const Q_OPEN = "[\"“‘']";
const Q_CLOSE = "[\"”’']";
const TERM = `${Q_OPEN}[^"“”‘’'\\n]{1,120}?${Q_CLOSE}`;
// The two voices and the gates a line must pass for each, built from the view's words: the verbs that define, "as used
// in this" and the parts of a law it names, the words naming a term, and the words joining a chain of terms.
interface Voices {
  readonly defines: RegExp;
  readonly definesGate: RegExp;
  readonly asUsed: RegExp;
  readonly asUsedGate: RegExp;
}
function voicesOf(view: View): Voices | null {
  const verbs = usePiece(view, W, "defines");
  const asUsed = usePiece(view, W, "as_used");
  if (verbs === "(?!)" && asUsed === "(?!)") return null;
  const joins = languagePiece(view, "conjunctions");
  return {
    defines: new RegExp(
      `(?<chain>(?:${TERM}[ \\t]*(?:,[ \\t]*)?${joins}?[ \\t]+)*)${TERM}[ \\t]*,?[ \\t]*(?:${asUsed}[ \\t]+\\w+[ \\t]*,[ \\t]*)?${verbs}\\b`,
      "g",
    ),
    definesGate: new RegExp(verbs),
    asUsed: new RegExp(
      `\\b${asUsed}[ \\t]+${usePiece(view, W, "defined_part")}[ \\t]*,?[ \\t]*(?:${usePiece(view, W, "term_word")}[ \\t]+)?(?<chain>)${TERM}`,
      "gi",
    ),
    asUsedGate: new RegExp(asUsed, "i"),
  };
}
const TERMS = new RegExp(`${Q_OPEN}([^"“”‘’'\\n]{1,120}?)${Q_CLOSE}`, "g");
const LAST_TERM = new RegExp(`${Q_OPEN}[^"“”‘’']*${Q_CLOSE}$`);
const MARKER_LINE = /^\s*\(?[A-Za-z0-9]{1,4}[.)]\s*$/;

// The bounds of the line holding an offset, found again only when the offset leaves it.
function lineFinder(raw: string): (at: number) => [number, number] {
  let from = -1;
  let to = -1;
  return (at) => {
    if (at < from || at > to) {
      from = at > 0 ? raw.lastIndexOf("\n", at - 1) + 1 : 0;
      const nl = raw.indexOf("\n", from);
      to = nl < 0 ? raw.length : nl;
    }
    return [from, to];
  };
}

// Where a definitional passage ends: its paragraph's end, or past the list a paragraph ending in a colon introduces.
function passageEnd(raw: string, from: number, lineOf: (at: number) => [number, number]): number {
  if (from > raw.length) return raw.length;
  const lineEndAt = (at: number): number => {
    const nl = raw.indexOf("\n", at);
    return nl < 0 ? raw.length : nl;
  };
  const [lineStart, first] = lineOf(from);
  let end = first;
  let last = end;
  while (last > lineStart && /\s/.test(raw[last - 1] ?? "")) last--;
  if (!(last > lineStart && raw[last - 1] === ":")) return end;
  let afterMarker = false;
  while (end < raw.length) {
    const next = lineEndAt(end + 1);
    if (MARKER_LINE.test(raw.slice(end + 1, next))) {
      afterMarker = true;
      end = next;
      continue;
    }
    if (!afterMarker) break;
    afterMarker = false;
    end = next;
  }
  return end;
}

// A line longer than this is read around the places its gate matches, so a chain of quoted words is not read again from
// each quote of a line whose verb is far from them.
const LONG_LINE = 3000;

// Each match of a voice, line by line, only on lines the gate admits; a long line only around its gate's matches.
function eachLineMatch(
  raw: string,
  re: RegExp,
  gate: RegExp,
  fn: (m: RegExpExecArray, index: number) => void,
  before = 1500,
  after = 80,
): void {
  const global = new RegExp(gate.source, gate.flags.includes("g") ? gate.flags : `${gate.flags}g`);
  for (let at = 0; ; ) {
    const nl = raw.indexOf("\n", at);
    const end = nl < 0 ? raw.length : nl;
    const line = raw.slice(at, end);
    if (end - at <= LONG_LINE) {
      if (line && gate.test(line)) {
        re.lastIndex = 0;
        for (let m = re.exec(line); m; m = re.exec(line)) {
          if (m[0].length === 0) re.lastIndex++;
          fn(m, m.index + at);
        }
      }
    } else {
      let done = 0;
      global.lastIndex = 0;
      for (let g = global.exec(line); g; g = global.exec(line)) {
        if (g[0].length === 0) global.lastIndex++;
        const from = Math.max(done, g.index - before);
        const to = Math.min(line.length, g.index + g[0].length + after);
        if (to <= done) continue;
        const part = line.slice(from, to);
        re.lastIndex = 0;
        for (let m = re.exec(part); m; m = re.exec(part)) {
          if (m[0].length === 0) re.lastIndex++;
          if (from + m.index < done) continue;
          fn(m, m.index + at + from);
          done = from + m.index + m[0].length;
        }
        done = Math.max(done, to);
      }
    }
    if (nl < 0) return;
    at = nl + 1;
  }
}

/** Every passage defining a term, in reading order, its end the end of its paragraph or the next definition in it; none
 *  where the view gives no definitional words. */
export function readDefinitions(raw: string, sections: readonly Section[], locate: Locate, view: View): Definition[] {
  spend(raw.length * 2);
  const hits: { start: number; at: number; term: string }[] = [];
  const v = voicesOf(view);
  const voices: readonly [RegExp, RegExp, number, number][] = v
    ? [
        [v.defines, v.definesGate, 1500, 80],
        [v.asUsed, v.asUsedGate, 20, 500],
      ]
    : [];
  for (const [re, gate, before, after] of voices) {
    eachLineMatch(
      raw,
      re,
      gate,
      (m, index) => {
        const whole = m[0];
        const tail = re === v?.asUsed ? whole.slice(whole.search(LAST_TERM)) : whole;
        const base = index + whole.length - tail.length;
        TERMS.lastIndex = 0;
        for (let t = TERMS.exec(tail); t; t = TERMS.exec(tail))
          hits.push({ start: base + t.index, at: index, term: (t[1] ?? "").trim() });
      },
      before,
      after,
    );
  }
  hits.sort((a, b) => a.start - b.start);
  const kept: typeof hits = [];
  for (const h of hits) if (!kept.length || kept[kept.length - 1]?.start !== h.start) kept.push(h);
  const passages: { at: number; start: number; terms: typeof hits }[] = [];
  for (const h of kept) {
    const p = passages[passages.length - 1];
    if (p && p.at === h.at) p.terms.push(h);
    else passages.push({ at: h.at, start: h.start, terms: [h] });
  }
  const out: Definition[] = [];
  const holderAt = holderOf(sections);
  const lineOf = lineFinder(raw);
  passages.forEach((p, i) => {
    let end = passageEnd(raw, p.start, lineOf);
    const next = passages[i + 1];
    if (next && next.start < end && next.start > p.start) end = next.start;
    const s = holderAt(p.start);
    for (const t of p.terms)
      out.push({
        term: t.term,
        start: t.start,
        end,
        source: locate(t.start) ?? null,
        section: s ? s.path : null,
        ...(s ? {} : { why: unplacedWhy(sections) }),
      });
  });
  return out;
}

// ---- the exceptions ----

// Where a sentence ends: a stop before a capital or the line's end, not after an abbreviation legal text cites by (the
// view's law words) or the language abbreviates, nor after an initial.
const abbreviationsOf = (view: View): RegExp =>
  new RegExp(`(?:\\b(?:${usePiece(view, W, "abbreviation")}|${languagePiece(view, "abbreviations")})|\\b[A-Z])$`);
const SPACE = /\s/;

// The sentence around each exceptive passage, passage after passage in text order. The stops are met once by a cursor
// along the line, and the end found for one passage is every earlier passage's end, so a line of 40,000 passages is read
// once and not 40,000 times.
function sentenceReader(raw: string, abbrev: RegExp): (at: number, endAt: number) => { start: number; end: number } {
  let ls = -1;
  let le = -1;
  let cursor = 0;
  let stopStart = 0;
  let tFrom = -1;
  let tTo = -1;
  let tEnd = -1;
  const tail = (j: number): boolean => abbrev.test(raw.slice(Math.max(ls, j - 8), j));
  return (at, endAt) => {
    if (at < ls || at > le || at < cursor) {
      ls = raw.lastIndexOf("\n", at - 1) + 1;
      const nl = raw.indexOf("\n", endAt);
      le = nl < 0 ? raw.length : nl;
      cursor = ls;
      stopStart = ls;
      tFrom = -1;
    }
    for (let j = cursor; j < at; j++) {
      const c = raw.charCodeAt(j);
      if (c !== 46 && c !== 59) continue;
      let k = j + 1;
      if (!(k < raw.length && SPACE.test(raw[k] ?? ""))) continue;
      while (k < raw.length && SPACE.test(raw[k] ?? "")) k++;
      if (k < raw.length && '"“('.includes(raw[k] ?? "")) k++;
      if (!(k < raw.length && raw.charCodeAt(k) >= 65 && raw.charCodeAt(k) <= 90)) continue;
      if (tail(j)) continue;
      stopStart = j + 1;
    }
    cursor = at;
    let start = stopStart;
    while (start < at && SPACE.test(raw[start] ?? "")) start++;
    if (!(tFrom >= 0 && endAt >= tFrom && endAt <= tTo)) {
      let stop = le;
      let end = le;
      for (let i = endAt; i < le; i++) {
        const c = raw.charCodeAt(i);
        if (c !== 46 && c !== 59) continue;
        if (!(i + 1 === le || SPACE.test(raw[i + 1] ?? ""))) continue;
        if (tail(i)) continue;
        stop = i;
        end = i + 1;
        break;
      }
      tFrom = endAt;
      tTo = stop;
      tEnd = end;
    }
    return { start, end: tEnd };
  };
}

/** Every passage that excepts, one per sentence, in reading order; `cites` the section numbers it names in the view's
 *  forms and, for an instrument, its own `Section n` references to its own sections. */
export function readExceptions(
  raw: string,
  sections: readonly Section[],
  form: LawForm | null,
  view: View,
  locate: Locate,
): Exception[] {
  spend(raw.length);
  const forms = codeForms(view);
  const own = new Set(form === "instrument" ? sections.filter((s) => s.path.length === 1).map((s) => s.number) : []);
  const out: Exception[] = [];
  const holderAt = holderOf(sections);
  const sentenceOf = sentenceReader(raw, abbreviationsOf(view));
  const starts = new Set<number>();
  const excepts = useRegex(view, W, "excepts", "g");
  const sectionRef = new RegExp(`\\b${usePiece(view, W, "section_ref")}[ \\t]+(\\d{1,3})\\b`, "g");
  for (let m = excepts?.exec(raw); excepts && m; m = excepts.exec(raw)) {
    const { start, end } = sentenceOf(m.index, m.index + m[0].length);
    if (starts.has(start)) continue;
    starts.add(start);
    const text = raw.slice(start, end);
    const cites: string[] = [];
    const hits: { at: number; n: string }[] = [];
    for (const f of forms) {
      f.cite.lastIndex = 0;
      for (let c = f.cite.exec(text); c; c = f.cite.exec(text)) hits.push({ at: c.index, n: c[0] });
    }
    if (own.size)
      for (const c of text.matchAll(sectionRef)) if (own.has(c[1] ?? "")) hits.push({ at: c.index, n: c[1] ?? "" });
    hits.sort((a, b) => a.at - b.at);
    for (const h of hits) if (!cites.includes(h.n)) cites.push(h.n);
    const s = holderAt(start);
    out.push({
      start,
      end,
      source: locate(start) ?? null,
      section: s ? s.path : null,
      cites,
      ...(s ? {} : { why: unplacedWhy(sections) }),
    });
  }
  return out;
}
