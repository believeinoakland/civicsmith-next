// The walk of an OpenDocument part that holds text, shared by the text documents, the decks and their master pages:
// paragraphs with OpenDocument's white space, the holders whose words are their own (a note, a comment, a text box) and
// never the paragraph's they stand in, what is no text, and what the part names to be fetched or run.

import { normalizePartName, type PartName } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentLink, ExternalLink, UnitKind, Unread } from "../../contract.ts";
import { holdsFile } from "../files/scan.ts";
import type { Gathered } from "../office/parts.ts";
import type { Attributes } from "../office/scan.ts";
import { type CellAt, isVisible, type Said, saidOf, symbolsIn } from "../units.ts";
import { Backgrounds, HIDDEN, HidingStyles, type Rests, Standing, type Stretch } from "./hidden.ts";
import { Lists } from "./lists.ts";
import type { TreeReader } from "./tree.ts";

/** One paragraph as its text comes. White space of the markup is read as OpenDocument has it: a run of it is one space,
 * and none stands at the start; the spaces, tabs and line breaks a file means are elements. */
export class Paragraph {
  text = "";
  /** Whether a picture stands in it. */
  picture = false;
  readonly standing: Standing;
  /** What its visible words rest on, as `hidden.ts` keeps it; null where none of its words shows. */
  rests: Set<Stretch> | null = null;
  /** Whether the file writes a number into it. */
  numbered = false;
  /** The number its list gives it, empty for none. */
  number = "";
  private blank = true;
  constructor(style: string | null = null) {
    this.standing = new Standing(style);
  }
  /** Adds character data, and answers what of it was kept. */
  add(raw: string): string {
    let kept = raw.replace(/[ \t\r\n]+/g, " ");
    if (this.blank && kept.startsWith(" ")) kept = kept.slice(1);
    if (kept !== "") {
      this.text += kept;
      this.blank = kept.endsWith(" ");
    }
    return kept;
  }
  /** Adds text the file means as it is. */
  exact(text: string): void {
    this.text += text;
    this.blank = false;
  }
}

/** What an author states of a comment or a change: each `null` where the file states none. */
export type Signed = { author: string | null; date: string | null; initials: string | null };

const NOTHING_RESTS: Rests = new Set();
const NO_NUMBERS: ReadonlyMap<number, string> = new Map();
const NO_CELLS: ReadonlyMap<number, CellAt> = new Map();

/** What holds paragraphs: the body, a slide's shape, or a piece of text outside the body. */
export class Holder {
  lines: string[] = [];
  /** The paragraphs open in it, the innermost last. */
  paragraphs: Paragraph[] = [];
  /** Who made it, where that is stated within it. */
  readonly signed: Signed | null;
  /** The field of `signed` whose character data is passing. */
  field: keyof Signed | null = null;
  picture = false;
  /** Whether it is not asked for: its words are then let go as they pass. */
  passing = false;
  /** What the visible words of its closed paragraphs rest on. */
  rests: Rests = NOTHING_RESTS;
  constructor(signed: Signed | null = null) {
    this.signed = signed;
  }
  /** The numbers its lists give its paragraphs, by their lines. */
  get numbers(): ReadonlyMap<number, string> {
    return this.counted ?? NO_NUMBERS;
  }
  private counted: Map<number, string> | null = null;
  /** The cells of the tables it holds that its paragraphs stand in, by their lines. */
  get cells(): ReadonlyMap<number, CellAt> {
    return this.inCells ?? NO_CELLS;
  }
  private inCells: Map<number, CellAt> | null = null;
  inCell(line: number, cell: CellAt): void {
    this.inCells ??= new Map();
    this.inCells.set(line, cell);
  }
  // Those, once they are a set of its own.
  private ownRests: Set<Stretch> | null = null;
  /** Its words rest on these too. Most holders' rest on one alone, whose set is theirs together. */
  restsOn(stretches: ReadonlySet<Stretch>, alone: (stretches: ReadonlySet<Stretch>) => Rests): void {
    if (this.rests.size === 0) {
      this.rests = alone(stretches);
      return;
    }
    for (const one of stretches) {
      if (this.rests.has(one)) continue;
      this.ownRests ??= new Set(this.rests);
      this.rests = this.ownRests.add(one);
    }
  }
  numbered(line: number, number: string): void {
    this.counted ??= new Map();
    this.counted.set(line, number);
  }
  /** It closes: a list that was grown keeps room for more, which is let go. */
  closes(): void {
    this.lines = this.lines.slice();
    if (this.paragraphs.length === 0) this.paragraphs = [];
  }
  /** Its paragraphs, a line each. */
  get text(): string {
    return this.said.text;
  }
  get said(): Said {
    return saidOf(this.lines, this.numbers, this.cells);
  }
}

