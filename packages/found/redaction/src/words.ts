// How a removed passage is looked for in what is left. Two texts are compared by their letters and digits alone, case,
// accents, spacing and punctuation set aside, so that a passage broken over lines, spaced out letter by
// letter or written with other dashes is still found. A match of one word begins and ends where a word does, so that
// "1234" is not found inside "12345"; one of several words is found wherever its letters stand.

import type { Extent } from "@civicsmith/found-passages";
import type { LeftOut } from "../contract.ts";
import { bytesOf, decodeAs, latin1 } from "./platform.ts";
import { Refused, type Room } from "./refusal.ts";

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
  const codes = new Uint8Array(text.length);
  const edges = new Uint8Array(text.length + 1);
  let count = 0;
  let within = false;
  for (let i = 0; i < text.length; i++) {
    let c = text.charCodeAt(i);
    if (c > 0x7e) return null;
    if (c >= 0x41 && c <= 0x5a) c += 32;
    const letter = (c >= 0x61 && c <= 0x7a) || (c >= 0x30 && c <= 0x39);
    if (letter !== within) edges[count] = 1;
    within = letter;
    if (letter) codes[count++] = c;
  }
  edges[0] = 1;
  edges[count] = 1;
  return { letters: latin1(codes, 0, count), edges: edges.slice(0, count + 1) };
}

/** About how much of a text is folded at once. */
const FOLDED_AT_ONCE = 1 << 16;

/** What is one letter with what stands before it: the second half of a character, a vowel or an end of a Korean one. */
const PART_OF_A_LETTER = /[\udc00-\udfff\u1160-\u11ff]/;

/** `text` as passages are compared. */
export function fold(text: string): Folded {
  if (text.length <= FOLDED_AT_ONCE) return foldAll(text);
  // Letter by letter a long one would weigh many times itself, so it is folded a stretch at a time, each ending where a
  // word does: at a blank, or where one that has none for long is made of no letter's parts.
  const all: Folded[] = [];
  for (let at = 0; at < text.length; ) {
    const most = at + 2 * FOLDED_AT_ONCE;
    let end = at + FOLDED_AT_ONCE;
    while (end < text.length && end < most && text.charCodeAt(end - 1) > 0x20) end++;
    if (end === most) while (end < most + FOLDED_AT_ONCE && PART_OF_A_LETTER.test(text.charAt(end))) end++;
    all.push(foldAll(text.slice(at, end)));
    at = end;
  }
  const size = all.reduce((n, one) => n + one.letters.length, 0);
  const edges = new Uint8Array(size + 1);
  let letters = "";
  for (const one of all) {
    one.edges.forEach((edge, i) => {
      if (edge) edges[letters.length + i] = 1;
    });
    letters += one.letters;
  }
  return { letters, edges };
}

function foldAll(text: string): Folded {
  // Most of what is compared is plain ASCII, by far the quicker to read.
  const ascii = asciiFold(text);
  if (ascii) return ascii;
  // A name is written with its accents in one place and without them in another.
  const flat = text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().normalize("NFC");
  const said: string[] = [];
  let count = 0;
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
    if (!within || alone) edges.push(count);
    said.push(ch);
    count += ch.length;
    if (alone) edges.push(count);
    within = !alone;
  }
  // Joined at once: added to one by one, a string is held as every step of it.
  const letters = said.join("");
  const marks = new Uint8Array(letters.length + 1);
  for (const e of edges) marks[e] = 1;
  marks[letters.length] = 1;
  return { letters, edges: marks };
}

/** The fewest letters of a passage of several words that is told from chance wherever it stands, run on to others. */
const TELLS_ITSELF = 8;

/** What is looked for: letters alone, and whether they are told only as words of their own. */
interface Needle {
  readonly letters: string;
  readonly alone: boolean;
  /** Digits and nothing else. */
  readonly figure: boolean;
}

/** What each weighs in memory beside its letters, in bytes about. */
const NEEDLE = 150;

