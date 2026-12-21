// The court citations a text makes. A citation is a volume, the reporter as written, and a page, in that order, so the
// reporter is exactly the words between the volume and the page, found by looking those words up, the most words
// first. A run with a citation's shape that is not read is listed, never dropped and never guessed.
import type { CitationReading, CitationsUndetermined, CourtCitation, ReporterEdition } from "../contract.ts";
import {
  asWritten,
  byFoldedSpaces,
  byFoldedSpacesAndPeriods,
  entriesFor,
  foldSpaces,
  foldSpacesAndPeriods,
  mostWords,
} from "./held.ts";

// A volume: one to five digits, not inside a word or a number, with white space after.
const volumeSource = String.raw`(?<![\p{L}\p{N}.])\d{1,5}(?=\s)`;
const wordSource = String.raw`\s+(\S+)`;
const page = /^\d{1,7}(?![\p{L}\p{N}])/u;
// A pin page: a page after a comma, or the first page of a pin range ("115-16"), whose run the citation covers.
const pin = /^\s*,\s*(\d{1,7})(?:[-\u2013]\d{1,7})?(?![\p{L}\p{N}])/du;

// A citation's shape with no data: a number, one to six words each beginning with a capital letter or an ordinal
// series mark (2d, 4th), then a page number, after white space or, in a short form, after "at".
const shapeSource = String.raw`(?<![\p{L}\p{N}.])(\d{1,5})\s+((?:\p{Lu}[\p{L}\p{N}.'&]*|\d+(?:d|st|nd|rd|th)\.?)(?:\s(?:\p{Lu}[\p{L}\p{N}.'&]*|\d+(?:d|st|nd|rd|th)\.?|&)){0,5})(?:\s+|,?\s+at\s+)(\d{1,7})(?![\p{L}\p{N}])`;
// A shape's words look like a reporter when one holds a period, they are written all in capitals, or they are a
// spelling the data holds once white space and periods are folded away (a reporter written without its periods).
const looksLikeReporter = (r: string): boolean =>
  /\./u.test(r) ||
  /^[\p{Lu}&\s]{2,}$/u.test(r) ||
  entriesFor(byFoldedSpacesAndPeriods, foldSpacesAndPeriods(r)) !== undefined;

// A citation read from its volume: the reporter as the most words held, then the page.
interface Read {
  readonly spelling: string;
  readonly page: number;
  readonly held: readonly ReporterEdition[];
  readonly end: number;
}

interface Found extends Read {
  readonly volume: number;
  readonly pin: number | undefined;
  readonly start: number;
}

// The spelling's reporters and editions looked up as written, else with white space folded away.
const heldFor = (spelling: string): readonly ReporterEdition[] | undefined =>
  entriesFor(asWritten, spelling) ?? entriesFor(byFoldedSpaces, foldSpaces(spelling));

// The expressions one reading uses, made per call: a global or sticky expression carries its position between uses.
function expressions() {
  return {
    volume: new RegExp(volumeSource, "gu"),
    word: new RegExp(wordSource, "uy"),
    shape: new RegExp(shapeSource, "dgu"),
    shapeAt: new RegExp(shapeSource, "uy"),
  };
}
type Expressions = ReturnType<typeof expressions>;

// The citation whose volume ends at `after`, or none.
function readAfter(text: string, x: Expressions, after: number): Read | undefined {
  const words: { start: number; end: number; s: string }[] = [];
  x.word.lastIndex = after;
  for (let w = x.word.exec(text); w !== null && words.length <= mostWords; w = x.word.exec(text)) {
    const s = w[1] ?? "";
    words.push({ start: x.word.lastIndex - s.length, end: x.word.lastIndex, s });
  }
  for (let k = Math.min(mostWords, words.length - 1); k >= 1; k--) {
    const last = words[k];
    const first = words[0];
    const before = words[k - 1];
    if (!last || !first || !before) continue;
    const p = page.exec(last.s);
    if (!p) continue;
    const spelling = text.slice(first.start, before.end);
    const held = heldFor(spelling);
    if (!held) continue;
    return { spelling, page: Number(p[0]), held, end: last.start + p[0].length };
  }
  return undefined;
}

