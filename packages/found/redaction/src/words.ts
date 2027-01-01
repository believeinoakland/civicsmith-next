// How a removed passage is looked for in what is left. Two texts are compared by their letters and digits alone, case,
// accents, spacing and punctuation set aside, so that a passage broken over lines, spaced out letter by
// letter or written with other dashes is still found. A match of one word begins and ends where a word does, so that
// "1234" is not found inside "12345"; one of several words is found wherever its letters stand.

import type { Extent } from "@civicsmith/found-passages";
import type { LeftOut, RedactOptions, StillStands } from "../contract.ts";
import { type PartKind, partsTold } from "./parts-told.ts";
import { bytesOf, decodeAs, latin1 } from "./platform.ts";
import { Refused, type Room } from "./refusal.ts";

/** What stands where words were removed: of one length whatever stood there, so that it tells nothing. */
export const MARK = "█████";

/** What a text says without the stretches, a mark in the place of each; of those that touch or share a character, one. */
export function withoutStretches(text: string, all: readonly (readonly [from: number, to: number])[]): string {
  let out = "";
  let at = -1;
  for (const [from, to] of [...all].sort((a, b) => a[0] - b[0])) {
    if (from > at) out += text.slice(Math.max(at, 0), from) + MARK;
    at = Math.max(at, to);
  }
  return out + text.slice(Math.max(at, 0));
}

/** The fewest letters or digits a passage is looked for by; fewer are found anywhere by chance. */
const LEAST = 4;
/** The fewest in a script written without spaces, whose every character is a word or most of one. */
const LEAST_UNSPACED = 2;
/** How many words in a row, in a part no reader is shown, are taken as a removed passage repeated in part. */
const RUN = 4;
/** Past how many words a passage is long: a name or a number in it is not what it was marked for, as a page isn't. */
const LONG = 40;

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
export interface Needle {
  readonly letters: string;
  readonly alone: boolean;
  /** Digits and nothing else. */
  readonly figure: boolean;
}

/** What each weighs in memory beside its letters, in bytes about, with its place among those that begin as it does. */
const NEEDLE = 250;

const needleOf = (letters: string, words: number): Needle => ({
  letters,
  alone: words < 2 || letters.length < TELLS_ITSELF,
  figure: /^\p{N}+$/u.test(letters),
});

const DIGIT = /\p{N}/u;

/** Whether `needle`, whose letters stand at `from`, stands there by itself: from a word's end to another's or, where it
 *  is told wherever it stands, anywhere but amid a figure, since figures run on to figures are another number. */
function isFree({ letters, edges }: Folded, { letters: n, alone }: Needle, from: number): boolean {
  const free = (at: number): boolean =>
    edges[at] === 1 || (!alone && !(DIGIT.test(letters[at - 1]!) && DIGIT.test(letters[at]!)));
  return free(from) && free(from + n.length);
}

/** Tells `ends` of each place where `needle` stands in `text`, until it answers that this is enough. */
function meetOne(text: Folded, needle: Needle, ends: (needle: Needle) => boolean): boolean {
  const { letters } = text;
  for (let i = letters.indexOf(needle.letters); i >= 0; i = letters.indexOf(needle.letters, i + 1))
    if (isFree(text, needle, i) && ends(needle)) return true;
  return false;
}

/** Past how many needles they are looked for together, by the letters that each begins with: the names of a long list,
 *  looked for one by one in each of its cells, would cost the square of its length. */
const MANY = 64;
/** The most letters by which one is looked up at once. Longer ones that begin with the same so many are gone through. */
const HEAD = 64;

/** How often each needle stands in a text, those that do. */
export type Times = Map<Needle, number>;

/** Where needles are found by what they begin with: by their first letters, of which lengths there are, `HEAD` for that
 *  many and more; and those of that many by their first `HEAD`. */
interface Heads {
  readonly sizes: ReadonlyMap<string, readonly number[]>;
  readonly long: ReadonlyMap<string, readonly Needle[]>;
}

/** Needles, each once. */
class Needles {
  private readonly all = new Map<string, Needle>();
  private heads: Heads | null = null;

  get size(): number {
    return this.all.size;
  }

  has(letters: string): boolean {
    return this.all.has(letters);
  }

