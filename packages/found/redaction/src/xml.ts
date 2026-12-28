// The markup of an office part or a web page as a list of tags and texts, each with where it stands in the source, so
// that a text or an attribute can be replaced and every other character stay as it was. Nothing is expanded but the
// references a comparison needs, and nothing is fetched.

import { HELD_MOST, Room } from "./refusal.ts";

/** An attribute: its name as written, and where its value stands, without its quotes. */
export interface Attr {
  readonly name: string;
  readonly from: number;
  readonly to: number;
}

/** What one block of `Ints` holds. */
const BLOCK = 1 << 14;

/** A list of whole numbers held as four bytes each, their weight taken from `room`. */
export class Ints {
  private readonly blocks: Int32Array[] = [];
  private readonly room: Room;
  length = 0;
  /** What it weighs. */
  weight = 0;
  constructor(room: Room) {
    this.room = room;
  }

  push(n: number): void {
    const [block, at] = [this.length >>> 14, this.length & (BLOCK - 1)];
    const held = this.blocks[block];
    if (held === undefined || at >= held.length) {
      // The first is as large as it has to be, since most parts are small.
      const grown = new Int32Array(block > 0 ? BLOCK : Math.max(64, 2 * (held?.length ?? 0)));
      const more = 4 * (grown.length - (held?.length ?? 0));
      this.room.take(more);
      this.weight += more;
      if (held) grown.set(held);
      this.blocks[block] = grown;
    }
    this.blocks[block]![at] = n;
    this.length++;
  }

  at(i: number): number {
    return this.blocks[i >>> 14]![i & (BLOCK - 1)]!;
  }

  set(i: number, n: number): void {
    this.blocks[i >>> 14]![i & (BLOCK - 1)] = n;
  }
}

/** Things of a markup in their order, each made when it is come to. */
export class Listed<T> {
  readonly length: number;
  private readonly make: (i: number) => T;
  constructor(length: number, make: (i: number) => T) {
    this.length = length;
    this.make = make;
  }

  at(i: number): T | undefined {
    return i >= 0 && i < this.length ? this.make(i) : undefined;
  }

  *[Symbol.iterator](): Generator<T> {
    for (let i = 0; i < this.length; i++) yield this.make(i);
  }

  some(test: (one: T) => boolean): boolean {
    for (let i = 0; i < this.length; i++) if (test(this.make(i))) return true;
    return false;
  }

  filter(test: (one: T) => boolean): T[] {
    const out: T[] = [];
    for (const one of this) if (test(one)) out.push(one);
    return out;
  }
}

// What is held of an element, in this order: where its opening tag begins and ends, where its closing tag does, the
// element it stands in, its name, its first attribute, and the first element after all that stand in it.
const [FROM, OPEN, CLOSE, TO, PARENT, NAME_OF, ATTRS, PAST, OF_ELEMENT] = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

/** An element: its name as written and its local name, where its opening tag stands, where its closing tag does (the
 *  end of its opening tag where it closes itself), its attributes, and the element it stands in. It is made anew each
 *  time it is asked for, so one is known from another by its `index` and never by itself. */
export class Element {
  /** Its place among its markup's elements. */
  readonly index: number;
  private readonly m: Markup;
  constructor(m: Markup, index: number) {
    this.m = m;
    this.index = index;
  }
  private own(what: number): number {
    return this.m.tags.at(this.index * OF_ELEMENT + what);
  }
  get name(): string {
    return this.m.names[this.own(NAME_OF)]!;
  }
  get local(): string {
    return this.m.locals[this.own(NAME_OF)]!;
  }
  get from(): number {
    return this.own(FROM);
  }
  get open(): number {
    return this.own(OPEN);
  }
  get close(): number {
    return this.own(CLOSE);
  }
  get to(): number {
    return this.own(TO);
  }
  get parent(): Element | null {
    const at = this.own(PARENT);
    return at < 0 ? null : new Element(this.m, at);
  }
  get attrs(): Attr[] {
    const { tags, values, names } = this.m;
    const next = (this.index + 1) * OF_ELEMENT + ATTRS;
    const end = next < tags.length ? tags.at(next) : values.length;
    const out: Attr[] = [];
    for (let i = this.own(ATTRS); i < end; i += 3)
      out.push({ name: names[values.at(i)]!, from: values.at(i + 1), to: values.at(i + 2) });
    return out;
  }
  /** The place of the first element after all that stand in it. */
  get past(): number {
    return this.own(PAST);
  }
  /** Whether no element stands in it. */
  get isLeaf(): boolean {
    return this.past === this.index + 1;
  }
  /** The elements that stand in it and in no other within it. */
  *children(): Generator<Element> {
    const end = this.past;
    for (let i = this.index + 1; i < end; i = this.m.tags.at(i * OF_ELEMENT + PAST)) yield new Element(this.m, i);
  }
  /** The first of its children that `test` says yes to. */
  child(test: (e: Element) => boolean): Element | undefined {
    for (const c of this.children()) if (test(c)) return c;
    return undefined;
  }
}

