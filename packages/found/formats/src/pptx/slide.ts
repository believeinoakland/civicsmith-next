// One slide's markup, and that of the parts written like one: speaker notes, masters and layouts.

import type { PartName, Relationship } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import type { DocumentRefusal, Unread } from "../../contract.ts";
import { written } from "../docx/numbering.ts";
import { Gathered } from "../office/parts.ts";
import { type Attributes, oneBranch, type PartReader } from "../office/scan.ts";
import type { OfficeFile } from "../reader.ts";
import { type CellAt, isVisible, type Said, saidOf, symbolsIn, symbolsUnread } from "../units.ts";
import { isFalse, isTrue, type Slide, scanAt } from "./deck.ts";
import {
  type Bullet,
  bulletOf,
  type Filling,
  fillingOf,
  type Inherited,
  type Inherits,
  type Levels,
  levelOf,
} from "./inherited.ts";

// The elements that are shapes. Every one takes the next number of its slide as it opens, a group before its members,
// so a shape's number means one thing in every reference to the slide.
const SHAPES: ReadonlySet<string> = new Set(["sp", "pic", "graphicFrame", "cxnSp", "grpSp"]);
const LINKS: ReadonlySet<string> = new Set(["hlinkClick", "hlinkHover", "hlinkMouseOver"]);

/** The text of paragraphs as they are read: each its runs joined, a line break a new line in it, and those that hold
 * nothing left out; the numbers their lists give them, and the cells they stand in. */
class Paragraphs {
  private readonly lines: string[] = [];
  private readonly numbers = new Map<number, string>();
  private readonly cells = new Map<number, CellAt>();
  add(line: string, number: string, cell: CellAt | null): void {
    if (line === "") return;
    if (cell !== null) this.cells.set(this.lines.length, cell);
    if (number !== "") this.numbers.set(this.lines.length, number);
    this.lines.push(line);
  }
  get said(): Said {
    return saidOf(this.lines, this.numbers, this.cells);
  }
}

/** Reads DrawingML paragraphs, handing each over as it ends. */
export class ParagraphReader {
  /** How many characters of their words stand for no character of Unicode's. */
  symbols = 0;
  private line: string | null = null;
  private inText = false;
  private readonly gathered: Gathered;
  private readonly ended: (line: string) => void;
  constructor(gathered: Gathered, ended: (line: string) => void) {
    this.gathered = gathered;
    this.ended = ended;
  }
  open(name: string, empty: boolean): void {
    if (name === "p") {
      this.gathered.paragraph();
      this.end();
      if (!empty) this.line = "";
    } else if (name === "t") this.inText = !empty;
    else if (name === "br") this.put("\n");
  }
  close(name: string): void {
    if (name === "t") this.inText = false;
    else if (name === "p") this.end();
  }
  text(text: string): void {
    if (this.inText) this.put(text);
  }
  private put(text: string): void {
    if (this.line === null) return;
    this.line += text;
    this.gathered.text(text.length);
    this.symbols += symbolsIn(text);
  }
  /** Ends the paragraph in hand: one the part breaks off in is read as far as it goes. */
  end(): void {
    if (this.line !== null) this.ended(this.line);
    this.line = null;
    this.inText = false;
  }
}

const FORM = /^(arabic|alphaLc|alphaUc|romanLc|romanUc)(Plain|Period|ParenR|ParenBoth)$/;

/** A count in a form of DrawingML's, null for one that is not read here. Past the last letter programs differ. */
function numberOf(type: string, count: number): string | null {
  const [, digits = "", around = ""] = FORM.exec(type) ?? [];
  let figure: string | null;
  if (digits === "arabic") figure = written(count, "decimal");
  else if (digits.startsWith("alpha")) figure = count > 26 ? null : written(count, "lowerLetter");
  else figure = digits === "" ? null : written(count, "lowerRoman");
  if (figure === null) return null;
  if (digits.endsWith("Uc")) figure = figure.toUpperCase();
  return `${around === "ParenBoth" ? "(" : ""}${figure}${around === "Period" ? "." : around === "Plain" ? "" : ")"}`;
}

/** Numbers the paragraphs of a text, by what each states itself, or else by what its own shape states of its level, or
 * else by what the shape is given from what the part is drawn from. PowerPoint is taken to count those that follow one
 * another at a level in one form: a paragraph with no number at the level ends the count, one at a level above ends
 * those below it, and one that holds nothing is passed over. */