const needleOf = (letters: string, words: number): Needle => ({
  letters,
  alone: words < 2 || letters.length < TELLS_ITSELF,
  figure: /^\p{N}+$/u.test(letters),
});

const DIGIT = /\p{N}/u;

/** How often `needle` stands in `text`, up to `most`. */
function timesIn(text: Folded, { letters: n, alone }: Needle, most: number): number {
  const { letters, edges } = text;
  let found = 0;
  for (let i = letters.indexOf(n); i >= 0 && found < most; i = letters.indexOf(n, i + 1)) {
    const end = i + n.length;
    // Figures run on to figures are another number.
    const free = (at: number): boolean =>
      edges[at] === 1 || (!alone && !(DIGIT.test(letters[at - 1]!) && DIGIT.test(letters[at]!)));
    if (free(i) && free(end)) found++;
  }
  return found;
}

/** An address's `%` codes undone. */
const addressed = (s: string): string =>
  s.replace(/(?:%[0-9a-f]{2})+/gi, (run) => {
    try {
      return decodeURIComponent(run);
    } catch {
      return " ";
    }
  });

const ESCAPES: Readonly<Record<string, string>> = { n: "\n", r: "\n", t: "\t", b: " ", f: " ", v: " " };

/** A character as a workbook writes one that its markup can't hold, and an OpenDocument name one that no name may. */
const BY_NUMBER = /_(?:x([0-9a-f]{4})|([0-9a-f]{2,4}))_/gi;

/** A program's and JSON's escapes undone, and an address's and a workbook's. */
export const unescaped = (s: string): string =>
  addressed(
    s
      .replace(BY_NUMBER, (_, four?: string, few?: string) => String.fromCharCode(Number.parseInt((four ?? few)!, 16)))
      .replace(
        /\\(?:u\{([0-9a-f]{1,6})\}|u([0-9a-f]{4})|x([0-9a-f]{2})|([\s\S]))/gi,
        (_, long, four, two, one: string) => {
          const code = long ?? four ?? two;
          if (code === undefined) return ESCAPES[one] ?? one;
          const n = Number.parseInt(code, 16);
          return n <= 0x10ffff ? String.fromCodePoint(n) : " ";
        },
      ),
  );

/** The passages removed from one file, and what is looked for of them. */
export class Passages {
  private readonly whole = new Map<string, Needle>();
  private readonly runs = new Map<string, Needle>();
  private readonly ownWords = new Map<string, Needle>();
  private readonly short = new Set<number>();
  private room: Room | null = null;

  /** Holds what is to be looked for to `room` from here on, for a file whose few bytes may say much. */
  within(room: Room): void {
    this.room = room;
  }

  /** Adds a passage removed at `place`. One taken from the file's own properties is looked for in hidden parts alone:
   *  the same name on a page is not what the member asked to have removed. */
  add(place: number, text: string, shown = true): void {
    const f = fold(text);
    const least = UNSPACED.test(f.letters) ? LEAST_UNSPACED : LEAST;
    if (f.letters.length < least) {
      this.short.add(place);
      return;
    }
    const starts: number[] = [];
    for (let i = 0; i < f.letters.length; i++) if (f.edges[i]) starts.push(i);
    this.room?.take(NEEDLE + 2 * f.letters.length);
    (shown ? this.whole : this.ownWords).set(f.letters, needleOf(f.letters, starts.length));
    starts.push(f.letters.length);
    for (let i = 0; i + RUN < starts.length; i++) {
      const run = f.letters.slice(starts[i], starts[i + RUN]);
      if (this.runs.has(run)) continue;
      this.room?.take(NEEDLE + 2 * run.length);
      this.runs.set(run, needleOf(run, RUN));
    }
  }

  /** Notes a place whose words are not known. */
  unread(place: number): void {
    this.short.add(place);
  }

  /** The places whose words are not looked for, in order. */
  get unsought(): number[] {
    return [...this.short].sort((a, b) => a - b);
  }