/** A run of character data and the element it stands in. */
export class Text {
  readonly from: number;
  readonly to: number;
  private readonly m: Markup;
  private readonly within: number;
  constructor(m: Markup, from: number, to: number, within: number) {
    this.m = m;
    this.from = from;
    this.to = to;
    this.within = within;
  }
  get in(): Element | null {
    return this.within < 0 ? null : new Element(this.m, this.within);
  }
}

/** A part's markup, held as numbers: a tag of a few bytes would weigh a hundred or more as an object, and a small file
 *  may unpack to millions. `asides` are comments and processing instructions, the declaration it begins with apart; in a
 *  web page also its document type, whatever else `<!` opens, and the end tags of nothing that is open. */
export class Markup {
  readonly source: string;
  readonly tags: Ints;
  readonly values: Ints;
  readonly names: readonly string[];
  readonly locals: readonly string[];
  readonly elements: Listed<Element>;
  readonly texts: Listed<Text>;
  readonly asides: Listed<{ readonly from: number; readonly to: number }>;
  /** What its tags and texts weigh, its source apart. */
  readonly weight: number;
  private readonly runs: Ints;
  constructor(
    source: string,
    held: {
      readonly tags: Ints;
      readonly values: Ints;
      readonly runs: Ints;
      readonly apart: Ints;
      readonly names: readonly string[];
      readonly locals: readonly string[];
      readonly named: number;
    },
  ) {
    const { tags, values, runs, apart } = held;
    this.source = source;
    this.tags = tags;
    this.values = values;
    this.runs = runs;
    this.names = held.names;
    this.locals = held.locals;
    this.weight = tags.weight + values.weight + runs.weight + apart.weight + held.named;
    this.elements = new Listed(tags.length / OF_ELEMENT, (i) => new Element(this, i));
    this.texts = new Listed(
      runs.length / 3,
      (i) => new Text(this, runs.at(3 * i), runs.at(3 * i + 1), runs.at(3 * i + 2)),
    );
    this.asides = new Listed(apart.length / 2, (i) => ({ from: apart.at(2 * i), to: apart.at(2 * i + 1) }));
  }

  /** Tells of every attribute by its element's number, its name and where its value stands, none of them made a thing. */
  eachAttribute(tell: (by: number, name: string, from: number, to: number) => void): void {
    const { tags, values, names } = this;
    let i = 0;
    for (let by = 0; by < this.elements.length; by++) {
      const next = (by + 1) * OF_ELEMENT + ATTRS;
      for (const end = next < tags.length ? tags.at(next) : values.length; i < end; i += 3)
        tell(by, names[values.at(i)]!, values.at(i + 1), values.at(i + 2));
    }
  }

  /** The texts that stand whole in `[from, to]`. */
  *textsIn(from: number, to: number): Generator<Text> {
    let [lo, hi] = [0, this.texts.length];
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.runs.at(3 * mid) < from) lo = mid + 1;
      else hi = mid;
    }
    for (let i = lo; i < this.texts.length && this.runs.at(3 * i) < to; i++) {
      const t = this.texts.at(i)!;
      if (t.to <= to) yield t;
    }
  }
}

const NAMED: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** Text with its character references and XML's five entities expanded; any other is left as written. */
export const expand = (s: string): string =>
  s.includes("&")
    ? s.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (whole, ref: string) => {
        if (ref[0] !== "#") return NAMED[ref] ?? whole;
        const code = /^#x/i.test(ref) ? Number.parseInt(ref.slice(2), 16) : Number.parseInt(ref.slice(1), 10);
        return code <= 0x10ffff ? String.fromCodePoint(code) : whole;
      })
    : s;

const localOf = (name: string): string => name.slice(name.indexOf(":") + 1);

/** The declaration a part begins with, saying no more than one does. */
const DECLARATION =
  /^<\?xml(?:\s+(?:version\s*=\s*["'][\d.]+["']|encoding\s*=\s*["'][\w.-]+["']|standalone\s*=\s*["'](?:yes|no)["']))*\s*\?>/;

const NAME = /[^\s/>=]+/y;
// The white space of a tag, which is less than that of a text.
const SPACE = /[ \t\n\f\r]*/y;