  add(needle: Needle): void {
    // Of the same letters in one word and in several, what is told in more places stands.
    if (this.all.get(needle.letters)?.alone === false) return;
    this.all.set(needle.letters, needle);
    this.heads = null;
  }

  /** How often those that `counts` stand in a text that `texts` write each in its own way: of each needle as often as
   *  in the one that has it most. */
  timesIn(texts: readonly Folded[], counts: (needle: Needle) => boolean): Times {
    const most: Times = new Map();
    for (const f of texts) {
      const here: Times = new Map();
      this.meet(f, (w) => {
        if (counts(w)) here.set(w, (here.get(w) ?? 0) + 1);
        return false;
      });
      for (const [w, times] of here) most.set(w, Math.max(times, most.get(w) ?? 0));
    }
    return most;
  }

  /** Whether any that `counts` stands in one of `texts`. */
  isIn(texts: readonly Folded[], counts: (needle: Needle) => boolean): boolean {
    return texts.some((f) => this.meet(f, counts));
  }

  private gathered(): Heads {
    const sizes = new Map<string, number[]>();
    const long = new Map<string, Needle[]>();
    const under = <T>(map: Map<string, T[]>, key: string): T[] => {
      const those = map.get(key) ?? [];
      map.set(key, those);
      return those;
    };
    for (const w of this.all.values()) {
      const { letters } = w;
      const size = Math.min(letters.length, HEAD);
      const those = under(sizes, letters.slice(0, size < LEAST ? LEAST_UNSPACED : LEAST));
      if (!those.includes(size)) those.push(size);
      if (size === HEAD) under(long, letters.slice(0, HEAD)).push(w);
    }
    return { sizes, long };
  }