class Bullets {
  private readonly inherits: Inherits;
  private readonly levels = new Map<number, Bullet>();
  private given: readonly Levels[] = [];
  private filling: Filling | null = null;
  private readonly counts: ({ readonly bullet: NonNullable<Bullet>; readonly count: number } | null)[] = [];
  private inLevels = false;
  private level = 1;
  private own: Bullet | undefined;
  constructor(inherits: Inherits) {
    this.inherits = inherits;
  }
  open(name: string, attrs: Attributes, empty: boolean): void {
    if (SHAPES.has(name)) this.filling = null;
    else if (name === "ph") this.filling = fillingOf(attrs);
    else if (name === "txBody") {
      this.levels.clear();
      this.given = this.inherits(this.filling);
      this.counts.length = 0;
    } else if (name === "lstStyle") this.inLevels = !empty;
    else if (name === "p") {
      this.level = 1;
      this.own = undefined;
    } else if (name === "pPr") this.level = Number(/^[0-8]$/.exec(attrs.get("lvl") ?? "")?.[0] ?? 0) + 1;
    else {
      this.level = levelOf(name) ?? this.level;
      const bullet = bulletOf(name, attrs);
      if (bullet === undefined) return;
      if (this.inLevels) this.levels.set(this.level, bullet);
      else this.own = bullet;
    }
  }
  close(name: string): void {
    if (name === "lstStyle") this.inLevels = false;
  }
  private stated(): Bullet {
    if (this.own !== undefined) return this.own;
    const by = [this.levels, ...this.given].find((levels) => levels.has(this.level));
    return by?.get(this.level) ?? null;
  }
  /** The number of the paragraph in hand, asked once as it ends: empty for none, null for one that cannot be told. */
  next(line: string): string | null {
    if (line === "") return "";
    const bullet = this.stated();
    const last = this.counts[this.level - 1] ?? null;
    this.counts.length = this.level - 1;
    if (bullet === null) return "";
    const goesOn = last?.bullet.type === bullet.type && last.bullet.start === bullet.start;
    const count = goesOn ? last.count + 1 : bullet.start;
    this.counts[this.level - 1] = { bullet, count };
    return numberOf(bullet.type, count);
  }
}

/** The cell of a part's tables that the scan stands in. A row has an element for each column of the table's grid, one that
 * a merge covers among them. */
class Cells {
  at: CellAt | null = null;
  private table = -1;
  private row = 0;
  private column = 0;
  open(name: string, empty: boolean): void {
    if (name === "tbl") {
      this.table++;
      this.row = 0;
    } else if (name === "tr") {
      this.row++;
      this.column = 0;
    } else if (name === "tc") {
      this.column++;
      this.at = empty ? null : { table: this.table, row: this.row, column: this.column };
    }
  }
  close(name: string): void {
    if (name === "tc") this.at = null;
  }
}

/** A link as markup makes it: the relationship it names, and the shape it is made at. */
export type LinkMade = { readonly id: string; readonly shape: number | null };

/** Gathers the links a part's markup makes. */
export class LinksMade {
  readonly made: LinkMade[] = [];
  private readonly gathered: Gathered;
  constructor(gathered: Gathered) {
    this.gathered = gathered;
  }
  open(name: string, attrs: Attributes, shape: number | null): void {
    if (!LINKS.has(name)) return;
    // A link with an empty relationship is an action of the show, such as its next slide, and names no address.
    const id = attrs.prefixed("id");
    if (id === null || id === "") return;
    this.gathered.object();
    this.made.push({ id, shape });
  }
}

type Shape = { readonly n: number; hidden: boolean; box: boolean };

/** Counts a part's shapes as they open, and holds those the scan stands in. */
class Shapes {
  count = 0;
  private readonly standing: Shape[] = [];
  private readonly gathered: Gathered;
  constructor(gathered: Gathered) {
    this.gathered = gathered;
  }
  /** The number of the shape an element is, or else stands in; null at the part's own level. */
  open(name: string, empty: boolean): number | null {
    if (!SHAPES.has(name)) return this.innermost?.n ?? null;
    const n = this.count++;
    if (!empty) {
      this.gathered.object();
      // What a hidden group holds is hidden with it.
      this.standing.push({ n, hidden: this.innermost?.hidden ?? false, box: false });
    }
    return n;
  }
  close(name: string): void {
    if (SHAPES.has(name)) this.standing.pop();
  }
  get innermost(): Shape | null {
    return this.standing.at(-1) ?? null;
  }
}

