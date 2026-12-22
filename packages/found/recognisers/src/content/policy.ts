// The readings of a policy, one item of a numbered series a body or organization issues: its header, its outline
// sections, definitions, applicability, responsible parties and timeframes. Which series exist, how each is labeled and
// numbered and the labels a header prints are the active profiles'; outline numbering, page furniture, date shapes and
// the English words of applicability, a responsibility table and a period are place-free. Nothing here says whether a
// provision is required, recommended, allowed or discretionary: a member confirms a force on the document's own words.

import type { View } from "@civicsmith/found-jurisdictions";
import type {
  Applicability,
  Definition,
  Locate,
  PolicyReadings,
  Responsibility,
  ResponsibilityUnread,
  Section,
  Timeframe,
  TimeframeUnits,
  UnplacedWhy,
} from "../../contract.ts";
import { textDigest } from "../sha256.ts";
import { caps, readHeader } from "./policy-header.ts";
import { readDefinitions } from "./sections.ts";
import { type Line, lineIndex } from "./windows.ts";

const indentOf = (l: Line): number => l.text.length - l.text.trimStart().length;
const FURNITURE = /^\s*(?:Page\s+\d+\s+of\s+\d+|\d{1,3})\s*$/i;
const OUTLINE_LINE = /^\s*(?:[IVX]{1,5}|[A-Z]|\d{1,2}|[a-z])[.)]\s+\S/;
const DOT_LEADERS = /\.{4,}/;
const PAGE_NUMBER_END = /\s\d{1,3}\s*$/;
// A contents entry: dot leaders, or a heading with no lower-case letter ending in its page number; linear in the line.
function isTocLine(t: string): boolean {
  if (DOT_LEADERS.test(t)) return true;
  const m = PAGE_NUMBER_END.exec(t);
  if (!m) return false;
  const head = t.slice(0, m.index);
  return !/[a-z]/.test(head) && /[A-Z]/.test(head);
}

// ---- the outline sections ----

const ROMAN = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
  "XIII",
  "XIV",
  "XV",
  "XVI",
  "XVII",
  "XVIII",
  "XIX",
  "XX",
];
const nextLetter = (v: string): string | null =>
  /^[A-Ya-y]$/.test(v) ? String.fromCharCode(v.charCodeAt(0) + 1) : null;

interface OutlineKind {
  readonly kind: string;
  readonly re: RegExp;
  readonly first: string | null;
  readonly next: ((v: string) => string | null) | null;
}

// The outline marker kinds in the order an outline nests them (I., A., 1., a., 1)).
const KINDS: readonly OutlineKind[] = [
  {
    kind: "roman",
    re: /^([IVX]{1,5})\.[ \t]+(\S.*)?$/,
    first: "I",
    next: (v) => {
      const i = ROMAN.indexOf(v);
      return i >= 0 && i + 1 < ROMAN.length ? (ROMAN[i + 1] ?? null) : null;
    },
  },
  { kind: "upper", re: /^([A-Z])\.[ \t]+(\S.*)?$/, first: "A", next: nextLetter },
  // "A - 1." numbers an item under its lettered part.
  { kind: "dashed", re: /^([A-Z])[ \t]*[-–][ \t]*(\d{1,2})\.[ \t]+(\S.*)?$/, first: null, next: null },
  { kind: "numeral", re: /^(\d{1,2})\.[ \t]+(\S.*)?$/, first: "1", next: (v) => String(Number(v) + 1) },
  { kind: "lower", re: /^([a-z])\.[ \t]+(\S.*)?$/, first: "a", next: nextLetter },
  { kind: "paren", re: /^\(?(\d{1,2})\)[ \t]+(\S.*)?$/, first: "1", next: (v) => String(Number(v) + 1) },
];

function order(k: OutlineKind, a: string, b: string): boolean {
  if (!k.next) return false;
  for (let v = k.next(a), i = 0; v !== null && i < 40; v = k.next(v), i++) if (v === b) return true;
  return false;
}

type MutableSection = { -readonly [K in keyof Section]: Section[K] };

/** The sections of a policy's text after its header: outline headings in document order. A marker is read only where
 *  it continues its level's sequence or opens a new level at its first value. */