  /** Tells `ends` of each needle at every place where it stands in `text`, until it answers that this is enough. */
  private meet(text: Folded, ends: (needle: Needle) => boolean): boolean {
    if (this.size <= MANY) {
      for (const w of this.all.values()) if (meetOne(text, w, ends)) return true;
      return false;
    }
    const { sizes, long } = (this.heads ??= this.gathered());
    const { letters } = text;
    const isAt = (w: Needle | undefined, i: number): boolean =>
      w !== undefined && letters.startsWith(w.letters, i) && isFree(text, w, i) && ends(w);
    for (let i = 0; i < letters.length; i++)
      for (const least of [LEAST, LEAST_UNSPACED])
        for (const size of (i + least <= letters.length && sizes.get(letters.slice(i, i + least))) || []) {
          if (i + size > letters.length) continue;
          const head = letters.slice(i, i + size);
          if (size < HEAD ? isAt(this.all.get(head), i) : long.get(head)?.some((w) => isAt(w, i))) return true;
        }
    return false;
  }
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

/** Whether words tell of a home by themselves: a house number, and after it a word that is no number. The street alone or
 *  the number alone stands beside much else. */
const TELLS_A_HOME = /^\W*\d[\d-]*\p{L}?\W+(?:.*\W)?\p{L}{2}/su;
/** Of more pieces than any address has, each is looked for by itself. */
const PIECES_MOST = 12;

/** A text as a reader sees it, and with an address's codes undone where it has any. */
const foldsOf = (text: string): readonly Folded[] =>
  /%[0-9a-f]{2}/i.test(text) ? [fold(text), fold(addressed(text))] : [fold(text)];

/** The most letters of a line. What stands within a longer passage that stands elsewhere is asked for by itself too. */
const WITHIN_MOST = 200;

/** The most characters of a cell or a line that may be a house number or its street. */
const ACROSS = 80;
/** Whether a text is a house number and nothing else. */
const isHouse = (text: string): boolean => /^\s*\d{1,5}(?:-\d{1,5})?\p{L}?\s*$/u.test(text);

/** One thing that was removed and still stands: its key, by which the caller says of every way it is written that it
 *  stays; what it says, `null` where no words tell; and whether it may stay. */
interface Standing {
  readonly key: string;
  readonly says: string | null;
  readonly mayStay: boolean;
}
/** What a text shows of what was removed: by its key each thing that stops the copy, and whether something is only to be
 *  told of. */
export interface Stood {
  readonly stops: ReadonlyMap<string, Standing>;
  readonly isTold: boolean;
}
const NOTHING: Stood = { stops: new Map(), isTold: false };
export const bothStood = (one: Stood | undefined, other: Stood): Stood =>
  one === undefined ? other : { stops: new Map([...one.stops, ...other.stops]), isTold: one.isTold || other.isTold };

/** The most characters told of one. */
const SAYS_MOST = 120;
const shortened = (says: string): string => {
  const words = says.replace(/\s+/g, " ").trim();
  return words.length <= SAYS_MOST ? words : `${[...words.slice(0, SAYS_MOST)].slice(0, -1).join("")}…`;
};

/** The key of what no words tell. */
const UNTOLD = "*";
/** The most letters of a key that are a passage's own; of a longer one the rest is told by a number made of them all. */
const KEY_MOST = 64;
function keyOf(letters: string): string {
  if (letters.length <= KEY_MOST) return letters;
  let [a, b] = [0x811c9dc5, 0x1000193];
  for (let i = 0; i < letters.length; i++) {
    a = Math.imul(a ^ letters.charCodeAt(i), 0x01000193) >>> 0;
    b = Math.imul(b ^ letters.charCodeAt(letters.length - 1 - i), 0x01000193) >>> 0;
  }
  return `${letters.slice(0, KEY_MOST)}.${letters.length}.${a.toString(36)}.${b.toString(36)}`;
}

/** The passages removed from one file, and what is looked for of them. */
export class Passages {
  private readonly whole = new Needles();
  private readonly allowed = new Needles();
  private readonly runs = new Needles();
  private readonly ownWords = new Needles();
  /** What somebody may be told by and that the caller lets stand so, which doesn't stop a copy where it stands. */
  private readonly alike = new Needles();
  /** The last words of the names, looked for where one is written as a name is, with a capital; of each whether it stops
   *  the copy, as a word of the language or a short one doesn't. */
  private readonly surnames = new Map<string, { readonly says: string; readonly isFirm: boolean }>();
  /** What of a passage each needle is a way to write, by the needle's letters. */
  private readonly called = new Map<string, Omit<Standing, "mayStay"> | string>();
  /** The keys of the words that the caller says stay. */
  private readonly stays: ReadonlySet<string>;
  /** Every name, whoever may still read it where. */
  private readonly names = new Needles();
  /** What may be read nowhere else, whatever is allowed. */
  private readonly never = new Needles();
  private readonly short = new Set<number>();
  private room: Room | null = null;
  private readonly mayStand: ReadonlySet<number>;
  private readonly neverStand: ReadonlySet<number>;
  private readonly namesMayStand: ReadonlySet<number>;
  private readonly homesMayStand: ReadonlySet<number>;
  /** Places that are pieces of one thing, and what is said at each piece, until they are put together. */
  private readonly together: readonly (readonly number[])[];
  private readonly pieces = new Map<number, Set<string>>();
  /** What was added last where a reader sees it, and its place. */
  private last: { readonly place: number; readonly text: string } | null = null;
  private isSettled = false;

  /** As `RedactOptions` has each: places by their index, and lists of such. */
  constructor({
    mayStand = [],
    namesMayStand = [],
    homesMayStand = [],
    neverStand = [],
    together = [],
    stays = [],
  }: Pick<RedactOptions, "mayStand" | "namesMayStand" | "homesMayStand" | "neverStand" | "together" | "stays"> = {}) {
    this.stays = new Set(stays);
    this.mayStand = new Set(mayStand);
    this.namesMayStand = new Set(namesMayStand);
    this.homesMayStand = new Set(homesMayStand);
    this.neverStand = new Set(neverStand);
    this.together = together.flatMap((all) => (all.length > PIECES_MOST ? all.map((place) => [place]) : [all]));
    for (const place of this.together.flat()) this.pieces.set(place, new Set());
  }

  /** Holds what is to be looked for to `room` from here on, for a file whose few bytes may say much. */
  within(room: Room): void {
    this.room = room;
  }