/** A piece of text outside the body: its kind, its part, its words, and the name its part gives it. */
export class Piece extends Holder {
  readonly kind: UnitKind;
  readonly part: string;
  /** The body paragraph it hangs at, by its index from zero; `null` for none. */
  para: number | null;
  /** What may hide it whole, for one that is drawn. */
  cover: Cover | null = null;
  constructor(kind: UnitKind, part: string, para: number | null, signed: Signed | null = null) {
    super(signed);
    this.kind = kind;
    this.part = part;
    this.para = para;
  }
}

/** What may hide a box, a picture or an object where it is drawn: `gone` where the file hides what it stands in or a
 * tracked change deleted it; the paragraph it is in and the stretch of it, null outside one; and the piece. */
export type Cover = {
  readonly gone: boolean;
  readonly standing: Standing | null;
  readonly stretch: Stretch | null;
  readonly piece: Piece | null;
};

/** An embedded object where it is drawn. */
export type Drawn = {
  readonly at: () => DocumentLink["from"];
  readonly cover: Cover | null;
  /** Whether what it stands in is not shown, where that is known as it is met. */
  readonly unseen?: boolean;
};

export const unsigned = (): Signed => ({ author: null, date: null, initials: null });

const SIGNATURE: ReadonlyMap<string, keyof Signed> = new Map([
  ["dc:creator", "author"],
  ["dc:date", "date"],
  ["meta:creator-initials", "initials"],
  ["loext:sender-initials", "initials"],
]);

/** The elements whose content is no text of the document: a note's own number, a drawing's or a table's title and
 * description, a script, a picture's or an object's bytes or its own document. */
const NO_TEXT: ReadonlySet<string> = new Set([
  "text:note-citation",
  "text:script",
  "svg:title",
  "svg:desc",
  "table:title",
  "table:desc",
  "office:binary-data",
  "draw:object",
  "draw:object-ole",
  "draw:applet",
  "draw:plugin",
]);
const TITLES: ReadonlySet<string> = new Set(["svg:title", "table:title"]);
const DESCRIPTIONS: ReadonlySet<string> = new Set(["svg:desc", "table:desc"]);
/** The elements that may be hidden with all that stands in them, besides every drawing. */
const HIDEABLE: ReadonlySet<string> = new Set(["text:section", "text:hidden-text"]);

/** Whether an element says that the file does not show it: outright, or by a condition whose outcome it states. */
const isUnseen = (attrs: Attributes): boolean =>
  attrs.get("display") === "none" || attrs.get("is-hidden")?.trim() === "true";

/** The same in a deck, whose page numbers the program fills in where a slide is shown: the file holds a placeholder. */
const DECK_NO_TEXT: ReadonlySet<string> = new Set([...NO_TEXT, "text:page-number"]);

/** A repeat as a file states it; one it states wrongly is one. */
export const repeated = (value: string | null): number => {
  const n = value !== null && /^\d{1,15}$/.test(value.trim()) ? Number(value) : 1;
  return n > 0 ? n : 1;
};