export function readOutline(
  raw: string,
  from: number,
  skip: readonly { start: number; end: number }[],
  locate: Locate,
): Section[] {
  const lines = lineIndex(raw);
  const out: MutableSection[] = [];
  const open: { kind: string; rank: number; value: string; entry: MutableSection }[] = [];
  const close = (depth: number, at: number): void => {
    while (open.length > depth) {
      const o = open.pop();
      if (o) o.entry.end = at;
    }
  };
  for (let li = 0; li < lines.length; li++) {
    const l = lines.at(li);
    if (l.start < from || FURNITURE.test(l.text) || skip.some((s) => l.start >= s.start && l.start < s.end)) continue;
    const t = l.text.trim();
    if (isTocLine(t)) continue;
    // A contents entry wrapped onto a second line, which carries its page number.
    if (li + 1 < lines.length && isTocLine(lines.at(li + 1).text.trim()) && caps(t)) continue;
    const hits: { rank: number; k: OutlineKind; m: RegExpExecArray }[] = [];
    for (const [rank, k] of KINDS.entries()) {
      const m = k.re.exec(t);
      if (m) hits.push({ rank, k, m });
    }
    let placed: { depth: number; kind: string; rank: number; value: string; rest: string | undefined } | null = null;
    // "A - 1." under the open lettered part it names.
    for (const { rank, k, m } of hits) {
      if (k.kind !== "dashed") continue;
      const d = open.findIndex((o) => o.kind === "upper" && o.value === m[1]);
      if (d >= 0) placed = { depth: d + 1, kind: k.kind, rank, value: m[2] ?? "", rest: m[3] };
    }
    // A sibling continuing an open level's sequence, deepest first.
    for (let d = open.length - 1; d >= 0 && !placed; d--)
      for (const { rank, k, m } of hits) {
        const o = open[d];
        if (!placed && o && k.kind !== "dashed" && o.kind === k.kind && k.next?.(o.value) === m[1])
          placed = { depth: d, kind: k.kind, rank, value: m[1] ?? "", rest: m[2] };
      }
    // Else a new level at its first value, under the levels an outline ranks above it. A heading set in capitals may
    // open a level, or follow its open sibling, at another value: a part printed alone.
    for (const { rank, k, m } of hits) {
      if (placed || k.kind === "dashed") break;
      let d = open.findIndex((o) => o.rank >= rank);
      if (d < 0) d = open.length;
      const heading = m[2] ? m[2].trim() : "";
      const capsHeading =
        heading.length >= 4 &&
        heading.replace(/[^A-Z]/g, "").length / Math.max(1, heading.replace(/[^A-Za-z]/g, "").length) >= 0.85;
      const od = open[d];
      const sameOpen = od && od.kind === k.kind ? od : null;
      const value = m[1] ?? "";
      if (value === k.first && (!sameOpen || capsHeading)) placed = { depth: d, kind: k.kind, rank, value, rest: m[2] };
      else if (capsHeading && (!sameOpen || order(k, sameOpen.value, value)))
        placed = { depth: d, kind: k.kind, rank, value, rest: m[2] };
    }
    if (!placed) continue;
    const at = l.start + indentOf(l);
    close(placed.depth, at);
    const parent = placed.depth ? open[placed.depth - 1]?.entry : null;
    const path = parent ? [...parent.path, placed.value] : [placed.value];
    const entry: MutableSection = {
      path,
      number: path.join("."),
      heading: placed.rest ? placed.rest.trim().slice(0, 300) : null,
      start: at,
      end: raw.length,
      source: locate(at) ?? null,
    };
    out.push(entry);
    open.push({ kind: placed.kind, rank: placed.rank, value: placed.value, entry });
  }
  close(0, raw.length);
  return out;
}

function holder(sections: readonly Section[], offset: number): Section | null {
  let best: Section | null = null;
  for (const s of sections)
    if (offset >= s.start && offset < s.end && (!best || s.path.length > best.path.length)) best = s;
  return best;
}
const unplaced = (sections: readonly Section[]): UnplacedWhy =>
  sections.length ? "before_first_heading" : "text_not_divided";