  /** Adds a passage removed at `place`. One taken from the file's own properties is looked for in hidden parts alone:
   *  the same name on a page is not what the member asked to have removed. Of a page taken out whole, `isPage`, nobody
   *  said which address on it was meant. */
  add(place: number, text: string, shown = true, isPage = false): void {
    const piece = this.isSettled || !shown ? undefined : this.pieces.get(place);
    if (piece !== undefined) return void piece.add(text);
    this.seek([place], text, shown);
    this.seekParts(place, text, shown, isPage);
    if (!shown) return;
    // A house number and its street are often taken out of two cells, in either order.
    const { last } = this;
    this.last = text.length <= ACROSS ? { place, text } : null;
    if (last === null || this.last === null) return;
    for (const [one, other] of [
      [last.text, text],
      [text, last.text],
    ] as const)
      if (isHouse(one) && !isHouse(other))
        for (const at of new Set([last.place, place]))
          this.seekParts(at, `${one.trim()} ${other.trim()}`, true, false, "address");
  }

  // Looks for what of a passage tells somebody by itself, beside the whole of it. In a part that no reader is shown each
  // is looked for alike; where a reader is, what the caller lets stand so is only told of. Of `only` one kind, those.
  private seekParts(place: number, text: string, shown: boolean, isPage: boolean, only?: PartKind): void {
    const isLong = isPage || (text.match(/\S+/g)?.length ?? 0) > LONG;
    const { parts, surnames } = partsTold(text);
    const mayStand = this.mayStand.has(place);
    for (const { kind, says, of } of parts) {
      if (only !== undefined && kind !== only) continue;
      const needle = this.needleFor(says);
      if (needle === null) continue;
      if (kind === "name") this.names.add(needle);
      const isHome = kind === "address" || kind === "contact";
      if (!shown) this.ownWords.add(needle);
      else if ((isHome ? this.homesMayStand : this.namesMayStand).has(place)) {
        this.runs.add(needle);
        if (!mayStand) this.alike.add(needle);
      } else {
        (mayStand ? this.allowed : this.whole).add(needle);
        this.call(needle, of);
        if (isHome && !isLong && this.neverStand.has(place)) this.never.add(needle);
      }
    }
    if (shown && !mayStand && only === undefined)
      for (const { says, isCommon } of surnames) {
        const { letters } = fold(says);
        const isFirm = (!isCommon && !this.namesMayStand.has(place)) || this.surnames.get(letters)?.isFirm === true;
        this.surnames.set(letters, { says, isFirm });
      }
  }

  // What is looked for of a part, or null where it is too short; what it weighs is taken.
  private needleFor(says: string): Needle | null {
    const { letters, edges } = fold(says);
    if (letters.length < LEAST) return null;
    let words = 0;
    for (let i = 0; i < letters.length; i++) words += edges[i]!;
    // A list says the same of many of its rows.
    if (![this.whole, this.allowed, this.ownWords, this.alike].some((set) => set.has(letters)))
      this.room?.take(NEEDLE + 2 * letters.length);
    return needleOf(letters, words);
  }

  private call({ letters }: Needle, of: string): void {
    if (this.called.has(letters)) return;
    // In a string of its own, or all of the page that it is from would be held with it; and of a long one no more than is told.
    const own = (text: string): string => JSON.parse(JSON.stringify(text)) as string;
    this.called.set(
      letters,
      of.length <= SAYS_MOST ? own(of) : { key: keyOf(fold(of).letters), says: own(shortened(of)) },
    );
  }

  // Puts the pieces together, once each is known: the whole of what they are, and what of it tells of a home by itself.
  private settle(): void {
    if (this.isSettled) return;
    this.isSettled = true;
    for (const all of this.together) {
      const texts = all.map((place) => [...this.pieces.get(place)!]);
      const says = texts.map((those) => those.filter((one) => one.trim() !== ""));
      if (says.some((those) => those.length !== 1)) {
        // Of one that is not all there, or of which a piece says more than itself, as a line does that a remark lies on,
        // each piece stands for itself.
        for (const [i, place] of all.entries())
          for (const one of says[i]!.length > 0 ? says[i]! : texts[i]!) this.seek([place], one, true);
        continue;
      }
      for (let from = 0; from < all.length; from++)
        for (let to = from + 1; to <= all.length; to++) {
          const isWhole = to - from === all.length;
          const text = says.slice(from, to).flat().join(" ");
          if (isWhole || TELLS_A_HOME.test(text)) this.seek(all.slice(from, to), text, true);
        }
    }
  }