/** The tables open in a part, each with what holds it. */
class Cells {
  private count = 0;
  private readonly open: {
    readonly holder: Holder | null;
    readonly table: number;
    row: number;
    rows: number;
    column: number;
    columns: number;
    isIn: boolean;
  }[] = [];
  enter(name: string, attrs: Attributes, holder: Holder | null): void {
    if (name === "table:table") {
      const table = this.count++;
      this.open.push({ holder, table, row: 0, rows: 0, column: 0, columns: 0, isIn: false });
      return;
    }
    const top = this.open.at(-1);
    if (top === undefined) return;
    if (name === "table:table-row") {
      top.row = top.rows + 1;
      top.rows += repeated(attrs.get("number-rows-repeated"));
      top.columns = 0;
    } else if (CELLS.has(name)) {
      top.column = top.columns + 1;
      top.columns += repeated(attrs.get("number-columns-repeated"));
      top.isIn = true;
    }
  }
  leave(name: string): void {
    const top = this.open.at(-1);
    if (name === "table:table") this.open.pop();
    else if (top !== undefined && CELLS.has(name)) top.isIn = false;
  }
  /** The cell that a paragraph of a holder stands in, where the holder itself holds the table. */
  of(holder: Holder): CellAt | null {
    const top = this.open.at(-1);
    return top?.isIn && top.holder === holder ? { table: top.table, row: top.row, column: top.column } : null;
  }
}
const CELLS: ReadonlySet<string> = new Set(["table:table-cell", "table:covered-table-cell"]);

/** The frames open in a part, for the pictures in them. A frame may hold one picture in several forms, and beside an
 * object or a table a likeness of it, so a frame is asked once, when it closes. */
export class Frames {
  private readonly standing: { picture: boolean; object: boolean; readonly behind: boolean }[] = [];
  /** `behind` says that a picture stands behind the element. */
  enter(name: string, behind = false): void {
    if (name === "draw:frame") {
      this.standing.push({ picture: false, object: false, behind });
      return;
    }
    const frame = this.standing.at(-1);
    if (frame === undefined) return;
    if (name === "draw:image") frame.picture = true;
    else if (name === "draw:object" || name === "draw:object-ole" || name === "table:table") frame.object = true;
  }
  /** An element closed: whether it was a frame that showed a picture of its own, or one behind it. */
  leave(name: string): boolean {
    if (name !== "draw:frame") return false;
    const frame = this.standing.pop();
    return frame !== undefined && (frame.behind || (frame.picture && !frame.object));
  }
}

/** The base of every walk. A walk says where a paragraph goes (`paragraphOpens`, `paragraphCloses`) and what else it
 * reads (`enter`, `leave`), told of every element but those within one that holds no text. */
export abstract class Walk implements TreeReader {
  readonly part: string;
  /** What the part names to be fetched or run. */
  readonly acts: Acts;
  protected readonly gathered: Gathered;
  protected readonly holders: Holder[] = [];
  /** The styles the part defines. */
  readonly styles = new HidingStyles();
  /** What of the part a program numbers. */
  readonly lists: Lists;
  /** How many characters of its text stand for no character of Unicode's. */
  symbols = 0;
  // The sections, drawings and conditional texts open, whether the file hides each, and how many it does.
  private readonly hideable: boolean[] = [];
  private unseen = 0;
  /** How many paragraphs are open, in every holder. */
  protected paragraphsOpen = 0;
  private skipped = 0;
  private readonly noText: ReadonlySet<string>;
  private readonly cells = new Cells();
  /** `others` are the lists of the parts whose styles this one uses besides its own. */
  constructor(part: string, gathered: Gathered, others: readonly Lists[] = [], deck = false) {
    this.noText = deck ? DECK_NO_TEXT : NO_TEXT;
    this.part = part;
    this.gathered = gathered;
    this.acts = new Acts(part, gathered, () => this.asked);
    this.lists = new Lists(gathered, others, deck);
  }

  /** Whether what stands here is asked for. */
  protected get asked(): boolean {
    return true;
  }

  private readonly stretched = (): void => this.gathered.object();

  /** What may hide what is drawn here. */
  protected cover(): Cover {
    const { holder } = this;
    const standing = holder?.paragraphs.at(-1)?.standing ?? null;
    const piece = holder instanceof Piece ? holder : null;
    return {
      gone: this.unseen > 0 || piece?.kind === "tracked-deletion",
      standing,
      stretch: standing?.stretch(this.styles, this.stretched) ?? null,
      piece,
    };
  }

  /** The parts whose styles this one uses besides its own. */
  protected others: readonly HidingStyles[] = [];
  // Made once the part's own text begins, before which its styles stand.
  private backgrounds: Backgrounds | null = null;
  /** Whether an element's style puts a picture behind it. */
  protected behind(name: string, attrs: Attributes): boolean {
    this.backgrounds ??= new Backgrounds([this.styles, ...this.others]);
    return this.backgrounds.behind(name, attrs);
  }

