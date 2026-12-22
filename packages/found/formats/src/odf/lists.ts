// The numbers an OpenDocument part's lists and headings are shown with. The file states where each list begins or goes
// on and how each level counts and is written, and a program counts as it shows the text; so they are counted here in
// the same order; a form that is not read is not guessed.
//
// They are counted as LibreOffice 24.2 shows them, which writes most of these files. In a text, a list that is not said
// to go on begins again; an item that holds only a list of its own has no number and is passed over by the count, unless
// no item stands before it, when it counts; and a paragraph after an item's first has none. In a deck the lists of a
// shape are none to the program: its paragraphs of one level are counted on while their numbers are of one form, until
// one of a level above, whatever lists the file puts them in, and each shows its own level's number alone.

import { owned } from "../docx/kept.ts";
import { written } from "../docx/numbering.ts";
import { Nearest } from "../office/nearest.ts";
import type { Gathered } from "../office/parts.ts";
import type { Attributes } from "../office/scan.ts";

const LEVEL_STYLE = /^text:(?:list-level-style-(number|bullet|image)|(outline)-level-style)$/;
/** The most levels a list has. */
const LEVELS = 10;
/** The most characters of a number: one longer is no number a reader would know a clause by. */
const NUMBER_CHARS = 256;
/** What a count is once it cannot be told; so are those counted on from it. */
const UNTOLD = Number.NaN;

const levelOf = (stated: string | null): number | null => {
  const level = /^\d{1,2}$/.test(stated ?? "") ? Number(stated) : 0;
  return level >= 1 && level <= LEVELS ? level : null;
};
const countOf = (stated: string | null): number | null => (/^\d{1,9}$/.test(stated ?? "") ? Number(stated) : null);

/** How a level of a style is shown. `format` is null for a mark that is no number, and empty for a level that shows
 * none; `form` is the whole number written out, `%1%` standing for the count of the first level, null where the file
 * states its parts alone. */
type Level = {
  readonly format: string | null;
  readonly alike: boolean;
  readonly prefix: string;
  readonly suffix: string;
  readonly form: string | null;
  readonly start: number;
  readonly shows: number;
};
type Style = Map<number, Level>;

/** How far each level of a list has counted, null for one that has not begun. */
type Counts = (number | null)[];
const none = (): Counts => new Array<number | null>(LEVELS).fill(null);
const untold = (): Counts => new Array<number | null>(LEVELS).fill(UNTOLD);

/** A list open in a part: what holds it, its style, its level, its counts, and of the item open in it whether its first
 * paragraph is still to come, whether anything stood in it, and the number it states to begin at. */
type Open = {
  readonly holder: object | null;
  readonly style: string | null;
  readonly level: number;
  readonly counts: Counts;
  readonly outline: boolean;
  fresh: boolean;
  begun: boolean;
  start: number | null;
};

/** What stood in one holder: its last list; and in a deck how far each level has counted, in what form, null for one
 * that has not begun. */
type Held = {
  last: { readonly style: string | null; readonly counts: Counts } | null;
  readonly shape: ({ readonly form: string; readonly start: number; readonly count: number } | null)[];
};

/** Letters as they count: `a` to `z`, then `aa`, `ab`. */
function letters(count: number): string {
  let text = "";
  for (let left = count; left > 0; left = Math.floor((left - 1) / 26))
    text = String.fromCharCode(97 + ((left - 1) % 26)) + text;
  return text;
}

/** A count as a level writes it, null for one with no form here. */
function shown(count: number, { format, alike }: Level): string | null {
  if (!Number.isSafeInteger(count)) return null;
  switch (format) {
    case "1":
      return String(count);
    case "a":
    case "A": {
      // One style writes the same letter twice after `z`, and another counts on.
      const text = alike ? written(count, "lowerLetter") : count < 1 ? null : letters(count);
      return format === "a" ? text : (text?.toUpperCase() ?? null);
    }
    case "i":
      return written(count, "lowerRoman");
    case "I":
      return written(count, "upperRoman");
    default:
      return null;
  }
}

export class Lists {
  /** How many paragraphs that show words have a number that is not given. */
  untold = 0;
  private readonly styles = new Map<string, Style>();
  private readonly outline: Style = new Map();
  /** The names the headings' own numbering goes by, where a list takes it for its style. */
  private readonly outlines = new Set<string>(["Outline"]);
  private style: Style | null = null;
  // Whether each paragraph style states a list's, none among them, and the style it is based on.
  private readonly paragraphs = new Map<string, { readonly parent: string | null; readonly lists: true | null }>();
  private readonly listing: Nearest<true>;

  private readonly standing: Open[] = [];
  private readonly held = new WeakMap<object, Held>();
  private readonly named = new Map<string, { readonly holder: object | null; readonly counts: Counts }>();
  private readonly headings: Counts = none();
  private readonly parts: readonly Lists[];
  private readonly deck: boolean;
  private readonly gathered: Gathered;

