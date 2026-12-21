// The court citations a text makes. A citation is a volume, the reporter as written, and a page, in that order, so the
// reporter is exactly the words between the volume and the page, found by looking those words up, the most words
// first. A run with a citation's shape and no reporter the data holds is listed, never dropped and never guessed.
import type { CitationReading, CitationsUndetermined, CourtCitation } from "../contract.ts";
import { asWritten, byFoldedSpaces, entriesFor, foldSpaces, mostWords } from "./held.ts";

// A volume: one to five digits, not inside a word or a number, with white space after.
const volumeSource = String.raw`(?<![\p{L}\p{N}.])\d{1,5}(?=\s)`;
const wordSource = String.raw`\s+(\S+)`;
const page = /^\d{1,7}(?![\p{L}\p{N}])/u;
// A pin page: a page after a comma, never the volume of a next citation (a number followed by a capitalized word).
const pin = /^\s*,\s*(\d{1,7})(?![\p{L}\p{N}])(?!\s+\p{Lu})/u;

// A citation's shape with no data: a number, one to six words each beginning with a capital letter or an ordinal
// series mark (2d, 4th), at least one of them holding a period or written all in capitals, then a page number.
const shape =
  /(?<![\p{L}\p{N}.])(\d{1,5})\s+((?:\p{Lu}[\p{L}\p{N}.'&]*|\d+(?:d|st|nd|rd|th)\.?)(?:\s(?:\p{Lu}[\p{L}\p{N}.'&]*|\d+(?:d|st|nd|rd|th)\.?|&)){0,5})\s+(\d{1,7})(?![\p{L}\p{N}])/gu;
const looksLikeReporter = (r: string): boolean => /\./u.test(r) || /^[\p{Lu}&\s]{2,}$/u.test(r);

interface Found {
  readonly volume: number;
  readonly spelling: string;
  readonly page: number;
  readonly pin: number | undefined;
  readonly reporters: readonly string[];
  readonly start: number;
  readonly end: number;
}

// The spelling's reporters looked up as written, else with white space folded away; their distinct standard
// abbreviations, sorted.
function reportersOf(spelling: string): readonly string[] | undefined {
  const hit = entriesFor(asWritten, spelling) ?? entriesFor(byFoldedSpaces, foldSpaces(spelling));
  return hit ? [...new Set(hit.map((x) => x.reporter))].sort() : undefined;
}

function find(text: string): Found[] {
  const found: Found[] = [];
  // Made per call: a global or sticky expression carries its position between uses.
  const volume = new RegExp(volumeSource, "gu");
  const word = new RegExp(wordSource, "uy");
  for (let m = volume.exec(text); m !== null; m = volume.exec(text)) {
    const words: { start: number; end: number; s: string }[] = [];
    word.lastIndex = m.index + m[0].length;
    for (let w = word.exec(text); w !== null && words.length <= mostWords; w = word.exec(text)) {
      const s = w[1] ?? "";
      words.push({ start: word.lastIndex - s.length, end: word.lastIndex, s });
    }
    for (let k = Math.min(mostWords, words.length - 1); k >= 1; k--) {
      const last = words[k];
      const first = words[0];
      const before = words[k - 1];
      if (!last || !first || !before) continue;
      const p = page.exec(last.s);
      if (!p) continue;
      const spelling = text.slice(first.start, before.end);
      const reporters = reportersOf(spelling);
      if (!reporters) continue;
      let end = last.start + p[0].length;
      const q = pin.exec(text.slice(end, end + 32));
      if (q) end += q[0].length;
      found.push({
        volume: Number(m[0]),
        spelling,
        page: Number(p[0]),
        pin: q ? Number(q[1]) : undefined,
        reporters,
        start: m.index,
        end,
      });
      volume.lastIndex = end;
      break;
    }
  }
  return found;
}

export function recognizeCourtCitations(text: string): CitationReading {
  if (typeof text !== "string") return { citations: [] };
  const citations: CourtCitation[] = [];
  const ambiguous: { start: number; end: number; spelling: string; reporters: readonly string[] }[] = [];
  const found = find(text);
  for (const f of found) {
    const [only] = f.reporters;
    if (f.reporters.length !== 1 || only === undefined) {
      ambiguous.push({ start: f.start, end: f.end, spelling: f.spelling, reporters: f.reporters });
      continue;
    }
    const c: CourtCitation = {
      volume: f.volume,
      reporter: only,
      spelling: f.spelling,
      page: f.page,
      start: f.start,
      end: f.end,
    };
    citations.push(f.pin === undefined ? c : { ...c, pin: f.pin });
  }
  // Both lists are in reading order, so one sweep finds the shapes no citation read overlaps.
  const unrecognized: { start: number; end: number }[] = [];
  let i = 0;
  for (const m of text.matchAll(shape)) {
    const reporter = m[2] ?? "";
    if (!looksLikeReporter(reporter)) continue;
    const start = m.index;
    const end = start + m[0].length;
    while (i < found.length && (found[i]?.end ?? 0) <= start) i++;
    const next = found[i];
    if (next && next.start < end) continue;
    unrecognized.push({ start, end });
  }
  if (unrecognized.length === 0 && ambiguous.length === 0) return { citations };
  const why: CitationsUndetermined[] = [];
  if (unrecognized.length) why.push("unrecognized");
  if (ambiguous.length) why.push("ambiguous");
  return { citations, undetermined: { why, unrecognized, ambiguous } };
}