  /** A picture stands in `holder`, behind this paragraph of it. */
  protected shown(holder: Holder, _paragraph: Paragraph): void {
    holder.picture = true;
  }

  /** An element opened, a paragraph included. */
  protected abstract enter(name: string, attrs: Attributes): void;
  /** The same element closed. */
  protected abstract leave(name: string): void;
  /** A paragraph opened, in no holder's care yet: the walk answers the holder it stands in, or `null` for text it does
   * not read. */
  protected abstract paragraphOpens(name: string, attrs: Attributes): Holder | null;
  /** A paragraph closed, the last open one of its holder. */
  protected abstract paragraphCloses(holder: Holder, paragraph: Paragraph): void;
  /** Text a paragraph of `holder` took. */
  protected took(_holder: Holder, _text: string): void {}

  /** What the file says of a drawing, or of the table open, for those who cannot see it: its title, its description or
   * both, a line each. */
  protected abstract described(text: string, table: boolean): void;
  // The title or description in hand; and a title that closed, which waits for its description.
  private saying: string | null = null;
  private titled: string | null = null;
  private ofTable = false;
  private says(text: string | null): void {
    const said = [this.titled, text].filter((s) => s !== null && isVisible(s)).join("\n");
    this.titled = null;
    if (said !== "") this.described(said, this.ofTable);
  }
  // The paragraph each run of text open is in.
  private readonly spans: (Paragraph | null)[] = [];

  protected get holder(): Holder | null {
    return this.holders.at(-1) ?? null;
  }

  private readonly within: (Holder | null)[] = [];
  private readonly numbers: (string | null)[] = [];

  open(name: string, attrs: Attributes): void {
    this.acts.see(name, attrs);
    if (this.skipped > 0) {
      this.skipped++;
      return;
    }
    if (this.titled !== null && !DESCRIPTIONS.has(name)) this.says(null);
    if (HIDEABLE.has(name) || name.startsWith("draw:")) {
      const unseen = isUnseen(attrs);
      this.hideable.push(unseen);
      if (unseen) this.unseen++;
    }
    switch (name) {
      case "text:span": {
        const paragraph = this.holder?.paragraphs.at(-1) ?? null;
        paragraph?.standing.enter(attrs.get("style-name"));
        this.spans.push(paragraph);
        return;
      }
      case "text:hidden-paragraph": {
        const standing = this.holder?.paragraphs.at(-1)?.standing;
        if (standing !== undefined && attrs.get("is-hidden") === "true") standing.hidden = true;
        break;
      }
      case "text:p":
      case "text:h": {
        const number = this.lists.number(name, attrs, this.holder, this.holder instanceof Piece);
        const holder = this.paragraphOpens(name, attrs);
        this.within.push(holder);
        this.numbers.push(number);
        if (holder !== null) {
          this.paragraphsOpen++;
          const paragraph = new Paragraph(attrs.get("style-name"));
          holder.paragraphs.push(paragraph);
          if (this.behind(name, attrs)) this.shown(holder, paragraph);
        }
        return;
      }
      case "text:number": {
        const paragraph = this.holder?.paragraphs.at(-1);
        if (paragraph !== undefined) paragraph.numbered = true;
        break;
      }
      case "text:s": {
        const count = /^\d+$/.exec(attrs.get("c") ?? "1");
        this.exact(" ", count === null ? 1 : Math.max(1, Number(count[0])));
        return;
      }
      case "text:tab":
        this.exact("\t", 1);
        return;
      case "text:line-break":
        this.exact("\n", 1);
        return;
    }
    this.lists.open(name, attrs, this.holder);
    this.cells.enter(name, attrs, this.holder);
    this.enter(name, attrs);
    if (this.noText.has(name)) this.skipped = 1;
    // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
    if (TITLES.has(name) || DESCRIPTIONS.has(name)) {
      this.saying = "";
      this.ofTable = name.startsWith("table:");
    }
    const field = SIGNATURE.get(name);
    const holder = this.holder;
    if (field !== undefined && holder?.signed && holder.paragraphs.length === 0) holder.field = field;
  }