// Tells `take` of the attributes of the tag whose name ends at `at` and whose `>` is at `end`.
function attrsOf(s: string, at: number, end: number, take: (name: string, from: number, to: number) => void): void {
  let i = at;
  while (i < end) {
    SPACE.lastIndex = i;
    SPACE.exec(s);
    i = SPACE.lastIndex;
    if (i >= end) break;
    NAME.lastIndex = i;
    const m = NAME.exec(s);
    if (!m) {
      i++;
      continue;
    }
    const name = m[0];
    i += name.length;
    SPACE.lastIndex = i;
    SPACE.exec(s);
    if (s[SPACE.lastIndex] !== "=") continue;
    SPACE.lastIndex++;
    SPACE.exec(s);
    i = SPACE.lastIndex;
    const quote = s[i];
    if (quote === '"' || quote === "'") {
      const close = s.indexOf(quote, i + 1);
      if (close < 0 || close > end) break;
      take(name, i + 1, close);
      i = close + 1;
    } else {
      const from = i;
      while (i < end && !/[ \t\n\f\r>]/.test(s[i]!)) i++;
      take(name, from, i);
    }
  }
}

// The `>` that ends the tag opened at `lt`, one inside a quoted value passed over; -1 where none does. A quote begins a
// value only as the first of one, as a browser and `found/formats` have it (its `src/tag.ts`), and is otherwise a
// character of a name or of a value with none.
function tagEnd(s: string, lt: number): number {
  let at: "tag" | "space" | "name" | "named" | "equals" | "value" = "tag";
  for (let i = lt + (s[lt + 1] === "/" ? 2 : 1); i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c === 0x3e /* > */) return i;
    if (c === 0x20 || (c >= 0x09 && c <= 0x0d && c !== 0x0b)) {
      if (at === "name") at = "named";
      else if (at !== "named" && at !== "equals") at = "space";
    } else if (at === "equals") {
      at = "value";
      if (c !== 0x22 /* " */ && c !== 0x27 /* ' */) continue;
      i = s.indexOf(s[i]!, i + 1);
      if (i < 0) return -1;
      at = "space";
    } else if (at === "value") continue;
    else if (c === 0x2f /* / */) at = "space";
    else if (at === "tag") continue;
    else if (c === 0x3d /* = */ && at !== "space") at = "equals";
    else at = "name";
  }
  return -1;
}

/** How a source is scanned: `html` lets elements stay open and close out of order, gives a script's, a style's and a
 *  template's content as one text, up to the first end tag of its name as `found/formats` does, and knows the elements that hold nothing. */
export type Dialect = "xml" | "html";

const VOID = new Set("area base br col embed hr img input link meta param source track wbr".split(" "));
const RAW = new Set(["script", "style", "template"]);
const RAW_END = {
  script: /<\/script(?=[\s/>])/gi,
  style: /<\/style(?=[\s/>])/gi,
  template: /<\/template(?=[\s/>])/gi,
};

/** What a name weighs in memory beside its letters, in bytes about. */
const NAME_WEIGHT = 150;

/** The markup of `s`, or null where it is not well formed (`xml`) or a tag never ends. What it weighs is taken from
 *  `room`, past which the file is too large. */