  private seek(places: readonly number[], text: string, shown: boolean): void {
    const f = fold(text);
    const least = UNSPACED.test(f.letters) ? LEAST_UNSPACED : LEAST;
    if (f.letters.length < least) {
      for (const place of places) this.short.add(place);
      return;
    }
    const starts: number[] = [];
    for (let i = 0; i < f.letters.length; i++) if (f.edges[i]) starts.push(i);
    this.room?.take(NEEDLE + 2 * f.letters.length);
    if (shown) this.call(needleOf(f.letters, starts.length), text);
    if (shown && places.some((place) => this.neverStand.has(place))) this.never.add(needleOf(f.letters, starts.length));
    (!shown ? this.ownWords : places.every((place) => this.mayStand.has(place)) ? this.allowed : this.whole).add(
      needleOf(f.letters, starts.length),
    );
    starts.push(f.letters.length);
    for (let i = 0; i + RUN < starts.length; i++) {
      const run = f.letters.slice(starts[i], starts[i + RUN]);
      if (this.runs.has(run)) continue;
      this.room?.take(NEEDLE + 2 * run.length);
      this.runs.add(needleOf(run, RUN));
    }
  }

  /** Notes a place whose words are not known. */
  unread(place: number): void {
    this.short.add(place);
  }

  /** The places whose words are not looked for, in order. */
  get unsought(): number[] {
    this.settle();
    return [...this.short].sort((a, b) => a - b);
  }

  /** How often each removed passage stands in a text a reader is shown, as it is or in an address's codes, those that
   *  may stand there among them; but for those of one word that is among `own`, the format's. */
  timesIn(text: string, own?: ReadonlySet<string>): Times {
    return this.timesOf([this.whole, this.allowed], text, own);
  }

  /** Whether any of them stands in `text` more often than `times` has it: each held against itself, so that one that
   *  stands less often than it did hides no other. */
  isPast(times: Times, text: string, own?: ReadonlySet<string>): boolean {
    for (const [w, n] of this.timesIn(text, own)) if (n > (times.get(w) ?? 0)) return true;
    return false;
  }

  /** Whether any stands there, one that may too. */
  isIn(text: string): boolean {
    return this.timesIn(text).size > 0;
  }

  /** Whether one that may stands there. */
  inAllowed(text: string): boolean {
    return this.timesOf([this.allowed], text).size > 0;
  }

  /** What of all that was removed a text shows where a reader sees it: what stops the copy, and whether anything is only
   *  to be told of. With `isAside` what may stand in sight stops it too. */
  standing(text: string, isAside = false): Stood {
    this.settle();
    const stops = new Map<string, Standing>();
    const sets = [this.whole, ...(isAside ? [this.allowed] : [])];
    if ([...sets, this.never, this.alike, this.surnames].every(({ size }) => size === 0)) return NOTHING;
    const folds = foldsOf(text);
    const any = (): boolean => true;
    for (const { letters } of this.never.timesIn(folds, any).keys()) {
      const word = this.wordOf(letters);
      stops.set(word.key, { ...word, mayStay: false });
    }
    let isTold = this.alike.isIn(folds, any);
    // From the longest on: what stands only within another thing that was removed goes with that, but not with a page's words.
    const here = sets.flatMap((set) => [...set.timesIn(folds, any).keys()].map(({ letters }) => letters));
    let rest = folds[0]!.letters;
    for (const letters of here.sort((a, b) => b.length - a.length)) {
      if (folds.length === 1 && !rest.includes(letters)) continue;
      if (letters.length <= WITHIN_MOST) rest = rest.replaceAll(letters, " ");
      const word = this.wordOf(letters);
      if (stops.has(word.key)) continue;
      if (this.stays.has(word.key)) isTold = true;
      else stops.set(word.key, { ...word, mayStay: true });
    }
    for (const [letters, many] of this.surnamesIn(text)) {
      // One within a name that stands there whole is told by that.
      const timesOf = (one: string): number => one.split(letters).length - 1;
      if (many <= timesOf(folds[0]!.letters) - timesOf(rest)) continue;
      const { says, isFirm } = this.surnames.get(letters)!;
      const key = `~${letters}`;
      if (isFirm && !this.stays.has(key)) stops.set(key, { key, says, mayStay: true });
      else isTold = true;
    }
    return { stops, isTold };
  }

