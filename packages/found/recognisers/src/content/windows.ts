// Bounded reading of a large text. The types' detects, parses and assessments read a text a line at a time, or in
// windows of its flattened form (every white-space run one space), and never build a whole-text copy; every answer is
// the one the whole-text reading gives. A window is a piece of the flattened text cut at the end of a white-space run,
// handed with `pad` flattened characters of what comes before and after, so a phrase crossing a cut is seen whole; a
// match belongs to the window its first character is in. A pattern here never matches more than `pad` characters.
//
// While a type's detect or parse runs, the characters each primitive walks are added to the call's work count, and a
// text no longer than the whole-classification bound is flattened once for all its passes. Both are held for the one
// synchronous call `counted` wraps and restored when it returns, so nothing here outlives the call.

import type { ContentType, Entity, SourceRef, TaggedPattern, WorkCount } from "../../contract.ts";
import { entity, readAgain } from "./entities.ts";
import { CLASSIFY_WHOLE_MAX_CHARS } from "./view.ts";
import { allMatches } from "./vocab.ts";

export const WINDOW_CHARS = 1 << 18;
export const WINDOW_PAD = 4096;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
let WORK: WorkCount | null = null;
let FLAT: { text: unknown; flat: string | null } | null = null;

/** Adds `n` characters to the work count of the call now running, if one is. */
export function spend(n: number): void {
  if (WORK !== null && n > 0) WORK.chars += n;
}

/** `type` with its detect and parse counting into `ctx.work`. A detect is charged at most once the window it is handed,
 *  however many passes it makes over it; a parse is charged every pass. */
export function counted(type: ContentType): ContentType {
  const out: { -readonly [K in keyof ContentType]: ContentType[K] } = { ...type };
  const detect = type.detect;
  out.detect = (ctx) => {
    const w = ctx.work;
    const counting = !!w && typeof w === "object" && typeof w.chars === "number";
    const prev = WORK;
    const prevFlat = FLAT;
    const mine = { chars: 0 };
    if (counting) WORK = mine;
    FLAT = { text: ctx.text, flat: null };
    try {
      return detect.call(type, ctx);
    } finally {
      WORK = prev;
      FLAT = prevFlat;
      if (counting && w) w.chars += Math.min(mine.chars, String(ctx.text ?? "").length);
    }
  };
  const parse = type.parse;
  if (parse)
    out.parse = (ctx) => {
      const w = ctx.work;
      const counting = !!w && typeof w === "object" && typeof w.chars === "number";
      const prev = WORK;
      const prevFlat = FLAT;
      if (counting && w) WORK = w;
      FLAT = { text: ctx.text, flat: null };
      try {
        return parse.call(type, ctx);
      } finally {
        WORK = prev;
        FLAT = prevFlat;
      }
    };
  return out;
}

const WS = /\s/;

function isSpace(c: number): boolean {
  return (
    c === 32 ||
    (c >= 9 && c <= 13) ||
    c === 160 ||
    c === 0x1680 ||
    (c >= 0x2000 && c <= 0x200a) ||
    c === 0x2028 ||
    c === 0x2029 ||
    c === 0x202f ||
    c === 0x205f ||
    c === 0x3000 ||
    c === 0xfeff
  );
}

// `text.slice(a, b).replace(/\s+/g, " ")` copied by hand through a small scratch array: a global replace over a text of
// many white-space runs holds every match while it builds the result.
function flatSlice(text: string, a: number, b: number): string {
  const scratch = new Uint16Array(8192);
  const parts: string[] = [];
  let k = 0;
  let space = false;
  for (let i = a; i < b; i++) {
    const c = text.charCodeAt(i);
    if (isSpace(c)) {
      if (space) continue;
      space = true;
      scratch[k++] = 32;
    } else {
      space = false;
      scratch[k++] = c;
    }
    if (k === scratch.length) {
      parts.push(String.fromCharCode(...scratch));
      k = 0;
    }
  }
  if (k) parts.push(String.fromCharCode(...scratch.subarray(0, k)));
  return parts.length === 1 ? (parts[0] ?? "") : parts.join("");
}

/** The flattened text, as one string: for a caller that needs it whole. */
export function flattenWhole(text: string): string {
  return flatSlice(text, 0, text.length);
}