  /** How often removed passages stand in a text a reader is shown, as it is or in an address's codes; but for those of
   *  one word that is among `own`, the format's. */
  shownIn(text: string, own?: ReadonlySet<string>): number {
    if (this.whole.size === 0) return 0;
    const folds = [fold(text)];
    if (/%[0-9a-f]{2}/i.test(text)) folds.push(fold(addressed(text)));
    let n = 0;
    for (const w of this.whole.values())
      if (!own?.has(w.letters)) n += Math.max(...folds.map((f) => timesIn(f, w, Number.POSITIVE_INFINITY)));
    return n;
  }

  /** Whether a removed passage stands in a text a reader is shown. */
  inShown(text: string): boolean {
    return this.shownIn(text) > 0;
  }

  /** Whether a removed passage stands in what a cell states, as it is or with its codes undone, and is no more than what
   *  a reader was shown: `shown` are the texts it stands in there. A number may be shown as a date, or rounded. */
  isUnshown(says: string, shown: readonly Folded[]): boolean {
    if (!Number.isNaN(Number(says))) return false;
    const plain = unescaped(says);
    const both = plain === says ? [says] : [says, plain];
    if (!both.some((one) => this.inShown(one))) return false;
    const folds = both.map((one) => fold(one).letters);
    return !shown.some(({ letters }) => folds.some((one) => letters.includes(one)));
  }

  /** Whether a removed passage, or four of its words together, stands in a text no reader is shown, as it is or with
   *  its escapes undone. Without `figures`, one that is digits alone is not looked for; nor is one, by its letters, that
   *  `isOwn` tells for words of the text's format. */
  inHidden(text: string, figures = true, isOwn?: (letters: string) => boolean): boolean {
    if (this.whole.size === 0 && this.ownWords.size === 0) return false;
    const folds = [fold(text)];
    if (/[%\\]|_x?[0-9a-f]{2,4}_/i.test(text)) folds.push(fold(unescaped(text)));
    for (const set of [this.whole, this.ownWords, this.runs])
      for (const w of set.values())
        if ((figures || !w.figure) && folds.some((f) => timesIn(f, w, 1) > 0) && !isOwn?.(w.letters)) return true;
    return false;
  }

  /** Whether a removed passage stands in bytes that are no text as a whole, a picture's or a program's: in a stretch of
   *  them written as text, a byte a letter, two, or in UTF-8. The rest as for `inHidden`. */
  inBytes(bytes: Uint8Array, figures = true, isOwn?: (letters: string) => boolean): boolean {
    if (this.whole.size === 0 && this.ownWords.size === 0) return false;
    const s = latin1(bytes);
    for (const m of s.matchAll(NARROW)) if (this.inHidden(utf8Of(m[0]), figures, isOwn)) return true;
    for (const m of s.matchAll(WIDE)) if (this.inHidden(m[0].replaceAll("\0", ""), figures, isOwn)) return true;
    return false;
  }
}

const NARROW = /(?:[\t\n\r\x20-\x7e]|[\xc3-\xdf][\x80-\xbf]|[\xe0-\xef][\x80-\xbf]{2}){4,}/g;
const WIDE = /(?:[\x20-\x7e\xa0-\xff]\0){4,}|(?:\0[\x20-\x7e\xa0-\xff]){4,}/g;
const utf8Of = (s: string): string => (/[\x80-\xff]/.test(s) ? decodeAs(bytesOf(s), "utf-8") : s);

/** What a copy leaves out, each told once, in the order it was found. */
export type LeftOuts = Set<LeftOut>;

/** A copy with where a removed passage still shows, and where words may stand that were not read. */
export interface Copy {
  readonly bytes: Uint8Array;
  readonly stillShown: readonly Extent[];
  readonly unread: readonly Extent[];
}

/** The places a removed passage still shows at, where that is allowed; else a refusal naming them. */
export function shownOr(shownAt: readonly Extent[], allow: boolean): readonly Extent[] {
  if (shownAt.length && !allow) throw new Refused("removal_unproven", "still_shown", null, shownAt.slice(0, 100));
  return shownAt;
}