// Whether a citation, read or only shaped, starts at `at`: a number there is then its volume, never a pin page.
function citationStartsAt(text: string, x: Expressions, at: number): boolean {
  x.volume.lastIndex = at;
  const v = x.volume.exec(text);
  if (!v || v.index !== at) return false;
  if (readAfter(text, x, at + v[0].length)) return true;
  x.shapeAt.lastIndex = at;
  const s = x.shapeAt.exec(text);
  return s !== null && looksLikeReporter(s[2] ?? "");
}

function find(text: string, x: Expressions): Found[] {
  const found: Found[] = [];
  for (let m = x.volume.exec(text); m !== null; m = x.volume.exec(text)) {
    const start = m.index;
    const r = readAfter(text, x, start + m[0].length);
    if (!r) {
      x.volume.lastIndex = start + m[0].length;
      continue;
    }
    const q = pin.exec(text.slice(r.end, r.end + 48));
    const pinAt = q?.indices?.[1]?.[0];
    const pinned = q !== null && pinAt !== undefined && !citationStartsAt(text, x, r.end + pinAt);
    const end = pinned ? r.end + q[0].length : r.end;
    found.push({ ...r, volume: Number(m[0]), pin: pinned ? Number(q[1]) : undefined, start, end });
    x.volume.lastIndex = end;
  }
  return found;
}

export function recognizeCourtCitations(text: string): CitationReading {
  if (typeof text !== "string") return { citations: [] };
  const x = expressions();
  const citations: CourtCitation[] = [];
  const ambiguous: { start: number; end: number; spelling: string; reporters: readonly string[] }[] = [];
  const found = find(text, x);
  for (const f of found) {
    const [only] = f.held;
    // The held data names an edition for every spelling; one without would not say which series, so is not read.
    if (f.held.length !== 1 || only === undefined || only.edition === null) {
      const reporters = [...new Set(f.held.map((h) => h.reporter))].sort();
      ambiguous.push({ start: f.start, end: f.end, spelling: f.spelling, reporters });
      continue;
    }
    const c: CourtCitation = {
      volume: f.volume,
      reporter: only.reporter,
      edition: only.edition,
      spelling: f.spelling,
      page: f.page,
      start: f.start,
      end: f.end,
    };
    citations.push(f.pin === undefined ? c : { ...c, pin: f.pin });
  }
  // Both lists are in reading order, so one sweep finds the shapes whose reporter no citation read covers. A shape
  // that only shares a number with a citation read (its page that citation's volume) is still listed.
  const unrecognized: { start: number; end: number }[] = [];
  let i = 0;
  for (let m = x.shape.exec(text); m !== null; m = x.shape.exec(text)) {
    const words = m.indices?.[2];
    if (!words || !looksLikeReporter(m[2] ?? "")) {
      x.shape.lastIndex = m.index + 1;
      continue;
    }
    const [from, to] = words;
    while (i < found.length && (found[i]?.end ?? 0) <= from) i++;
    const f = found[i];
    if (f && f.start <= from && to <= f.end) {
      // Covered: look again from its page, which may be the volume of a next shape.
      x.shape.lastIndex = m.indices?.[3]?.[0] ?? m.index + m[0].length;
      continue;
    }
    unrecognized.push({ start: m.index, end: m.index + m[0].length });
  }
  if (unrecognized.length === 0 && ambiguous.length === 0) return { citations };
  const why: CitationsUndetermined[] = [];
  if (unrecognized.length) why.push("unrecognized");
  if (ambiguous.length) why.push("ambiguous");
  return { citations, undetermined: { why, unrecognized, ambiguous } };
}