  /** `others` are the parts whose styles this one's lists may be in besides its own. */
  constructor(gathered: Gathered, others: readonly Lists[], deck: boolean) {
    this.gathered = gathered;
    this.parts = [this, ...others];
    this.deck = deck;
    this.listing = new Nearest((name) => {
      for (const part of this.parts) {
        const style = part.paragraphs.get(name);
        if (style !== undefined) return { value: style.lists, basedOn: style.parent };
      }
      return undefined;
    });
  }

  /** Takes an element as it opens in `holder`: a list, an item of one, or what defines their styles. */
  open(name: string, attrs: Attributes, holder: object | null): void {
    if (name === "text:list") this.begins(attrs, holder);
    else if (name === "text:list-item" || name === "text:list-header") {
      const list = this.standing.at(-1);
      if (list === undefined) return;
      list.fresh = name === "text:list-item";
      list.begun = false;
      list.start = list.fresh ? countOf(attrs.get("start-value")) : null;
    } else if (name === "text:list-style") {
      const named = attrs.get("name");
      this.style = new Map();
      if (named === null) return;
      this.gathered.object();
      this.gathered.text(named.length);
      this.styles.set(owned(named), this.style);
    } else if (name === "text:outline-style") {
      this.style = this.outline;
      const named = attrs.get("name");
      if (named !== null) this.outlines.add(owned(named));
    } else if (name === "style:style" && attrs.get("family") === "paragraph") this.states(attrs);
    else if (this.style !== null) this.counts(this.style, name, attrs);
  }

  close(name: string): void {
    if (name === "text:list") this.standing.pop();
    else if (name === "text:list-style" || name === "text:outline-style") this.style = null;
  }

  private states(attrs: Attributes): void {
    const [named, parent] = [attrs.get("name"), attrs.get("parent-style-name")];
    const lists = attrs.get("list-style-name") === null ? null : true;
    if (named === null || (parent === null && lists === null)) return;
    this.gathered.paragraph();
    this.gathered.text(named.length + (parent?.length ?? 0));
    this.paragraphs.set(owned(named), { parent: parent === null ? null : owned(parent), lists });
  }

  private counts(style: Style, name: string, attrs: Attributes): void {
    const kind = LEVEL_STYLE.exec(name);
    const level = kind === null ? null : levelOf(attrs.get("level"));
    if (kind === null || level === null) return;
    const own = (local: string): string => owned(attrs.get(local) ?? "");
    const numbers = kind[1] === "number" || kind[2] !== undefined;
    const form = attrs.get("num-list-format");
    const one: Level = {
      format: numbers ? own("num-format") : null,
      alike: attrs.get("num-letter-sync") === "true",
      prefix: own("num-prefix"),
      suffix: own("num-suffix"),
      form: form === null ? null : owned(form),
      start: countOf(attrs.get("start-value")) ?? 1,
      shows: levelOf(attrs.get("display-levels")) ?? 1,
    };
    this.gathered.paragraph();
    this.gathered.text((one.format?.length ?? 0) + one.prefix.length + one.suffix.length + (one.form?.length ?? 0));
    style.set(level, one);
  }

  // ---- where a list counts from ----

  private begins(attrs: Attributes, holder: object | null): void {
    const around = this.standing.at(-1);
    const within = around !== undefined && around.holder === holder ? around : null;
    const stated = attrs.get("style-name");
    const style = stated === null ? (within?.style ?? null) : owned(stated);
    const level = Math.min(LEVELS, (within?.level ?? 0) + 1);
    const goesOn = attrs.get("continue-numbering") === "true";
    const outline = within?.outline ?? (style !== null && this.parts.some((p) => p.outlines.has(style)));
    const counts = within?.counts ?? (outline ? this.headings : this.countsOf(attrs, holder, style, goesOn));
    if (within !== null) {
      // The first list of an item goes on from that of the item before, where the count passed that one over.
      if (within.begun && !goesOn) counts.fill(null, level - 1);
      within.fresh = false;
      within.begun = true;
    }
    this.standing.push({ holder, style, level, counts, outline, fresh: false, begun: false, start: null });
  }

  private countsOf(attrs: Attributes, holder: object | null, style: string | null, goesOn: boolean): Counts {
    const held = this.heldIn(holder);
    const other = attrs.get("continue-list");
    let counts: Counts;
    if (other !== null) {
      const known = this.named.get(other);
      counts = known !== undefined && known.holder === holder ? known.counts : untold();
    } else if (goesOn && held.last !== null && held.last.style === style) counts = held.last.counts;
    else counts = none();
    held.last = { style, counts };
    const id = attrs.get("id");
    if (id !== null) {
      this.gathered.paragraph();
      this.gathered.text(id.length);
      this.named.set(owned(id), { holder, counts });
    }
    return counts;
  }