function placed<T extends { start: number }>(
  sections: readonly Section[],
  item: T,
): T & { section: readonly string[] | null; why?: UnplacedWhy } {
  const s = holder(sections, item.start);
  return s ? { ...item, section: s.path } : { ...item, section: null, why: unplaced(sections) };
}

// ---- definitions ----

const DEFINITIONS_HEADING = /^definitions?\b/i;
/** The definitional voice, and each entry of a section headed as definitions, its term the entry's heading up to the
 *  dash or colon opening its meaning. A term given twice gives two. */
export function readPolicyDefinitions(raw: string, sections: readonly Section[], locate: Locate): Definition[] {
  const out: Definition[] = readDefinitions(raw, sections, locate);
  for (const s of sections) {
    if (!s.heading || !DEFINITIONS_HEADING.test(s.heading)) continue;
    for (const c of sections) {
      if (c.path.length !== s.path.length + 1 || c.path.slice(0, -1).join("/") !== s.path.join("/") || !c.heading)
        continue;
      const term = (c.heading.split(/\s+[-–—]\s+|:\s|\s*[-–—]\s*(?=[A-Z])/)[0] ?? "").replace(/[.:]+$/, "").trim();
      if (!term || term.length > 100) continue;
      if (out.some((d) => d.start >= c.start && d.start < c.end && d.term.toLowerCase() === term.toLowerCase()))
        continue;
      out.push({ term, start: c.start, end: c.end, source: c.source, section: c.path });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

// ---- applicability ----

const APPLIES_HEADING = /^(?:applicability|scope|eligibility)\b/i;
const APPLIES =
  /\b(?:this\s+(?:order|policy|instruction|directive|special\s+order|general\s+order|procedure|bulletin|regulation|administrative\s+instruction)\s+(?:shall\s+)?appl(?:y|ies)\s+to|appl(?:y|ies)\s+to\s+all|(?:is|are)\s+applicable\s+to|shall\s+apply\s+to)\b/gi;

function sentenceAround(raw: string, at: number, endAt: number): { start: number; end: number } {
  let start = at;
  while (start > 0 && !/[.;:]\s/.test(raw.slice(start - 2, start)) && raw[start - 1] !== "\n") start--;
  // Back over a line break inside a sentence: the previous line did not end it and is not a heading.
  const prevLine = (p: number): string => raw.slice(raw.lastIndexOf("\n", p - 2) + 1, p - 1);
  while (
    start > 0 &&
    raw[start - 1] === "\n" &&
    !/[.;:]\s*$/.test(prevLine(start)) &&
    !OUTLINE_LINE.test(prevLine(start)) &&
    !caps(prevLine(start))
  ) {
    start = raw.lastIndexOf("\n", start - 2) + 1;
    const stop = raw.slice(start, at).search(/[.;:]\s(?=\S)/);
    if (stop >= 0) {
      start += stop + 2;
      break;
    }
  }
  while (start < at && /\s/.test(raw[start] ?? "")) start++;
  const m = /[.;](?=\s|$)/.exec(raw.slice(endAt));
  const end = m ? endAt + m.index + 1 : raw.length;
  return { start, end };
}

/** Each passage stating to whom or what the policy applies: a section headed so, and each sentence in the applying
 *  voice; an extent, never resolved to an office, unit or person. */
export function readApplicability(
  raw: string,
  sections: readonly Section[],
  from: number,
  locate: Locate,
): Applicability[] {
  const out: Applicability[] = [];
  for (const s of sections)
    if (s.heading && APPLIES_HEADING.test(s.heading))
      out.push(placed(sections, { start: s.start, end: s.end, source: s.source }));
  APPLIES.lastIndex = 0;
  for (const m of raw.matchAll(APPLIES)) {
    if (m.index < from) continue;
    const { start, end } = sentenceAround(raw, m.index, m.index + m[0].length);
    if (out.some((x) => start >= x.start && start < x.end)) continue;
    out.push(placed(sections, { start, end, source: locate(start) ?? null }));
  }
  return out.sort((a, b) => a.start - b.start);
}

// ---- responsibilities ----

const TABLE_HEAD = /^\s*Responsible\s+Part(?:y|ies)\s*(?:\/|\s)\s*Actions?\s*$/i;
const STEP = /^(.*?)(?:^|\s)(\d{1,2})\.[ \t]+(\S.*)$/;

interface Row {
  party: string;
  step: string;
  start: number;
  aStart: number;
  lastEnd: number;
  end?: number;
}

/** The rows of each two-column responsible-party and action table, in order. Where an action does not end before the
 *  next party's numbering starts again, the columns cannot be told apart and the table is listed unread, never split
 *  by guess. */
export function readResponsibilities(
  raw: string,
  sections: readonly Section[],
  from: number,
  locate: Locate,
): { rows: Responsibility[]; unread: ResponsibilityUnread[]; extents: { start: number; end: number }[] } {
  const lines = lineIndex(raw);
  const rows: Responsibility[] = [];
  const unread: ResponsibilityUnread[] = [];
  const extents: { start: number; end: number }[] = [];
  const tables: { i: number; head: Line; stop: number }[] = [];
  for (let i = 0; i < lines.length; i++) {
    const head = lines.at(i);
    if (head.start < from || !TABLE_HEAD.test(head.text)) continue;
    const sec = holder(sections, head.start);
    // The table runs to the end of its section, or to the next roman outline heading.
    let stop = sec ? sec.end : raw.length;
    for (let j = i + 1; j < lines.length && lines.start(j) < stop; j++)
      if (/^\s*[IVX]{1,5}\.\s+\S/.test(lines.at(j).text)) {
        stop = lines.start(j);
        break;
      }
    tables.push({ i, head, stop });
  }
  // A line printed three times or more that ends no sentence is a running header or footer, never a party; only the
  // lines a table holds can be one, so only those are counted.
  const recurs = new Map<string, number>();
  if (tables.length) {
    for (const { i, stop } of tables)
      for (let j = i + 1; j < lines.length && lines.start(j) < stop; j++) {
        const l = lines.at(j);
        const t = l.text.trim();
        if (t && !FURNITURE.test(l.text)) recurs.set(t, 0);
      }
    for (let j = 0; j < lines.length; j++) {
      const t = lines.at(j).text.trim();
      const n = recurs.get(t);
      if (n !== undefined) recurs.set(t, n + 1);
    }
  }
  for (const { i, head, stop } of tables) {
    const table: Row[] = [];
    let party: { text: string; start: number } | null = null;
    let pending: Line[] = [];
    let cur: Row | null = null;
    let ok = true;
    let why: ResponsibilityUnread["why"] | null = null;
    let expect = 1;
    const finish = (): void => {
      if (cur) {
        cur.end = cur.lastEnd;
        table.push(cur);
        cur = null;
      }
    };
    const ends = (r: Row): boolean => /[.;:]\s*$/.test(raw.slice(r.start, r.lastEnd));
    for (let j = i + 1; j < lines.length && lines.start(j) < stop; j++) {
      const l = lines.at(j);
      if (
        !l.text.trim() ||
        FURNITURE.test(l.text) ||
        ((recurs.get(l.text.trim()) ?? 0) >= 3 && !/[.;:]\s*$/.test(l.text))
      )
        continue;
      let m: string[] | null = STEP.exec(l.text.trim());
      // Only a first action is printed beside its party; any other number opens its line.
      if (m && (m[1] ?? "").trim() && Number(m[2]) !== 1) m = null;
      // Beside a first action, the party is what follows the last sentence the line ends; the text before continues the
      // previous action.
      let carried = 0;
      if (m && (m[1] ?? "").trim()) {
        const m1 = m[1] ?? "";
        const cut = m1.search(/[.;:]\s+(?=\S)(?!.*[.;:]\s+\S)/);
        if (cut >= 0) {
          carried = cut + 1;
          m = [m[0] ?? "", m1.slice(cut + 1), m[2] ?? "", m[3] ?? ""];
        }
        if ((m[1] ?? "").trim().split(/\s+/).length > 8) m = null;
      }
      const n = m ? Number(m[2]) : null;
      // A step a little past the one expected is still the table's next: a footer printed into a line can hide one.
      if (
        m &&
        n !== null &&
        ((n >= expect && n <= expect + 2 && n > 1 && cur) ||
          (n === 1 && ((m[1] ?? "").trim() || pending.length || cur)))
      ) {
        const m1 = m[1] ?? "";
        const m2 = m[2] ?? "";
        if (n === 1) {
          const inline = m1.trim();
          // The party's name: the short lines just above, after the last that ends a sentence.
          let k = pending.length;
          if (!inline)
            while (
              k > 0 &&
              !/[.;:]\s*$/.test((pending[k - 1] as Line).text) &&
              (pending[k - 1] as Line).text.trim().split(/\s+/).length <= 8
            )
              k--;
          const c: Row | null = cur;
          if (c && k > 0) c.lastEnd = (pending[k - 1] as Line).end;
          if (c && carried) c.lastEnd = l.start + indentOf(l) + carried;
          pending = inline ? [] : pending.slice(k);
          if (!inline && !pending.length) {
            ok = false;
            why = "no_party_numbering";
            break;
          }
          if (c && !inline && !ends(c)) {
            ok = false;
            why = "action_unbounded";
            break;
          }
          finish();
          const p0 = pending[0];
          const pStart = p0 ? p0.start + indentOf(p0) : l.start + indentOf(l);
          const pEnd = inline
            ? l.start + indentOf(l) + l.text.trim().indexOf(m1) + m1.trimEnd().length
            : (pending[pending.length - 1] as Line).end;
          party = { text: raw.slice(pStart, pEnd).replace(/\s+/g, " ").trim(), start: pStart };
          pending = [];
          expect = 1;
        } else {
          // Lines between two numbered actions continue the first.
          const c: Row | null = cur;
          if (c && pending.length) c.lastEnd = (pending[pending.length - 1] as Line).end;
          pending = [];
          finish();
        }
        const aStart = l.start + indentOf(l) + l.text.trim().indexOf(`${m2}.`, m1.length ? m1.length : 0);
        const p = party as { text: string; start: number } | null;
        cur = {
          party: p ? p.text : "",
          step: m2,
          start: m1.trim() && n === 1 && p ? p.start : aStart,
          aStart,
          lastEnd: l.end,
        };
        expect = n + 1;
        continue;
      }
      const c: Row | null = cur;
      if (c && !ends(c)) {
        c.lastEnd = l.end;
        continue;
      }
      if (!c && !party) {
        pending.push(l);
        continue;
      }
      // After an action that ended: its continuation's next sentence or the next party's name.
      pending.push(l);
    }
    const c: Row | null = cur;
    if (ok && c && pending.length) {
      c.lastEnd = (pending[pending.length - 1] as Line).end;
      pending = [];
    }
    finish();
    const start = head.start + indentOf(head);
    extents.push({ start, end: stop });
    if (!ok || !table.length) {
      unread.push(
        placed(sections, {
          start,
          end: stop,
          source: locate(start) ?? null,
          why: why ?? "table_no_action",
        }) as ResponsibilityUnread,
      );
      continue;
    }
    for (const r of table) {
      const end = r.end ?? r.lastEnd;
      const action = raw
        .slice(r.aStart, end)
        .replace(/^\d{1,2}\.\s*/, "")
        .replace(/\s+/g, " ")
        .trim();
      rows.push(
        placed(sections, {
          party: r.party,
          action,
          step: r.step,
          start: r.start,
          end,
          source: locate(r.start) ?? null,
        }),
      );
    }
  }
  return { rows, unread, extents };
}

// ---- timeframes ----

const WORDS: Readonly<Record<string, number>> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  fifteen: 15,
  twenty: 20,
  thirty: 30,
  forty: 40,
  "forty-five": 45,
  sixty: 60,
  ninety: 90,
};
const AMOUNT = `(?:\\d{1,4}|${Object.keys(WORDS).join("|")})(?:[ \\t]*\\(\\d{1,4}\\))?`;
const UNIT = "(?:minutes?|hours?|(?:calendar|business|working)[ \\t]+days?|days?|weeks?|months?|years?)";
const TIMEFRAME = new RegExp(
  `\\b(?:(?:within|no[ \\t]+later[ \\t]+than|not[ \\t]+later[ \\t]+than|no[ \\t]+more[ \\t]+than|not[ \\t]+to[ \\t]+exceed|at[ \\t]+least|every|prior[ \\t]+to|in[ \\t]+excess[ \\t]+of)[ \\t]+)?(?:the[ \\t]+)?(?<amount>${AMOUNT})[ \\t-]*(?<unit>${UNIT})\\b|\\b(?<every>annually|semi-annually|biannually|quarterly|monthly|weekly|daily|biennially)\\b`,
  "gi",
);
const unitsOf = (u: string): TimeframeUnits | null => {
  const s = u.toLowerCase().replace(/\s+/g, " ");
  if (/business|working/.test(s)) return "business_days";
  for (const k of ["minute", "hour", "day", "week", "month", "year"] as const) if (s.includes(k)) return `${k}s`;
  return null;
};

/** Each passage stating a period or a time limit; `amount` and `units` only where the text states them plainly. A
 *  reading, never a deadline. */
export function readTimeframes(raw: string, sections: readonly Section[], from: number, locate: Locate): Timeframe[] {
  const out: Timeframe[] = [];
  TIMEFRAME.lastIndex = 0;
  for (const m of raw.matchAll(TIMEFRAME)) {
    if (m.index < from) continue;
    const t: { -readonly [K in keyof Timeframe]?: Timeframe[K] } & {
      text: string;
      start: number;
      end: number;
      source: Timeframe["source"];
    } = {
      text: m[0].replace(/\s+/g, " "),
      start: m.index,
      end: m.index + m[0].length,
      source: locate(m.index) ?? null,
    };
    const amountText = m.groups?.amount;
    if (amountText) {
      const a = amountText.toLowerCase();
      const digits = /\((\d{1,4})\)/.exec(a) ?? /^(\d{1,4})/.exec(a);
      const amount = digits ? Number(digits[1]) : WORDS[a.trim()];
      if (amount !== undefined && Number.isFinite(amount)) t.amount = amount;
      const units = unitsOf(m.groups?.unit ?? "");
      if (units && t.amount !== undefined) t.units = units;
    }
    out.push(placed(sections, t) as Timeframe);
  }
  return out;
}

// ---- all of them ----

/** The policy readings of a text. */
export function readPolicy(view: View, raw: string, locate: Locate = () => null): PolicyReadings {
  const h = readHeader(view, raw, locate);
  const from = h.header ? h.header.end : 0;
  const resp0 = readResponsibilities(raw, [], from, locate);
  const sections = readOutline(raw, from, resp0.extents, locate);
  const responsibilities = readResponsibilities(raw, sections, from, locate);
  const definitions = readPolicyDefinitions(raw, sections, locate).filter((d) => d.start >= from);
  const applicability = readApplicability(raw, sections, from, locate);
  const timeframes = readTimeframes(raw, sections, from, locate);
  const digests: Record<string, string> = {};
  for (const s of sections) digests[s.path.join("/")] = textDigest(raw, s.start, s.end);
  const unplacedCount = (l: readonly { section: readonly string[] | null }[]): number =>
    l.filter((x) => x.section === null).length;
  return {
    header: h.header,
    headerWhy: h.why,
    sections,
    sectionsWhy: sections.length ? null : "no_outline",
    sectionDigests: digests,
    definitions,
    applicability,
    responsibilities: responsibilities.rows,
    responsibilitiesUnread: responsibilities.unread,
    timeframes,
    counts: {
      sections: sections.length,
      definitions: definitions.length,
      definitionsUnplaced: unplacedCount(definitions),
      applicability: applicability.length,
      applicabilityUnplaced: unplacedCount(applicability),
      responsibilities: responsibilities.rows.length,
      responsibilitiesUnplaced: unplacedCount(responsibilities.rows),
      timeframes: timeframes.length,
      timeframesUnplaced: unplacedCount(timeframes),
      responsibilitiesUnread: responsibilities.unread.length,
    },
  };
}