export function scan(s: string, dialect: Dialect = "xml", room: Room = new Room(HELD_MOST)): Markup | null {
  const html = dialect === "html";
  const [tags, values, runs, apart] = [new Ints(room), new Ints(room), new Ints(room), new Ints(room)];
  const names: string[] = [];
  const locals: string[] = [];
  const numbers = new Map<string, number>();
  let named = 0;
  const numberOf = (name: string): number => {
    const known = numbers.get(name);
    if (known !== undefined) return known;
    const weight = NAME_WEIGHT + 2 * name.length;
    room.take(weight);
    named += weight;
    numbers.set(name, names.length);
    names.push(name);
    locals.push(html ? name.toLowerCase() : localOf(name));
    return names.length - 1;
  };
  const get = (e: number, what: number): number => tags.at(e * OF_ELEMENT + what);
  const localIn = (e: number): string => locals[get(e, NAME_OF)]!;
  /** The innermost element that is open, or -1. */
  let open = -1;
  // How many elements of each name stand open in a web page, so that an end tag of none is passed over at once.
  const standing = new Map<string, number>();
  const count = (name: string, by: number): void => {
    if (html) standing.set(name, (standing.get(name) ?? 0) + by);
  };
  const end = (e: number, close: number, to: number): void => {
    tags.set(e * OF_ELEMENT + CLOSE, close);
    tags.set(e * OF_ELEMENT + TO, to);
    tags.set(e * OF_ELEMENT + PAST, tags.length / OF_ELEMENT);
  };
  let at = DECLARATION.exec(s.slice(0, 200))?.[0].length ?? 0;
  const text = (from: number, to: number, within = open): void => {
    if (to <= from) return;
    runs.push(from);
    runs.push(to);
    runs.push(within);
  };
  const aside = (from: number, to: number): void => {
    apart.push(from);
    apart.push(to);
  };
  while (at < s.length) {
    let lt = s.indexOf("<", at);
    // In a web page a `<` that opens no name is text.
    while (html && lt >= 0 && !/[a-z/!?]/i.test(s[lt + 1] ?? "")) lt = s.indexOf("<", lt + 1);
    if (lt < 0) {
      text(at, s.length);
      break;
    }
    text(at, lt);
    const until = (mark: string, from: number): number => {
      const i = s.indexOf(mark, from);
      return i < 0 ? -1 : i + mark.length;
    };
    if (s.startsWith("<!--", lt) || s.startsWith("<?", lt)) {
      const past = s[lt + 1] === "?" ? until(html ? ">" : "?>", lt) : until("-->", lt + 4);
      if (past < 0 && !html) return null;
      at = past < 0 ? s.length : past;
      aside(lt, at);
      continue;
    }
    if (s.startsWith("<![CDATA[", lt)) {
      const past = until("]]>", lt);
      if (past < 0) return null;
      if (html) aside(lt, past);
      else text(lt, past);
      at = past;
      continue;
    }
    // Any `>` ends a declaration, in quotes or not.
    const gt = s[lt + 1] === "!" ? s.indexOf(">", lt) : tagEnd(s, lt);
    if (gt < 0) return null;
    at = gt + 1;
    if (s[lt + 1] === "!") {
      // A document type may declare entities of its own, whose words would stand in no text.
      if (!html) return null;
      aside(lt, at);
      continue;
    }
    if (s[lt + 1] === "/") {
      const name = html ? (/^[^\s/>]*/.exec(s.slice(lt + 2, gt))?.[0] ?? "") : s.slice(lt + 2, gt).trim();
      let e = open;
      if (html) {
        const local = name.toLowerCase();
        if (!standing.get(local)) {
          aside(lt, at);
          continue;
        }
        while (e >= 0 && localIn(e) !== local) {
          end(e, lt, lt);
          count(localIn(e), -1);
          e = get(e, PARENT);
        }
      } else if (e < 0 || names[get(e, NAME_OF)] !== name) return null;
      if (e < 0) return null;
      end(e, lt, at);
      count(localIn(e), -1);
      open = get(e, PARENT);
      continue;
    }
    NAME.lastIndex = lt + 1;
    const name: string = NAME.exec(s)?.[0] ?? "";
    if (name === "") return null;
    const e = tags.length / OF_ELEMENT;
    // In the order of `OF_ELEMENT`'s fields.
    tags.push(lt);
    tags.push(at);
    tags.push(at);
    tags.push(at);
    tags.push(open);
    tags.push(numberOf(name));
    tags.push(values.length);
    tags.push(e + 1);
    attrsOf(s, lt + 1 + name.length, s[gt - 1] === "/" ? gt - 1 : gt, (named, from, to) => {
      values.push(numberOf(named));
      values.push(from);
      values.push(to);
    });
    const local = localIn(e);
    if (html && RAW.has(local)) {
      const ending = RAW_END[local as keyof typeof RAW_END];
      ending.lastIndex = at;
      const last = ending.exec(s)?.index ?? -1;
      const close = last < 0 ? s.length : last;
      // One with nothing in it is a text all the same, so that the texts are numbered as they were read.
      runs.push(at);
      runs.push(close);
      runs.push(e);
      at = last < 0 ? s.length : tagEnd(s, last) + 1 || s.length;
      end(e, close, at);
      continue;
    }
    if (s[gt - 1] === "/" ? !html || VOID.has(local) : html && VOID.has(local)) continue;
    open = e;
    count(local, 1);
  }
  if (open >= 0 && !html) return null;
  for (let e = open; e >= 0; e = get(e, PARENT)) end(e, s.length, s.length);
  return new Markup(s, { tags, values, runs, apart, names, locals, named });
}

/** An attribute's value, its references expanded, by its name as written or, with none so named, its local name. */
export function valueOf(m: Markup, e: Element, name: string): string | null {
  const a = e.attrs.find((x) => x.name === name) ?? e.attrs.find((x) => localOf(x.name) === name);
  return a ? expand(m.source.slice(a.from, a.to)) : null;
}

