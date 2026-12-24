// What of a page is its content. A page is gone over once before any of its text is given, since what is content is
// told by the whole of it: whether it marks its main content anywhere, and where each element ends. What is kept of
// that pass is the places set aside and none of the page's text.

import { readBounds } from "@civicsmith/found-runtime-limits";
import { type Decoded, type TextView, WINDOW, type Window } from "../text/view.ts";
import { isVisible } from "../units.ts";
import { readable } from "./entities.ts";
import { isNotice, mayBeNotice, type NameTraits, standingOf, traitsOf } from "./names.ts";
import { type Rest, Scan, scanned, type Tokens, textEnd } from "./scan.ts";

/** Places of the page set aside, in order. `parts` says that what stands on either side is apart, as two paragraphs
 * are; else it is told apart as two words are. */
export type Aside = { readonly from: number; readonly to: number; readonly parts: boolean };

/** What the first pass over a page found. */
export type Plan = {
  readonly aside: readonly Aside[];
  /** The page's head, and where a tag that never ends begins, from where all is text. */
  readonly head: { readonly from: number; readonly to: number } | null;
  readonly literal: number | null;
  /** What of the markup never ends: what is no text, and all after it is then passed over; or a tag, and all after it is
   * then text. */
  readonly unended: "passed-over" | "text" | null;
  /** The tags read in part, and whether the page was judged at all. */
  readonly overlong: number;
  /** Whether words are set aside that may be the page's content, for all a tag read in part tells. */
  readonly untold: boolean;
  readonly judged: boolean;
  readonly decoded: Decoded;
};

// The tokens of a page kept to judge it by. A page of more is read whole with nothing set aside: its words are all
// there, its menus among them.
const MOST_TOKENS: number = readBounds.reading.page_tokens.standard;
// The names of elements told apart; an element of a further name is as one that is never closed.
const MOST_NAMES: number = readBounds.reading.page_names.standard;
// A notice is short: a block of more characters is none.
const NOTICE_CHARS = 400;

// The tokens gone over between two turns given to the host.
const SLICE = 65_536;

/** Counts a step of long work: the host's turn to wait for, each time one is due. */
type Step = () => Promise<void> | undefined;
function stepsOf(view: TextView): Step {
  let left = SLICE;
  return () => {
    if (--left > 0) return undefined;
    left = SLICE;
    return view.breathe();
  };
}

// A token's kind, in the low two bits of what is kept of it.
const TEXT = 0;
const START = 1;
const END = 2;
const GAP = 3;

// A start tag: whether an end tag may close it, what its name and attributes make it, and what its content did.
const CLOSES = 1 << 2;
const NAVIGATION = 1 << 3;
const LANDMARK = 1 << 4;
const OVERLAY = 1 << 5;
const NAMED = 1 << 6;
const ROLE_MAIN = 1 << 7;
const TO_PLACE = 1 << 8;
const SET_ASIDE = 1 << 9;
const UNTOLD = 1 << 10;
// A tag's name, by its number, above them.
const NAME_AT = 12;

// A text: whether it shows, whether a notice may begin with it, its length up to one more than a notice's, and what it
// does to a sentence.
const SHOWS = 1 << 2;
const OPENS_NOTICE = 1 << 3;
const LENGTH_AT = 4;
const LENGTH = 0x1ff;
const PROSE_AT = 13;

// ---- sentences ----

// A sentence is two words or more, then one that a stop ends. A text's work on one is what it makes of each number of
// words that may stand before it (none, one, two or more): the number after it, and whether a sentence ended in it,
// three bits each. So the work of two texts in a row is told from the works of each, and a block's from its parts.
const step = (work: number, before: number): number => (work >> (before * 3)) & 7;
const FOUND = 4;
const workOf = (next: (before: number) => number): number => next(0) | (next(1) << 3) | (next(2) << 6);
const NOTHING = workOf((n) => n);
const ALL_FOUND = workOf(() => FOUND);

/** The work of one text and then another. */
const then = (first: number, second: number): number =>
  workOf((n) => {
    const a = step(first, n);
    const b = step(second, a & 3);
    return (b & 3) | ((a | b) & FOUND);
  });