  private heldIn(holder: object | null): Held {
    // What no holder has is no text, so its lists count for nothing.
    const key = holder ?? this;
    let held = this.held.get(key);
    if (held === undefined) {
      held = { last: null, shape: [] };
      this.held.set(key, held);
    }
    return held;
  }

  // ---- numbers ----

  /** The number of a paragraph that opens in `holder`: empty for one with none, null for one that cannot be told.
   * Every paragraph is asked of in the order they stand, one that shows nothing too. `aside` says that it is none of
   * the body's, whose headings alone are counted together. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  number(name: string, attrs: Attributes, holder: object | null, aside: boolean): string | null {
    const heading = name === "text:h" ? (levelOf(attrs.get("outline-level")) ?? 1) : null;
    const list = this.standing.at(-1);
    if (list !== undefined && list.holder === holder) {
      const { fresh, start, counts, style } = list;
      list.fresh = false;
      list.begun = true;
      const levels = style === null ? undefined : this.parts.find((p) => p.styles.has(style))?.styles.get(style);
      if (this.deck) return this.inShape(this.heldIn(holder).shape, list.level, fresh, levels, start);
      if (!fresh) return heading !== null && this.outlined(heading) ? null : "";
      if (list.outline) return aside ? null : this.next(this.headings, heading ?? list.level, this.levels, start);
      return this.next(counts, list.level, levels, start);
    }
    if (heading === null || this.deck || attrs.get("is-list-header") === "true") return "";
    // A paragraph's style that names a list's, or none, takes it out of the headings' numbering.
    if (this.listing.of(attrs.get("style-name")) !== null) return "";
    if (aside) return this.outlined(heading) ? null : "";
    const { levels } = this;
    const again = attrs.get("restart-numbering") === "true";
    const start = again ? (countOf(attrs.get("start-value")) ?? levels?.get(heading)?.start ?? 1) : null;
    const number = this.next(this.headings, heading, levels, start);
    return levels === undefined ? "" : number;
  }

  /** How the headings are numbered, undefined where no part says. */
  private get levels(): Style | undefined {
    return this.parts.find((p) => p.outline.size > 0)?.outline;
  }

  private outlined(level: number): boolean {
    const format = this.levels?.get(level)?.format ?? "";
    return format !== "";
  }

  private next(counts: Counts, level: number, levels: Style | undefined, start: number | null): string | null {
    const before = counts[level - 1] ?? null;
    const first = (n: number): number => levels?.get(n)?.start ?? 1;
    counts[level - 1] = start ?? (before === null ? first(level) : before + 1);
    for (let n = 1; n < level; n++) counts[n - 1] ??= first(n);
    counts.fill(null, level);
    const own = levels?.get(level);
    if (levels === undefined || own === undefined) return null;
    if (own.format === null || own.format === "") return "";
    const text = this.text(own, level, levels, counts);
    return text === null || text.length > NUMBER_CHARS ? null : text.trim();
  }

  /** The number of a paragraph of a deck's shape; `first` says that it is its item's first. */
  private inShape(
    held: Held["shape"],
    level: number,
    first: boolean,
    levels: Style | undefined,
    start: number | null,
  ): string | null {
    held.length = Math.min(held.length, level);
    if (!first) return "";
    const own = levels?.get(level);
    const last = held[level - 1] ?? null;
    held[level - 1] = null;
    if (own === undefined) return null;
    if (own.format === null || own.format === "") return "";
    const form = [own.format, own.alike, own.prefix, own.suffix].join("\u0000");
    const goesOn = last !== null && last.form === form && last.start >= own.start;
    const count = start ?? (goesOn ? last.count + 1 : own.start);
    held[level - 1] = { form, start: goesOn ? last.start : own.start, count };
    const text = shown(count, own);
    return text === null ? null : `${own.prefix}${text}${own.suffix}`.trim();
  }

  private text(own: Level, level: number, levels: Style, counts: Counts): string | null {
    let known = true;
    const part = (n: number): string => {
      const of = levels.get(n);
      if (of?.format === "") return "";
      const text = of === undefined ? null : shown(counts[n - 1] ?? UNTOLD, of);
      if (text === null) known = false;
      return text ?? "";
    };
    let text: string;
    if (own.form !== null)
      text = own.form.replace(/%(\d{1,2})%/g, (_, n: string) => (Number(n) <= level ? part(Number(n)) : ""));
    else {
      const shows = Math.min(level, own.shows);
      const parts = Array.from({ length: shows }, (_, k) => part(level - shows + 1 + k));
      text = own.prefix + parts.filter((one) => one !== "").join(".") + own.suffix;
    }
    return known ? text : null;
  }
}