  close(name: string): void {
    if (this.skipped > 0 && --this.skipped > 0) return;
    if (this.titled !== null && !DESCRIPTIONS.has(name)) this.says(null);
    if ((HIDEABLE.has(name) || name.startsWith("draw:")) && this.hideable.pop() === true) this.unseen--;
    this.lists.close(name);
    switch (name) {
      case "text:span":
        this.spans.pop()?.standing.leave();
        return;
      case "svg:title":
      case "table:title":
        this.titled = this.saying ?? "";
        this.saying = null;
        break;
      case "svg:desc":
      case "table:desc":
        this.says(this.saying);
        this.saying = null;
        break;
      case "text:p":
      case "text:h": {
        const holder = this.within.pop() ?? null;
        const number = this.numbers.pop();
        const paragraph = holder?.paragraphs.pop();
        if (holder === null || paragraph === undefined) return;
        this.paragraphsOpen--;
        if (paragraph.standing.hidden && paragraph.rests !== null) paragraph.rests = new Set([HIDDEN]);
        if (paragraph.rests !== null && holder instanceof Piece)
          holder.restsOn(paragraph.rests, (rests) => this.styles.rests(rests));
        const deleted = holder instanceof Piece && holder.kind === "tracked-deletion";
        // The text is not asked: a paragraph may hold others, and to look at each one's is to copy all in it.
        if (!paragraph.numbered && !deleted && paragraph.rests !== null) {
          if (number === null) this.lists.untold++;
          else paragraph.number = number ?? "";
        }
        this.paragraphCloses(holder, paragraph);
        return;
      }
      case "text:s":
      case "text:tab":
      case "text:line-break":
        return;
      // A number a file writes into a heading or a list's paragraph stands apart from its words.
      case "text:number":
        this.text(" ");
        break;
    }
    if (SIGNATURE.has(name) && this.holder !== null) this.holder.field = null;
    this.cells.leave(name);
    this.leave(name);
  }

  text(text: string): void {
    const holder = this.holder;
    if (this.saying !== null) {
      this.gathered.text(text.length);
      this.saying += text;
    }
    if (this.skipped > 0 || holder === null) return;
    const paragraph = holder.paragraphs.at(-1);
    if (paragraph !== undefined) {
      const kept = paragraph.add(text);
      if (kept === "") return;
      this.gathered.text(kept.length);
      this.symbols += symbolsIn(kept);
      const under = paragraph.standing.under(kept, this.unseen > 0, this.styles, this.stretched);
      if (under !== null) {
        paragraph.rests ??= new Set();
        paragraph.rests.add(under);
      }
      this.took(holder, kept);
    } else if (holder.field !== null && holder.signed !== null && !holder.passing) {
      this.gathered.text(text.length);
      holder.signed[holder.field] = (holder.signed[holder.field] ?? "") + text;
    }
  }

  private exact(text: string, times: number): void {
    const holder = this.holder;
    const paragraph = holder?.paragraphs.at(-1);
    if (holder === null || paragraph === undefined) return;
    // The spaces are counted before they are made: a file may state any number of them, and one past what a number
    // holds exactly is no size to state.
    if (!Number.isSafeInteger(times)) {
      const { key, standard } = readBounds.office.decoded_chars;
      this.gathered.refusal ??= { ok: false, code: "over-limit", key, limit: standard, size: null };
      return;
    }
    this.gathered.text(times);
    if (this.gathered.refusal !== null) return;
    const made = text.repeat(times);
    paragraph.exact(made);
    this.took(holder, made);
  }

  /** Counts a name kept of the file. */
  protected keeps(name: string): void {
    this.gathered.object();
    this.gathered.text(name.length);
  }

  /** A piece's paragraph, given its line where it opened, so one within another keeps the file's order. */
  protected lineOf(holder: Holder): (paragraph: Paragraph) => void {
    if (holder.passing) return ({ text }) => this.gathered.release(0, text.length);
    this.gathered.paragraph();
    const at = holder.lines.push("") - 1;
    const cell = this.cells.of(holder);
    if (cell !== null) {
      this.gathered.paragraph();
      holder.inCell(at, cell);
    }
    return ({ text, number }) => {
      holder.lines[at] = text;
      if (number === "") return;
      this.gathered.text(number.length);
      holder.numbered(at, number);
    };
  }
}

// ---- what a part names to be fetched or run ----