// The pieces of the flattened text, each cut at the end of a white-space run.
function* flatPieces(text: string, chunk: number): Generator<string> {
  const n = text.length;
  let at = 0;
  while (at < n) {
    let cut = Math.min(n, at + chunk);
    if (cut < n && WS.test(text[cut - 1] ?? "")) while (cut < n && WS.test(text[cut] ?? "")) cut++;
    yield flatSlice(text, at, cut);
    at = cut;
  }
}

function flatOnce(text: unknown, chunk: number, pad: number): string | null {
  if (FLAT === null || chunk !== WINDOW_CHARS || pad !== WINDOW_PAD) return null;
  if (typeof text !== "string" || text !== FLAT.text || text.length > CLASSIFY_WHOLE_MAX_CHARS) return null;
  if (FLAT.flat === null) FLAT.flat = flatSlice(text, 0, text.length);
  return FLAT.flat;
}

export interface Cut {
  readonly chunk?: number;
  readonly pad?: number;
}

export interface FlatWindow {
  readonly buf: string;
  readonly from: number;
  readonly to: number;
  readonly base: number;
  readonly last: boolean;
}

/** The windows of the flattened text; `base` is the flat offset of `buf[0]`. */
export function* flatWindows(
  text: string,
  { chunk = WINDOW_CHARS, pad = WINDOW_PAD }: Cut = {},
): Generator<FlatWindow> {
  const whole = flatOnce(text, chunk, pad);
  if (whole !== null) {
    spend(whole.length);
    yield { buf: whole, from: 0, to: whole.length, base: 0, last: true };
    return;
  }
  const pieces = flatPieces(String(text ?? ""), chunk);
  const ahead: string[] = [];
  let aheadLen = 0;
  const pull = (): boolean => {
    const r = pieces.next();
    if (r.done) return false;
    ahead.push(r.value);
    aheadLen += r.value.length;
    return true;
  };
  let tail = "";
  let pos = 0;
  if (!pull()) return;
  while (ahead.length) {
    const cur = ahead.shift() ?? "";
    aheadLen -= cur.length;
    spend(cur.length);
    while (aheadLen < pad && pull());
    const last = ahead.length === 0;
    let head = "";
    for (let i = 0; i < ahead.length && head.length < pad; i++) head += (ahead[i] ?? "").slice(0, pad - head.length);
    yield { buf: tail + cur + head, from: tail.length, to: tail.length + cur.length, base: pos - tail.length, last };
    tail = cur.length >= pad ? cur.slice(-pad) : (tail + cur).slice(-pad);
    pos += cur.length;
  }
}