  // How often each name's last word stands in a text, written with a capital.
  private surnamesIn(text: string): ReadonlyMap<string, number> {
    const many = new Map<string, number>();
    if (this.surnames.size > 0)
      for (const [word] of text.matchAll(/\p{Lu}[\p{L}\p{M}'’-]+/gu)) {
        const { letters } = fold(word.replace(/['’]s$/iu, ""));
        if (this.surnames.has(letters)) many.set(letters, (many.get(letters) ?? 0) + 1);
      }
    return many;
  }

  // What a needle is a way to write, and the key by which the caller says of all such ways at once that they stay.
  private wordOf(letters: string): Omit<Standing, "mayStay"> {
    const of = this.called.get(letters) ?? letters;
    if (typeof of !== "string") return of;
    return { key: keyOf(fold(of).letters), says: of };
  }

  /** What stands for something removed that no words tell, as a picture that another page shows whole. */
  get untold(): Standing {
    return { key: UNTOLD, says: null, mayStay: this.neverStand.size === 0 };
  }
  isLeft(key: string): boolean {
    return this.stays.has(key);
  }

  /** The end of one text and the beginning of the next, where a house number ends the one and its street may begin the
   *  other, as two cells of a row have them; else `null`. */
  static across(before: string | null, now: string): string | null {
    return before !== null && before.length <= ACROSS && isHouse(before) && !isHouse(now)
      ? `${before.trim()} ${now.slice(0, ACROSS)}`
      : null;
  }

  /** How often more a passage stands over the end of one text and the beginning of the next than in either. */
  timesAcross(before: string | null, now: string): Times {
    const joined = Passages.across(before, now);
    if (joined === null) return new Map();
    const alone = this.timesIn(now.slice(0, ACROSS));
    const own = this.timesIn(before!);
    return new Map(
      [...this.timesIn(joined)].flatMap(([w, n]) => {
        const more = n - (alone.get(w) ?? 0) - (own.get(w) ?? 0);
        return more > 0 ? [[w, more] as const] : [];
      }),
    );
  }

  /** Whether the name of a font, or what its program or a colour profile says of itself, has a name that was removed. Nothing
   *  else is looked for there: what such a one says of its licence stands in many a paper. */
  inNameOf(text: string): boolean {
    return this.names.isIn([fold(text)], () => true);
  }
  /** The same of the bytes of such a program. */
  inNamesOf(bytes: Uint8Array): boolean {
    if (this.names.size === 0) return false;
    const s = latin1(bytes);
    const says = (one: string): boolean => this.inNameOf(one.replace(MAKERS, "|"));
    for (const m of s.matchAll(NARROW)) if (says(utf8Of(m[0]))) return true;
    for (const m of s.matchAll(WIDE)) if (says(m[0].replaceAll("\0", ""))) return true;
    return false;
  }

  private get isEmpty(): boolean {
    this.settle();
    return this.whole.size + this.allowed.size + this.ownWords.size === 0;
  }

  private timesOf(sets: readonly Needles[], text: string, own?: ReadonlySet<string>): Times {
    this.settle();
    if (sets.every((set) => set.size === 0)) return new Map();
    const folds = foldsOf(text);
    return new Map(sets.flatMap((set) => [...set.timesIn(folds, (w) => !own?.has(w.letters))]));
  }

  /** Whether a removed passage stands in what a cell states, as it is or with its codes undone, and is no more than what
   *  a reader was shown: `shown` are the texts it stands in there. A number may be shown as a date, or rounded. */
  isUnshown(says: string, shown: readonly Folded[]): boolean {
    if (!Number.isNaN(Number(says))) return false;
    const plain = unescaped(says);
    const both = plain === says ? [says] : [says, plain];
    if (!both.some((one) => this.isIn(one))) return false;
    const folds = both.map((one) => fold(one).letters);
    return !shown.some(({ letters }) => folds.some((one) => letters.includes(one)));
  }

  /** Whether a removed passage, or four of its words together, stands in a text no reader is shown, as it is or with
   *  its escapes undone. Without `figures`, one that is digits alone is not looked for; nor is one, by its letters, that
   *  `isOwn` tells for words of the text's format. */
  inHidden(text: string, figures = true, isOwn?: (letters: string) => boolean): boolean {
    if (this.isEmpty) return false;
    const folds = [fold(text)];
    if (/[%\\]|_x?[0-9a-f]{2,4}_/i.test(text)) folds.push(fold(unescaped(text)));
    return [this.whole, this.allowed, this.ownWords, this.runs].some((set) =>
      set.isIn(folds, (w) => (figures || !w.figure) && !isOwn?.(w.letters)),
    );
  }

  /** Whether a removed passage stands in bytes that are no text as a whole, a picture's or a program's: in a stretch of
   *  them written as text, a byte a letter, two, or in UTF-8. The rest as for `inHidden`. */
  inBytes(bytes: Uint8Array, figures = true, isOwn?: (letters: string) => boolean): boolean {
    if (this.isEmpty) return false;
    const s = latin1(bytes);
    for (const m of s.matchAll(NARROW)) if (this.inHidden(utf8Of(m[0]), figures, isOwn)) return true;
    for (const m of s.matchAll(WIDE)) if (this.inHidden(m[0].replaceAll("\0", ""), figures, isOwn)) return true;
    return false;
  }
}

/** Who made the colour profiles and fonts that programs put into every file: a paper that names one as a seller would
 *  have no copy. */
const MAKERS =
  /hewlett[ -]packard|adobe systems|apple computer|eastman kodak|microsoft corporation|monotype imaging|bitstream vera/gi;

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
  /** Of a PDF alone. */
  readonly followed?: readonly number[];
}

/** The most places a refusal names, and the most words. */
const PLACES_TOLD = 100;
const WORDS_TOLD = 200;

/** Where a copy still shows what was removed, in its own order: at each place what stops the copy, and the places where
 *  something is only to be told of. */
export class StillShown {
  private readonly passages: Passages;
  private readonly all: { readonly place: Extent; readonly stops: readonly Standing[] }[] = [];

  constructor(passages: Passages) {
    this.passages = passages;
  }

  /** Notes what stands at `place`; `isShown` says that something stands there that may not and that no words in `stood` tell.
   *  Answers what stops the copy there, `null` where there is nothing to note. */
  note(place: Extent, stood: Stood = NOTHING, isShown = false): readonly Standing[] | null {
    const { passages } = this;
    const stops = [...stood.stops.values()];
    if (isShown && !passages.isLeft(UNTOLD)) stops.push(passages.untold);
    if (stops.length === 0 && !stood.isTold && !isShown) return null;
    this.all.push({ place, stops });
    return stops;
  }

  /** Whether there is no copy for it. */
  stops(allow: boolean): boolean {
    return this.all.some(({ stops }) => stops.some(({ mayStay }) => !allow || !mayStay));
  }

  /** The places, where no copy is stopped by them; else a refusal naming those that stop it, and what stands there. */
  settled(allow: boolean): readonly Extent[] {
    if (!this.stops(allow)) return this.all.map(({ place }) => place);
    const stopping = this.all.flatMap(({ place, stops }) => {
      const those = stops.filter(({ mayStay }) => !allow || !mayStay);
      return those.length === 0 ? [] : [{ place, those }];
    });
    const words = new Map<string, Omit<StillStands, "at"> & { readonly at: number[] }>();
    for (const [i, { those }] of stopping.entries())
      for (const { key, says, mayStay } of those) {
        if (!words.has(key) && words.size === WORDS_TOLD) continue;
        const one = words.get(key) ?? { key, says: says && shortened(says), mayStay, at: [], many: 0 };
        words.set(key, { ...one, mayStay: one.mayStay && mayStay, many: one.many + 1 });
        if (i < PLACES_TOLD) one.at.push(i);
      }
    const places = stopping.slice(0, PLACES_TOLD).map(({ place }) => place);
    throw new Refused("removal_unproven", "still_shown", null, places, [...words.values()]);
  }
}

/** Adds `more` to `times`. */
export function addTimes(times: Times, more: Times): void {
  for (const [w, n] of more) times.set(w, (times.get(w) ?? 0) + n);
}