const WORD = /^[\p{L}\p{N}'’-]+$/u;
const LAST_WORD = /^[\p{L}\p{N}'’-]+[.!?]$/u;
const WORD_ENDS = /[\p{L}\p{N}'’-]$/u;

function proseOf(text: string): number {
  let work = NOTHING;
  for (const word of text.split(" ")) {
    if (word === "") continue;
    if (WORD.test(word)) work = workOf((n) => Math.min(2, (step(work, n) & 3) + 1) | (step(work, n) & FOUND));
    else {
      const ends = LAST_WORD.test(word);
      const after = WORD_ENDS.test(word) ? 1 : 0;
      work = workOf((n) => {
        const now = step(work, n);
        return after | (now & FOUND) | (ends && (now & 3) === 2 ? FOUND : 0);
      });
    }
    if ((work & ALL_FOUND) === ALL_FOUND) return work;
  }
  return work;
}

// ---- the tokens ----

const grown = <A extends Uint32Array | Int32Array>(from: A, to: A): A => {
  to.set(from);
  return to;
};

/** The page's tokens as they are kept: where each begins, and what it is. */
class Page implements Tokens {
  count = 0;
  at: Uint32Array = new Uint32Array(1024);
  is: Uint32Array = new Uint32Array(1024);
  /** Whether the page has more tokens than are kept, and is not judged. */
  over = false;
  readonly names: string[] = [];
  readonly decoded: Decoded = { replaced: 0, chars: 0 };
  private readonly numbers = new Map<string, number>();
  private readonly view: TextView;
  constructor(view: TextView) {
    this.view = view;
  }

  private add(from: number, is: number): void {
    if (this.over) return;
    if (this.count === MOST_TOKENS) {
      this.over = true;
      this.count = 0;
      this.at = this.is = new Uint32Array(0);
      return;
    }
    if (this.count === this.at.length) {
      this.at = grown(this.at, new Uint32Array(this.count * 2));
      this.is = grown(this.is, new Uint32Array(this.count * 2));
    }
    this.at[this.count] = from;
    this.is[this.count++] = is;
  }
  private numberOf(name: string): number | null {
    let number = this.numbers.get(name);
    if (number === undefined) {
      if (this.names.length === MOST_NAMES) return null;
      number = this.names.length;
      this.names.push(name);
      this.numbers.set(name, number);
    }
    return number;
  }

  text(window: Window, from: number, to: number): void {
    const raw = this.view.text(window, from, to, this.decoded);
    if (this.over) return;
    const text = readable(raw);
    const shows = isVisible(text);
    const is =
      TEXT |
      (shows ? SHOWS : 0) |
      (shows && mayBeNotice(text) ? OPENS_NOTICE : 0) |
      (Math.min(text.length, NOTICE_CHARS + 1) << LENGTH_AT) |
      (proseOf(text) << PROSE_AT);
    const last = this.is[this.count - 1] ?? GAP;
    // The parts of a text longer than a window are one token.
    if (this.count > 0 && (last & 3) === TEXT) {
      const length = Math.min(NOTICE_CHARS + 1, ((last >> LENGTH_AT) & LENGTH) + text.length);
      const work = then(last >>> PROSE_AT, proseOf(text));
      this.is[this.count - 1] =
        (last & SHOWS ? last & OPENS_NOTICE : is & OPENS_NOTICE) |
        ((last | is) & SHOWS) |
        (length << LENGTH_AT) |
        (work << PROSE_AT);
    } else this.add(window.at + from, is);
  }
  start(name: string, attributes: string, closes: boolean, from: number, _to: number, rest: Rest | null): void {
    if (this.over) return;
    const number = this.numberOf(name);
    const s = standingOf(name, attributes, rest !== null);
    const is =
      START |
      (closes && number !== null ? CLOSES : 0) |
      (s.navigation ? NAVIGATION : 0) |
      (s.landmark ? LANDMARK : 0) |
      (s.overlay ? OVERLAY : 0) |
      (s.named ? NAMED : 0) |
      (s.roleMain ? ROLE_MAIN : 0) |
      (s.toPlace ? TO_PLACE : 0) |
      (s.untold ? UNTOLD : 0);
    this.add(from, is | ((number ?? MOST_NAMES) << NAME_AT));
  }
  end(name: string, from: number): void {
    if (this.over) return;
    this.add(from, END | ((this.numberOf(name) ?? MOST_NAMES) << NAME_AT));
  }
  gap(from: number): void {
    this.add(from, GAP);
  }
}

/** A stretch of tokens, `to` not of it. */
type Stretch = { readonly from: number; readonly to: number };

/** A page being judged: which of its stretches are its content, and what in them is set aside. */
class Judged {
  stretches: readonly Stretch[];
  readonly page: Page;
  /** Of a start tag, the token that ends its element, when that is after it. */
  readonly ends: Int32Array;
  /** Of a token set aside, the first after its element; else 0. */
  readonly past: Int32Array;
  readonly step: Step;
  constructor(page: Page, step: Step) {
    this.page = page;
    this.step = step;
    this.ends = new Int32Array(page.count);
    this.past = new Int32Array(page.count);
    this.stretches = [{ from: 0, to: page.count }];
  }

  /** Every token of the content in order; `visit` is given each one set aside once, for its element. */
  async each(visit: (token: number, is: number, aside: boolean) => void): Promise<void> {
    let i = 0;
    for (const s of this.stretches) {
      i = Math.max(i, s.from);
      while (i < s.to) {
        const past = this.past[i] ?? 0;
        visit(i, this.page.is[i] ?? GAP, past > 0);
        i = past > 0 ? past : i + 1;
        const turn = this.step();
        if (turn !== undefined) await turn;
      }
    }
  }

  /** Finds the end of each element of the content: an end tag closes the last of its name still open. */
  async pair(): Promise<void> {
    const { ends } = this;
    // While an element is open, `ends` holds the one of its name opened before it, below zero.
    const open = new Int32Array(this.page.names.length + 1).fill(-1);
    await this.each((i, is, aside) => {
      if (aside || !((is & 3) === START || (is & 3) === END)) return;
      const name = is >>> NAME_AT;
      if ((is & 3) === START) {
        ends[i] = -1;
        if ((is & CLOSES) === 0) return;
        ends[i] = -((open[name] ?? -1) + 2);
        open[name] = i;
        return;
      }
      const start = name === MOST_NAMES ? -1 : (open[name] ?? -1);
      ends[i] = -1;
      if (start < 0) return;
      open[name] = -(ends[start] ?? -1) - 2;
      ends[start] = i;
      ends[i] = start;
    });
  }

  /** Sets aside each element of these marks, or its tag alone where it has no end. */
  async drop(marks: number): Promise<void> {
    const { ends, past } = this;
    await this.each((i, is, aside) => {
      if (!aside && (is & 3) === START && (is & marks) !== 0) past[i] = Math.max(i, ends[i] ?? -1) + 1;
    });
  }

  /** The insides of the outermost elements of a name, or null where the content has none that ends. */
  async within(name: string): Promise<readonly Stretch[] | null> {
    const number = this.page.names.indexOf(name);
    const found: Stretch[] = [];
    let until = 0;
    await this.each((i, is, aside) => {
      const end = this.ends[i] ?? -1;
      if (aside || i < until || (is & 3) !== START || is >>> NAME_AT !== number || end <= i) return;
      found.push({ from: i + 1, to: end });
      until = end;
    });
    return found.length > 0 ? found : null;
  }

  /** Whether an element of the content has a mark, but for one in an element that may be the page's navigation. */
  async has(mark: number): Promise<boolean> {
    let found = false;
    let until = 0;
    await this.each((i, is, aside) => {
      if (aside || i < until || (is & 3) !== START) return;
      found ||= (is & mark) !== 0;
      if ((is & UNTOLD) !== 0) until = this.ends[i] ?? 0;
    });
    return found;
  }

  /** Whether one of these stretches stands in an element that may be the page's navigation, and words that show in
   * neither: were it that, they might be the page's content. */
  async untold(stretches: readonly Stretch[]): Promise<boolean> {
    let [first, last] = [this.page.count, -1];
    // Where the last of those elements to begin begins, and where the first of them to end ends.
    let [from, to] = [-1, this.page.count];
    let k = 0;
    await this.each((i, is, aside) => {
      if (aside) return;
      while ((stretches[k]?.to ?? i + 1) <= i) k++;
      const next = stretches[k];
      if ((is & 3) === TEXT && (is & SHOWS) !== 0 && (next === undefined || i < next.from)) {
        first = Math.min(first, i);
        last = i;
      } else if ((is & 3) === START && (is & UNTOLD) !== 0 && next !== undefined && i < next.from) {
        const end = this.ends[i] ?? -1;
        if (end > next.from) [from, to] = [i, Math.min(to, end)];
      }
    });
    return from >= 0 && (first < from || last > to);
  }
}

// ---- the judgement of a block ----

// What a block's text stands under, inside the block: a bit for each pair of links open (none, one, two, more) and
// controls open.
const under = (links: number, controls: number): number => 1 << (Math.min(links, 3) * 4 + Math.min(controls, 3));
function moved(standing: number, links: number, controls: number): number {
  if (standing === 0 || (links === 0 && controls === 0)) return standing;
  let out = 0;
  for (let p = 0; p < 16; p++) if ((standing & (1 << p)) !== 0) out |= under((p >> 2) + links, (p & 3) + controls);
  return out;
}

// What a block holds, above the sixteen bits its text stands under.
const TEXTED = 1 << 16;
const LINKS = 1 << 17;
const CONTROLS = 1 << 18;
const LISTS = 1 << 19;
/** Text in a card inside a link, which is no menu's entry. */
const CARDED = 1 << 20;
/** Text in what a link around the block would make a card. */
const IN_CARD = 1 << 21;
/** An element that may be the page's navigation, and then no part of what the block is judged by. */
const UNSURE = 1 << 22;

// The fields of an open block, side by side in one array: its start tag, what it holds, the links and controls open in
// it that nothing closes, the length of its text, what that does to a sentence, and its first and last text that shows.
const FIELDS = 8;
const [OF, HOLDS, OPEN_LINKS, OPEN_CONTROLS, CHARS, PROSE, FIRST, LAST] = [0, 1, 2, 3, 4, 5, 6, 7] as const;

/** Marks the blocks of the content that are furniture by what they hold: only links that are no list, only controls, a
 * notice, a link past something; and, beside marked content, a block named as furniture that holds no sentence. False
 * when the source did not give the page's bytes. */
async function judgeBlocks(judged: Judged, view: TextView, marked: boolean): Promise<boolean> {
  const { page, ends } = judged;
  const { is: kept } = page;
  const traits: readonly NameTraits[] = page.names.map(traitsOf);
  const plain: NameTraits = traitsOf("");
  let blocks: Int32Array = new Int32Array(FIELDS * 64);
  let depth = -1;
  const field = (at: number, of: number): number => blocks[at * FIELDS + of] ?? 0;
  const put = (at: number, of: number, value: number): void => {
    blocks[at * FIELDS + of] = value;
  };
  const open = (token: number): void => {
    depth++;
    if ((depth + 1) * FIELDS > blocks.length) blocks = grown(blocks, new Int32Array(blocks.length * 2));
    blocks.set([token, 0, 0, 0, 0, NOTHING, -1, -1], depth * FIELDS);
  };
  open(-1);

  // The texts between two tags are one, a gap in it a space.
  const run = { shows: false, chars: 0, first: -1, last: -1 };
  const told = (): void => {
    if (run.shows) {
      put(depth, HOLDS, field(depth, HOLDS) | TEXTED | under(field(depth, OPEN_LINKS), field(depth, OPEN_CONTROLS)));
      put(depth, CHARS, Math.min(NOTICE_CHARS + 1, field(depth, CHARS) + run.chars));
      if (field(depth, FIRST) < 0) put(depth, FIRST, run.first);
      put(depth, LAST, run.last);
    }
    Object.assign(run, { shows: false, chars: 0, first: -1, last: -1 });
  };

  // Folds the block in hand into the one around it.
  const fold = (): void => {
    const t = traits[(kept[field(depth, OF)] ?? 0) >>> NAME_AT] ?? plain;
    const holds = field(depth, HOLDS);
    const around = depth - 1;
    const links = field(around, OPEN_LINKS);
    let all =
      field(around, HOLDS) |
      moved(holds & 0xffff, links + (t.link ? 1 : 0), field(around, OPEN_CONTROLS) + (t.control ? 1 : 0));
    all |= holds & (TEXTED | LINKS | CONTROLS | LISTS | CARDED | UNSURE);
    if (((kept[field(depth, OF)] ?? 0) & UNTOLD) !== 0) all |= UNSURE;
    if (t.link) all |= LINKS;
    if (t.control && !t.label) all |= CONTROLS;
    if (t.listing) all |= LISTS;
    if ((links > 0 || t.link) && (holds & IN_CARD) !== 0) all |= CARDED;
    if (links > 0 && t.card && (holds & TEXTED) !== 0) all |= CARDED;
    if ((holds & (t.card ? TEXTED : IN_CARD)) !== 0) all |= IN_CARD;
    put(around, HOLDS, all);
    put(around, CHARS, Math.min(NOTICE_CHARS + 1, field(around, CHARS) + field(depth, CHARS)));
    if (!t.noProse) put(around, PROSE, then(field(around, PROSE), field(depth, PROSE)));
    if (field(around, FIRST) < 0) put(around, FIRST, field(depth, FIRST));
    if (field(depth, LAST) >= 0) put(around, LAST, field(depth, LAST));
    depth = around;
  };

  // The blocks a notice may be, asked of their texts once all blocks are told. Blocks in one another often hold the
  // same text, which is then read once.
  const asked: number[] = [];
  const judge = (token: number, is: number): void => {
    const t = traits[is >>> NAME_AT] ?? plain;
    const holds = field(depth, HOLDS);
    const loose = (holds & 1) !== 0 || (holds & CARDED) !== 0;
    const short = field(depth, CHARS) <= NOTICE_CHARS;
    const acts = (holds & (LINKS | CONTROLS)) !== 0;
    const listed = (holds & CONTROLS) === 0 && (t.listing || (holds & LISTS) !== 0);
    const named = marked && (is & NAMED) !== 0 && (step(field(depth, PROSE), 0) & FOUND) === 0;
    const sure = (holds & UNSURE) === 0;
    if (named || (sure && t.bar && !loose && acts && !listed)) kept[token] = is | SET_ASIDE;
    else if (sure && short && (t.notice || (is & TO_PLACE) !== 0)) {
      const first = field(depth, FIRST);
      if (first >= 0 && ((kept[first] ?? 0) & OPENS_NOTICE) !== 0) asked.push(token, first, field(depth, LAST));
    }
  };

  await judged.each((i, is, aside) => {
    const kind = aside ? GAP : is & 3;
    if (kind === TEXT) {
      const shows = (is & SHOWS) !== 0;
      run.chars += (is >> LENGTH_AT) & LENGTH;
      if (shows && !run.shows) run.first = i;
      if (shows) run.last = i;
      run.shows ||= shows;
      put(depth, PROSE, then(field(depth, PROSE), is >>> PROSE_AT));
      return;
    }
    if (kind === GAP) {
      run.chars++;
      return;
    }
    told();
    const other = ends[i] ?? -1;
    if (kind === START) {
      const t = traits[is >>> NAME_AT] ?? plain;
      if (other > i) open(i);
      // One that nothing closes holds to the end of the element it stands in.
      else if (t.link) {
        put(depth, OPEN_LINKS, Math.min(3, field(depth, OPEN_LINKS) + 1));
        put(depth, HOLDS, field(depth, HOLDS) | LINKS);
      } else if (t.input) put(depth, HOLDS, field(depth, HOLDS) | CONTROLS);
      else if (t.control) {
        put(depth, OPEN_CONTROLS, Math.min(3, field(depth, OPEN_CONTROLS) + 1));
        if (!t.label) put(depth, HOLDS, field(depth, HOLDS) | CONTROLS);
      }
      return;
    }
    if (other < 0) return;
    // Blocks begun in this one that end after it are a part of it.
    while (field(depth, OF) > other) fold();
    if (field(depth, OF) !== other) return;
    judge(other, kept[other] ?? 0);
    fold();
  });

  const text = textsOf(judged, view);
  for (let k = 0; k < asked.length; k += 3) {
    const [token = 0, first = 0, last = 0] = asked.slice(k, k + 3);
    const said = await text(first, last);
    if (said === null) return false;
    const is = kept[token] ?? 0;
    const notice = traits[is >>> NAME_AT]?.notice === true && isNotice(said);
    if (notice || ((is & TO_PLACE) !== 0 && /^skip to/i.test(said))) kept[token] = is | SET_ASIDE;
  }
  return true;
}

/** Reads short blocks of a page, each from its first text that shows to its last. Blocks that overlap in many ways would
 * be read many times, so what is read for them all is held to a few times the page; a block past that reads as none. */
function textsOf(judged: Judged, view: TextView): (first: number, last: number) => Promise<string | null> {
  const { page, past, step } = judged;
  let left = 4 * (page.count + view.size) + WINDOW;
  let window: Window | null = null;
  let same = { first: -1, last: -1, text: "" };
  return async (first, last) => {
    const turn = step();
    if (turn !== undefined) await turn;
    if (same.first === first && same.last === last) return same.text;
    let text = "";
    for (let i = first; i <= last && left > 0; i = Math.max(i + 1, past[i] ?? 0), left--) {
      const due = step();
      if (due !== undefined) await due;
      const kind = (past[i] ?? 0) > 0 ? GAP : (page.is[i] ?? GAP) & 3;
      if (kind === GAP) text += " ";
      if (kind !== TEXT) continue;
      const from = page.at[i] ?? 0;
      const to = i + 1 < page.count ? (page.at[i + 1] ?? view.size) : view.size;
      if (window === null || from < window.at || to > window.at + window.marks.length) {
        window = await view.window(from);
        if (window === null) return null;
        left -= window.marks.length;
      }
      text += readable(view.text(window, from - window.at, Math.min(to - window.at, window.marks.length)));
    }
    same = { first, last, text: left > 0 ? text.replace(/\s+/g, " ").trim() : "" };
    return same.text;
  };
}

// ---- the plan ----

/** The page's places that are no content of it. */
async function asideOf(judged: Judged, size: number): Promise<readonly Aside[]> {
  const { page } = judged;
  const startOf = (token: number): number => (token < page.count ? (page.at[token] ?? size) : size);
  const out: Aside[] = [];
  let i = 0;
  for (const s of judged.stretches) {
    if (s.from > i) out.push({ from: startOf(i), to: startOf(s.from), parts: true });
    i = Math.max(i, s.from);
    while (i < s.to) {
      const past = judged.past[i] ?? 0;
      if (past > 0) out.push({ from: startOf(i), to: startOf(past), parts: false });
      i = past > 0 ? past : i + 1;
      const turn = judged.step();
      if (turn !== undefined) await turn;
    }
  }
  if (i < page.count) out.push({ from: startOf(i), to: size, parts: true });
  return out;
}

/** Goes over a page and says what of it is content, or null when the source did not give its bytes. */
// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
// canon:ctbwte — A paragraph of a captured web page is an indexed unit and can be cited
export async function planOf(view: TextView): Promise<Plan | null> {
  const page = new Page(view);
  const scan = new Scan(page, "sought");
  if (!(await scanned(view, scan, view.start, view.size))) return null;
  const { head, literal } = scan;
  if (literal !== null) {
    for (let at = literal; at < view.size; ) {
      const window = await view.window(at);
      if (window === null) return null;
      const to = window.last ? window.marks.length : textEnd(window.marks, window.marks.length);
      page.text(window, 0, to);
      at += to;
    }
  }
  const { overlong } = scan;
  const unended: Plan["unended"] = scan.unended ? "passed-over" : literal !== null ? "text" : null;
  const found = { head, literal, unended, overlong, judged: !page.over, decoded: page.decoded };
  if (page.over) return { ...found, untold: false, aside: [] };

  const judged = new Judged(page, stepsOf(view));
  await judged.pair();
  await judged.drop(NAVIGATION);
  await judged.pair();
  const content = (await judged.within("main")) ?? (await judged.within("article"));
  const marked = content !== null || (await judged.has(ROLE_MAIN));
  const untold = content !== null && overlong > 0 && (await judged.untold(content));
  if (content !== null) judged.stretches = content;
  else await judged.drop(LANDMARK);
  await judged.pair();
  if (!(await judgeBlocks(judged, view, marked))) return null;
  await judged.drop(OVERLAY | SET_ASIDE);
  return { ...found, untold, aside: await asideOf(judged, view.size) };
}