const globalOf = (re: RegExp): RegExp => new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`);

export interface FlatSpec {
  readonly re: RegExp;
  on(m: RegExpExecArray, abs: number, w: FlatWindow): boolean | undefined | void;
}

/** Scans the flattened text for several patterns in one pass; `on` is called for each match in order and returns true
 *  to stop that pattern. Matches starting before `fromAbs` are skipped. */
export function scanFlatMany(
  text: string,
  specs: readonly FlatSpec[],
  { fromAbs = 0, ...cut }: Cut & { readonly fromAbs?: number } = {},
): void {
  const st = specs.map((s) => ({ g: globalOf(s.re), on: s.on, carry: fromAbs, done: false }));
  for (const w of flatWindows(text, cut)) {
    let live = false;
    for (const s of st) {
      if (s.done) continue;
      live = true;
      s.g.lastIndex = Math.max(w.from, s.carry - w.base);
      for (let m = s.g.exec(w.buf); m !== null; m = s.g.exec(w.buf)) {
        if (m.index >= w.to) break;
        const abs = w.base + m.index;
        s.carry = abs + m[0].length;
        if (m[0].length === 0) s.g.lastIndex++;
        if (s.on(m, abs, w) === true) {
          s.done = true;
          break;
        }
      }
    }
    if (!live) break;
  }
}

export function flatHas(text: string, re: RegExp, cut?: Cut): boolean {
  let found = false;
  scanFlatMany(text, [{ re, on: () => (found = true) }], cut);
  return found;
}

/** How many matches the flattened text holds, counting no further than `upTo`. */
export function flatCount(text: string, re: RegExp, upTo = Number.POSITIVE_INFINITY, cut?: Cut): number {
  let n = 0;
  scanFlatMany(text, [{ re, on: () => ++n >= upTo }], cut);
  return n;
}

export interface FlatHit {
  readonly m: string[];
  readonly groups: Record<string, string | undefined> | null;
  readonly abs: number;
}

/** The first match in the flattened text, or null. */
export function flatFirst(text: string, re: RegExp, cut?: Cut): FlatHit | null {
  let hit: FlatHit | null = null;
  scanFlatMany(
    text,
    [
      {
        re,
        on: (m, abs) => {
          hit = { m: [...m].map((x) => x ?? ""), groups: m.groups ? { ...m.groups } : null, abs };
          return true;
        },
      },
    ],
    cut,
  );
  return hit;
}

/** The first `n` characters of the flattened text. */
export function flatPrefix(text: string, n: number): string {
  let out = "";
  for (const p of flatPieces(String(text ?? ""), Math.max(n, 1024))) {
    out += p;
    spend(p.length);
    if (out.length >= n) break;
  }
  return out.slice(0, n);
}

/** The matches `allMatches` would keep over the whole flattened text, one at a time; true from `each` stops. */
export function mergedHits<T>(
  text: string,
  tagged: readonly TaggedPattern<T>[],
  each: (hit: { m: RegExpExecArray; tag: T }, abs: number, w: FlatWindow) => boolean | undefined | void,
  cut?: Cut,
): boolean {
  let carry = 0;
  for (const w of flatWindows(text, cut)) {
    for (const hit of allMatches(tagged, w.buf)) {
      const abs = w.base + hit.m.index;
      if (abs < carry || hit.m.index < w.from) continue;
      if (hit.m.index >= w.to) break;
      carry = abs + hit.m[0].length;
      if (each(hit, abs, w) === true) return true;
    }
  }
  return false;
}

/** The matches `allMatches` would keep over the whole raw text, one at a time, `m.index` an offset into the text. */
export function rawMergedHits<T>(
  text: string,
  tagged: readonly TaggedPattern<T>[],
  each: (hit: { m: RegExpExecArray; tag: T }) => boolean | undefined | void,
  { chunk = WINDOW_CHARS, pad = WINDOW_PAD }: Cut = {},
): boolean {
  const s = String(text ?? "");
  let carry = 0;
  for (let from = 0; from < s.length; from += chunk) {
    const to = Math.min(s.length, from + chunk);
    const base = Math.max(0, from - pad);
    const buf = s.slice(base, Math.min(s.length, to + pad));
    spend(to - from);
    for (const hit of allMatches(tagged, buf)) {
      const abs = base + hit.m.index;
      if (abs < carry || abs < from) continue;
      if (abs >= to) break;
      hit.m.index = abs;
      carry = abs + hit.m[0].length;
      if (each(hit) === true) return true;
    }
  }
  return false;
}

// ---- the references ----

/** The most distinct references one reading keeps, and the most repeat sightings it records: past either, a sighting
 *  is counted and not kept, and the reading says so. */
export const REFERENCES_MAX = 20_000;
export const SIGHTINGS_MAX = 50_000;

export interface ReferencesCut {
  readonly referencesCut?: true;
  readonly referencesSkipped?: number;
  readonly referencesLimit?: number;
  readonly sightingsLimit?: number;
  readonly referencesWhy?: "references_cut";
}

/** The entities of a reading that cites references, one per key, in the order first met; a repeat is another
 *  occurrence. `locate` is asked only for a sighting that is kept. */
export function referenceBook(locate: (offset: number) => SourceRef | null): {
  readonly entities: Entity[];
  take(key: string, kind: string, label: string | null, facts: Entity["facts"], offset: number): void;
  state(): ReferencesCut;
} {
  const entities: Entity[] = [];
  const seen = new Map<string, Entity>();
  let sightings = 0;
  let skipped = 0;
  return {
    entities,
    take(key, kind, label, facts, offset) {
      const known = seen.get(key);
      if (known) {
        if (sightings >= SIGHTINGS_MAX) {
          skipped++;
          return;
        }
        sightings++;
        readAgain(known, locate(offset));
        return;
      }
      if (seen.size >= REFERENCES_MAX) {
        skipped++;
        return;
      }
      const e = entity(key, kind, label, facts, locate(offset));
      seen.set(key, e);
      entities.push(e);
    },
    state: () =>
      skipped
        ? {
            referencesCut: true,
            referencesSkipped: skipped,
            referencesLimit: REFERENCES_MAX,
            sightingsLimit: SIGHTINGS_MAX,
            referencesWhy: "references_cut",
          }
        : {},
  };
}

// ---- the lines ----

/** Calls `fn(line, offset, index)` for each line as `split(/\r?\n/)` gives them, without the list; true stops. */
export function eachLine(
  text: string,
  fn: (line: string, offset: number, index: number) => boolean | undefined | void,
  from = 0,
): boolean {
  const s = String(text ?? "");
  let start = from;
  let index = 0;
  for (;;) {
    const nl = s.indexOf("\n", start);
    const end = nl < 0 ? s.length : nl > start && s.charCodeAt(nl - 1) === 13 ? nl - 1 : nl;
    spend((nl < 0 ? s.length : nl + 1) - start);
    if (fn(s.slice(start, end), start, index++) === true) return true;
    if (nl < 0) return false;
    start = nl + 1;
  }
}

/** How many lines, trimmed, match `re`. */
export function countLines(text: string, re: RegExp): number {
  let n = 0;
  eachLine(text, (l) => {
    if (re.test(l.trim())) n++;
  });
  return n;
}

/** The first `n` non-blank lines, trimmed. */
export function firstLines(text: string, n: number): string[] {
  const out: string[] = [];
  eachLine(text, (l) => {
    const t = l.trim();
    if (t) out.push(t);
    return out.length >= n;
  });
  return out;
}

export interface LineTable {
  readonly length: number;
  start(i: number): number;
  /** The line trimmed, or "" past the ends. */
  get(i: number): string;
  raw(i: number): string;
}

/** The lines as `split(/\r?\n/)` gives them, held as offsets. */
export function lineTable(text: string): LineTable {
  const s = String(text ?? "");
  let starts = new Uint32Array(1024);
  let ends = new Uint32Array(1024);
  let n = 0;
  eachLine(s, (l, at) => {
    if (n === starts.length) {
      const a = new Uint32Array(n * 2);
      a.set(starts);
      starts = a;
      const e = new Uint32Array(n * 2);
      e.set(ends);
      ends = e;
    }
    starts[n] = at;
    ends[n] = at + l.length;
    n++;
  });
  return {
    length: n,
    start: (i) => starts[i] ?? 0,
    get: (i) => (i >= 0 && i < n ? s.slice(starts[i], ends[i]).trim() : ""),
    raw: (i) => (i >= 0 && i < n ? s.slice(starts[i], ends[i]) : ""),
  };
}

export interface Line {
  readonly start: number;
  readonly end: number;
  readonly text: string;
}

export interface LineIndex {
  readonly length: number;
  start(i: number): number;
  end(i: number): number;
  at(i: number): Line;
  lineOf(offset: number): number;
}

/** The lines as `split("\n")` gives them (a CR stays in its line), held as their start offsets. */
export function lineIndex(text: string): LineIndex {
  const s = String(text ?? "");
  spend(s.length);
  let starts = new Uint32Array(1024);
  let n = 0;
  for (let at = 0; ; ) {
    if (n === starts.length) {
      const a = new Uint32Array(n * 2);
      a.set(starts);
      starts = a;
    }
    starts[n++] = at;
    const nl = s.indexOf("\n", at);
    if (nl < 0) break;
    at = nl + 1;
  }
  const startOf = (i: number): number => starts[i] ?? s.length;
  const end = (i: number): number => (i + 1 < n ? startOf(i + 1) - 1 : s.length);
  return {
    length: n,
    start: startOf,
    end,
    at: (i) => ({ start: startOf(i), end: end(i), text: s.slice(startOf(i), end(i)) }),
    lineOf(offset) {
      if (offset < 0 || offset > s.length) return -1;
      let lo = 0;
      let hi = n - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (startOf(mid) <= offset) lo = mid;
        else hi = mid - 1;
      }
      return lo;
    },
  };
}