/** Words of a slide that are not in its own text: a text box's, or a hidden shape's. */
export type ApartText = {
  readonly shape: number;
  readonly box: boolean;
  readonly hidden: boolean;
  readonly said: Said;
};

/** What a part drawn like a slide holds. */
export type Drawn = {
  /** Whether a slide says that it is not shown. */
  readonly notShown: boolean;
  /** Its text, without what stands apart. */
  readonly said: Said;
  readonly apart: readonly ApartText[];
  /** The shapes that show a picture; null for one at no shape, the background. A list's marks may be pictures, and are
   * none of these. */
  readonly pictures: readonly (number | null)[];
  /** How many shapes it holds; `null` where some of the markup was not read. */
  readonly shapes: number | null;
  /** The shapes it says are hidden. */
  readonly hidden: readonly number[];
  readonly links: readonly LinkMade[];
  /** What the part says of its pictures and other drawings, each at its shape. */
  readonly described: readonly { readonly shape: number | null; readonly hidden: boolean; readonly text: string }[];
  /** The shape each relationship asked for is first used at. */
  readonly at: ReadonlyMap<string, number | null>;
  /** Those of them first used in a shape that is hidden. */
  readonly unseen: ReadonlySet<string>;
  /** How many paragraphs with words have a number that is not given. */
  readonly unnumbered: number;
};

/** How a part is to be read: what gives its lists the marks it does not state itself; the place what is not read is stated at; whether text boxes and hidden shapes stand apart
 * from the rest, or the text is whole in its own order; and the relationships whose first use is sought. */
export type Drawing = {
  readonly inherited: Inherited;
  readonly at: Extent | null;
  readonly apart: boolean;
  readonly uses?: readonly Relationship[];
};

/** Reads a part drawn like a slide; null, with why among `into`, for one that could not be read. Every reading of a
 * part counts the same things, so a deck's text and its structure are refused alike. */