/** The text of an element and of all in it, its references expanded. */
export function textIn(m: Markup, e: Element): string {
  let out = "";
  for (const t of m.textsIn(e.open, e.close)) out += textOf(m, t);
  return out;
}

/** One text's words, its references expanded or, in a CDATA section, as they stand. */
export function textOf(m: Markup, t: Pick<Text, "from" | "to">): string {
  const s = m.source.slice(t.from, t.to);
  return s.startsWith("<![CDATA[") ? s.slice(9, -3) : expand(s);
}

/** `text` as markup may hold it, in an element or a quoted attribute. */
export const escapeXml = (text: string): string =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Replacements in a source: each a range and what stands there instead. A range inside one already replaced whole
 *  falls away with it. What they weigh is taken from `room`, where one is given, and given back by `done`. */
export class Edits {
  /** Of each, where it begins and ends, and what stands there instead: the number of one of `texts`, or -1 less the
   *  number it is named by. */
  private readonly list: Ints;
  private readonly texts: string[] = [];
  private readonly room: Room;
  private readonly nameOf: (n: number) => string;
  private weight = 0;
  /** `nameOf` gives the name of a number, for ranges that `name` puts one in the place of. */
  constructor(room: Room = new Room(HELD_MOST), nameOf: (n: number) => string = String) {
    this.room = room;
    this.list = new Ints(room);
    this.nameOf = nameOf;
  }

  /** Whether anything is replaced. */
  get any(): boolean {
    return this.list.length > 0;
  }

  /** Puts `text` in the place of `[from, to)`. */
  put(from: number, to: number, text: string): void {
    // Most of them put the same in the place of one after another.
    if (this.texts.at(-1) !== text) {
      const weight = TEXT_WEIGHT + 2 * text.length;
      this.room.take(weight);
      this.weight += weight;
      this.texts.push(text);
    }
    this.add(from, to, this.texts.length - 1);
  }

  /** Puts the name of `n` in the place of `[from, to)`. */
  name(from: number, to: number, n: number): void {
    this.add(from, to, -1 - n);
  }

  private add(from: number, to: number, what: number): void {
    this.list.push(from);
    this.list.push(to);
    this.list.push(what);
  }

  /** The source with every replacement made, in pieces. */
  *pieces(source: string): Generator<string> {
    const { list } = this;
    const order = new Int32Array(list.length / 3).map((_, i) => i);
    const [from, to] = [(i: number): number => list.at(3 * i), (i: number): number => list.at(3 * i + 1)];
    order.sort((a, b) => from(a) - from(b) || to(b) - to(a) || b - a);
    let at = 0;
    for (const i of order) {
      if (from(i) < at || (from(i) === at && to(i) < at)) continue;
      if (from(i) > at) yield source.slice(at, from(i));
      const what = list.at(3 * i + 2);
      const text = what < 0 ? this.nameOf(-1 - what) : this.texts[what]!;
      if (text !== "") yield text;
      at = Math.max(at, to(i));
    }
    if (at < source.length) yield source.slice(at);
  }

  /** The source with every replacement made. */
  apply(source: string): string {
    let out = "";
    for (const piece of this.pieces(source)) out += piece;
    return out;
  }

  /** Gives back what the replacements weigh, once they are made. */
  done(): void {
    this.room.give(this.weight + this.list.weight);
  }
}

/** What a text put in another's place weighs in memory beside its letters, in bytes about. */
const TEXT_WEIGHT = 50;

/** What a text weighs in memory: a byte a letter, or two where one of them asks for it. */
export const weightOf = (text: string): number => (/[^\0-\xff]/.test(text) ? 2 : 1) * text.length;

/** Whether a character is white space, as `\s` has it. */
const isBlank = (c: number): boolean =>
  c <= 32
    ? c === 32 || (c >= 9 && c <= 13)
    : c >= 0xa0 && (c === 0xa0 || (c >= 0x1680 && /\s/.test(String.fromCharCode(c))));

const AT_ONCE = 1 << 15;

/** `text` without its white space. A pattern would hold every blank of a long text as a thing of its own. */
export function bare(text: string): string {
  let out = "";
  const kept = new Uint16Array(Math.min(AT_ONCE, text.length));
  for (let at = 0; at < text.length; at += AT_ONCE) {
    const end = Math.min(text.length, at + AT_ONCE);
    let count = 0;
    for (let i = at; i < end; i++) {
      const c = text.charCodeAt(i);
      if (!isBlank(c)) kept[count++] = c;
    }
    out += String.fromCharCode(...kept.subarray(0, count));
  }
  return out;
}
