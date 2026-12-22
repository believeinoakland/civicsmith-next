// How a removed passage is looked for in what is left. Two texts are compared by their letters and digits alone, case,
// accents, spacing and punctuation set aside, so that a passage broken over lines, spaced out letter by
// letter or written with other dashes is still found. A match begins and ends where a word does, so that "1234" is not
// found inside "12345".

import type { Extent } from "@civicsmith/found-passages";
import type { LeftOut } from "../contract.ts";
import { Refused } from "./refusal.ts";

/** What stands where words were removed: of one length whatever stood there, so that it tells nothing. */
export const MARK = "█████";

/** The fewest letters or digits a passage is looked for by; fewer are found anywhere by chance. */
const LEAST = 4;
/** The fewest in a script written without spaces, whose every character is a word or most of one. */
const LEAST_UNSPACED = 2;
/** How many words in a row, in a part no reader is shown, are taken as a removed passage repeated in part. */
const RUN = 4;

const UNSPACED =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;
const LETTER = /[\p{L}\p{N}]/u;

/** A text's letters and digits joined, and where in them a word may begin or end. */
export interface Folded {
  readonly letters: string;
  readonly edges: Uint8Array;
}

function asciiFold(text: string): Folded | null {
  const codes: number[] = [];
  const edges = new Uint8Array(text.length + 1);
  let within = false;
  for (let i = 0; i < text.length; i++) {
    let c = text.charCodeAt(i);
    if (c > 0x7e) return null;
    if (c >= 0x41 && c <= 0x5a) c += 32;
    const letter = (c >= 0x61 && c <= 0x7a) || (c >= 0x30 && c <= 0x39);
    if (letter !== within) edges[codes.length] = 1;
    within = letter;
    if (letter) codes.push(c);
  }
  edges[0] = 1;
  edges[codes.length] = 1;
  let letters = "";
  for (let i = 0; i < codes.length; i += 0x8000) letters += String.fromCharCode(...codes.slice(i, i + 0x8000));
  return { letters, edges: edges.slice(0, codes.length + 1) };
}

/** `text` as passages are compared. */
export function fold(text: string): Folded {
  // Most of what is compared is plain ASCII, by far the quicker to read.
  const ascii = asciiFold(text);
  if (ascii) return ascii;
  // A name is written with its accents in one place and without them in another.
  const flat = text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().normalize("NFC");
  let letters = "";
  const edges: number[] = [0];
  let within = false;
  for (const ch of flat) {
    // A character that shows nothing ends no word.
    if (/\p{Cf}/u.test(ch)) continue;
    if (!LETTER.test(ch)) {
      within = false;
      continue;
    }
    const alone = UNSPACED.test(ch);
    if (!within || alone) edges.push(letters.length);
    letters += ch;
    if (alone) edges.push(letters.length);
    within = !alone;
  }
  const marks = new Uint8Array(letters.length + 1);
  for (const e of edges) marks[e] = 1;
  marks[letters.length] = 1;
  return { letters, edges: marks };
}

/** Whether `needle`, letters alone, stands in `text` from a word's beginning to a word's end. */
export function holds(text: Folded, needle: string): boolean {
  if (needle === "") return false;
  for (let i = text.letters.indexOf(needle); i >= 0; i = text.letters.indexOf(needle, i + 1))
    if (text.edges[i] && text.edges[i + needle.length]) return true;
  return false;
}

/** The passages removed from one file, and what is looked for of them. */
export class Passages {
  private readonly whole = new Set<string>();
  private readonly runs = new Set<string>();
  private readonly ownWords = new Set<string>();
  private readonly short = new Set<number>();

  /** Adds a passage removed at `place`. One taken from the file's own properties is looked for in hidden parts alone:
   *  the same name on a page is not what the member asked to have removed. */
  add(place: number, text: string, shown = true): void {
    const f = fold(text);
    const least = UNSPACED.test(f.letters) ? LEAST_UNSPACED : LEAST;
    if (f.letters.length < least) {
      this.short.add(place);
      return;
    }
    (shown ? this.whole : this.ownWords).add(f.letters);
    const starts: number[] = [];
    for (let i = 0; i < f.letters.length; i++) if (f.edges[i]) starts.push(i);
    starts.push(f.letters.length);
    for (let i = 0; i + RUN < starts.length; i++) this.runs.add(f.letters.slice(starts[i], starts[i + RUN]));
  }

  /** Notes a place whose words are not known. */
  unread(place: number): void {
    this.short.add(place);
  }

  /** The places whose words are not looked for, in order. */
  get unsought(): number[] {
    return [...this.short].sort((a, b) => a - b);
  }

  /** Whether a removed passage stands in a text a reader is shown. */
  inShown(text: string): boolean {
    if (this.whole.size === 0) return false;
    const f = fold(text);
    for (const w of this.whole) if (holds(f, w)) return true;
    return false;
  }

  /** Whether a removed passage, or four of its words together, stands in a text no reader is shown. */
  inHidden(text: string): boolean {
    if (this.whole.size === 0 && this.ownWords.size === 0) return false;
    const f = fold(text);
    for (const set of [this.whole, this.ownWords, this.runs]) for (const w of set) if (holds(f, w)) return true;
    return false;
  }
}

/** What a copy leaves out, each told once, in the order it was found. */
export type LeftOuts = Set<LeftOut>;

/** The places a removed passage still shows at, where that is allowed; else a refusal naming them. */
export function shownOr(shownAt: readonly Extent[], allow: boolean): readonly Extent[] {
  if (shownAt.length && !allow) throw new Refused("removal_unproven", "still_shown", null, shownAt.slice(0, 100));
  return shownAt;
}