export async function readDrawn(
  file: OfficeFile,
  part: PartName,
  drawing: Drawing,
  into: Unread[],
): Promise<{ readonly ok: true; readonly drawn: Drawn | null } | DocumentRefusal> {
  const given = await drawing.inherited.of(part);
  if (!given.ok) return given;
  const gathered = new Gathered();
  const shapes = new Shapes(gathered);
  const links = new LinksMade(gathered);
  const own = new Paragraphs();
  const apart = new Map<number, Pick<ApartText, "box" | "hidden"> & { readonly text: Paragraphs }>();
  const pictures = new Set<number | null>();
  const hidden: number[] = [];
  const described: { shape: Shape | null; text: string }[] = [];
  const ids = new Set((drawing.uses ?? []).map((r) => r.id));
  const at = new Map<string, number | null>();
  const unseen = new Set<string>();
  const bullets = new Bullets(given.inherits);
  const cells = new Cells();
  let unnumbered = 0;
  let root = true;
  let notShown = false;
  const paragraphs = new ParagraphReader(gathered, (line) => {
    const shape = shapes.innermost;
    if (line === "") return;
    const number = bullets.next(line);
    if (number === null && isVisible(line)) unnumbered++;
    if (number !== null) gathered.text(number.length);
    if (!drawing.apart || shape === null || !(shape.box || shape.hidden)) {
      own.add(line, number ?? "", cells.at);
      return;
    }
    let of = apart.get(shape.n);
    if (of === undefined) {
      gathered.object();
      of = { box: shape.box, hidden: shape.hidden, text: new Paragraphs() };
      apart.set(shape.n, of);
    }
    of.text.add(line, number ?? "", cells.at);
  });
  const use = (attrs: Attributes, shape: number | null): void => {
    if (ids.size === 0) return;
    for (const { name, value } of attrs.all())
      if (name.includes(":") && ids.has(value) && !at.has(value)) {
        at.set(value, shape);
        if (shapes.innermost?.hidden === true) unseen.add(value);
      }
  };
  let told = false;
  // Whether the mark of a list is in hand.
  let mark = false;
  // Whether another program's object that the file holds is in hand, whose likeness is no picture: the object is stated.
  let object = false;
  const branch = oneBranch({
    open(name, attrs, empty) {
      told = true;
      // A paragraph is the shape's it stands in, so one that damaged markup leaves open ends with the shape.
      if (SHAPES.has(name)) paragraphs.end();
      const shape = shapes.open(name, empty);
      paragraphs.open(name, empty);
      bullets.open(name, attrs, empty);
      cells.open(name, empty);
      links.open(name, attrs, shape);
      use(attrs, shape);
      if (root) notShown = saysNotShown(name, attrs);
      root = false;
      const standing = shapes.innermost;
      if (name === "cNvPr") {
        // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
        const text = [attrs.get("title"), attrs.get("descr")].filter((t) => t !== null && isVisible(t)).join("\n");
        if (text !== "") {
          gathered.object();
          gathered.text(text.length);
          described.push({ shape: standing, text });
        }
      }
      if (name === "oleObj") object = !empty;
      // One kept elsewhere has nothing but its likeness here.
      else if (name === "link") object = false;
      if (name === "tc" || name === "AlternateContent") gathered.object();
      else if (name === "cNvPr" && standing !== null && isTrue(attrs.get("hidden"))) {
        gathered.object();
        standing.hidden = true;
        hidden.push(standing.n);
      } else if (name === "cNvSpPr" && standing !== null && isTrue(attrs.get("txBox"))) standing.box = true;
      else if (name === "buBlip") mark = !empty;
      else if ((name === "pic" || name === "blip") && !mark && !object && !pictures.has(shape)) {
        gathered.object();
        pictures.add(shape);
      }
    },
    close(name) {
      if (SHAPES.has(name)) paragraphs.end();
      if (name === "buBlip") mark = false;
      else if (name === "oleObj") object = false;
      paragraphs.close(name);
      bullets.close(name);
      cells.close(name);
      shapes.close(name);
    },
    text: (text) => paragraphs.text(text),
  });
  const reader: PartReader = {
    open(name, attrs, empty) {
      told = false;
      branch.open(name, attrs, empty);
      // What only a branch not read uses still hangs on the shape that holds the branches.
      if (!told) use(attrs, shapes.innermost?.n ?? null);
    },
    close: (name) => branch.close(name),
    text: (text) => branch.text(text),
  };
  const found: Unread[] = [];
  const scan = await scanAt(file, part, reader, drawing.at, found, gathered);
  if (typeof scan !== "boolean") return scan;
  into.push(...found);
  if (!scan) return { ok: true, drawn: null };
  paragraphs.end();
  into.push(...symbolsUnread(part, paragraphs.symbols, drawing.at));
  const texts = Array.from(apart, ([shape, t]) => ({ shape, box: t.box, hidden: t.hidden, said: t.text.said }));
  return {
    ok: true,
    drawn: {
      notShown,
      said: own.said,
      apart: texts.filter((t) => isVisible(t.said.text)),
      pictures: [...pictures],
      // A count short of the slide's would call a shape it does hold no part of it.
      shapes: found.length === 0 ? shapes.count : null,
      hidden,
      links: links.made,
      described: described.map((d) => ({ shape: d.shape?.n ?? null, hidden: d.shape?.hidden ?? false, text: d.text })),
      at,
      unseen,
      unnumbered,
    },
  };
}

const saysNotShown = (root: string, attrs: Attributes): boolean => root === "sld" && isFalse(attrs.get("show"));

// Ends a scan that has met what it was made for.
class Met extends Error {}

/** Whether a slide is not shown, by the deck or by its own root element, the one thing read of it. A slide that cannot
 * be opened says nothing of it. */
export async function isNotShown(file: OfficeFile, slide: Slide): Promise<boolean | DocumentRefusal> {
  if (slide.unshown) return true;
  let notShown = false;
  let met = false;
  const reader: PartReader = {
    open(name, attrs) {
      notShown = saysNotShown(name, attrs);
      met = true;
      throw new Met();
    },
    close() {},
    text() {},
  };
  try {
    const scan = await scanAt(file, slide.part, reader, null, [], new Gathered());
    if (typeof scan !== "boolean" && !met) return scan;
  } catch (e) {
    // A root the part's last characters open is met outside the reading, which would else answer for it.
    if (!(e instanceof Met)) throw e;
  }
  return notShown;
}