/** The elements a document is full of, none of which names anything. */
const QUIET: ReadonlySet<string> = new Set([
  "",
  "text:p",
  "text:h",
  "text:span",
  "text:s",
  "text:tab",
  "text:line-break",
  "text:list",
  "text:list-item",
  "draw:frame",
  "draw:text-box",
  "table:table",
  "table:table-column",
  "table:table-row",
  "table:table-cell",
  "table:covered-table-cell",
]);

/** The elements a person follows a link by: words, a shape, an area of a picture. */
export const LINKS: ReadonlySet<string> = new Set([
  "text:a",
  "draw:a",
  "draw:area-rectangle",
  "draw:area-circle",
  "draw:area-polygon",
]);

/** Whether an address leads out of the package: one with a scheme or a host, or a path up out of it or from the root.
 * A `data:` address holds its own bytes, and an address within the package is a member's name. */
export function leadsOut(href: string): boolean {
  const address = href.trim();
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(address)?.[1]?.toLowerCase();
  if (scheme !== undefined) return scheme !== "data";
  return /^(?:[/\\]|\.\.(?:[/\\]|$))/.test(address);
}

/** A member's name as another part writes it: `./Object 1` is `Object 1`. */
export const memberOf = (href: string): PartName => normalizePartName(href.trim().replace(/^(?:\.\/)+/, ""));

/** What a part names that a program would fetch or run on opening the document: a script bound to an event, a program
 * to start, a picture, a section or a table kept elsewhere, a live data link, a page to go on to. A link a person follows is none. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
export class Acts {
  /** Whether the part binds a script or a program to an event, or holds a script. */
  events = false;
  /** Whether an address of the part's holds a file itself. */
  files = false;
  readonly external: ExternalLink[] = [];
  /** The members the part names as fonts its text is set in. */
  readonly fonts = new Set<string>();
  /** The part it is of. */
  readonly part: string;
  private readonly gathered: Gathered;
  private readonly asked: () => boolean;
  /** `asked` says of what the part names here whether it is asked for. */
  constructor(part: string, gathered: Gathered, asked: () => boolean = () => true) {
    this.part = part;
    this.gathered = gathered;
    this.asked = asked;
  }
  see(name: string, attrs: Attributes): void {
    // A form is sent, and a button pressed, by a person.
    if (QUIET.has(name) || LINKS.has(name) || name.startsWith("form:")) return;
    if (name === "script:event-listener") {
      this.events = true;
      return;
    }
    if (name === "presentation:event-listener") {
      if (attrs.get("action") !== "execute") return;
      this.events = true;
      this.names("execute", attrs.get("href") ?? "");
      return;
    }
    if (name === "text:script") this.events = true;
    if (name === "text:dde-connection-decl" || name === "office:dde-source") {
      const [application, topic, item] = ["dde-application", "dde-topic", "dde-item"].map((a) => attrs.get(a) ?? "");
      this.names(name.slice(name.indexOf(":") + 1), `${application}|${topic}!${item}`);
      return;
    }
    const href = attrs.get("href");
    if (name === "draw:applet" && (href === null || !leadsOut(href))) {
      const program = attrs.get("code") ?? href;
      if (program !== null) this.names("applet", program);
      return;
    }
    if (href === null) return;
    if (holdsFile(href)) this.files = true;
    if (leadsOut(href) || (name === "meta:auto-reload" && href.trim() !== ""))
      this.names(name.slice(name.indexOf(":") + 1), href);
    else if (name === "svg:font-face-uri" && !this.fonts.has(memberOf(href))) {
      this.gathered.object();
      this.gathered.text(href.length);
      this.fonts.add(memberOf(href));
    }
  }
  /** Counts and keeps what the part names, by the kind of element that names it. */
  names(type: string, target: string): void {
    if (!this.asked()) return;
    this.gathered.object();
    this.gathered.text(target.length);
    this.external.push({ part: this.part, type, target });
  }
}

/** A link as a walk meets it: its address as written, and what gives the place it is made from once every piece has
 * one. */
export type Made = { readonly href: string; readonly from: () => DocumentLink["from"] };

/** What a walk could not read, given its place once it has one. */
export type Missed = {
  readonly code: Unread["code"];
  readonly at: () => Unread["at"];
  /** Whether it is asked for, where only the end of the walk tells. */
  readonly asked?: () => boolean;
};
