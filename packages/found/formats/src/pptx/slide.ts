// One slide's markup, and that of the parts written like one: speaker notes, masters and layouts.

import type { PartName } from "@civicsmith/found-formats-container";
import type { DocumentRefusal, Unread } from "../../contract.ts";
import { Gathered } from "../office/parts.ts";
import { type Attributes, oneBranch, type PartReader } from "../office/scan.ts";
import type { OfficeFile } from "../reader.ts";
import { isVisible, unread } from "../units.ts";
import { type Deck, isFalse, type Slide, scanAt, shapePlace } from "./deck.ts";

// The elements that are shapes. Every one takes the next number of its slide as it opens, a group before its members,
// so a shape's number means one thing in every reference to the slide.
const SHAPES: ReadonlySet<string> = new Set(["sp", "pic", "graphicFrame", "cxnSp", "grpSp"]);
const LINKS: ReadonlySet<string> = new Set(["hlinkClick", "hlinkHover", "hlinkMouseOver"]);

/** The text of paragraphs as they are read: each its runs joined, a line break a new line in it, and those that hold
 * nothing left out. */
class Paragraphs {
  private readonly lines: string[] = [];
  add(line: string): void {
    if (line !== "") this.lines.push(line);
  }
  get text(): string {
    return this.lines.join("\n");
  }
}

/** Reads DrawingML paragraphs, handing each over as it ends. */
export class ParagraphReader {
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
      this.gathered.object();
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
  }
  /** Ends the paragraph in hand: one the part breaks off in is read as far as it goes. */
  end(): void {
    if (this.line !== null) this.ended(this.line);
    this.line = null;
    this.inText = false;
  }
}

/** The text of a part written like a slide, whole and in its own order. */
export async function readWholeText(
  file: OfficeFile,
  part: PartName,
  at: Slide | null,
  into: Unread[],
  gathered: Gathered,
): Promise<{ readonly ok: true; readonly text: string } | DocumentRefusal> {
  const all = new Paragraphs();
  const paragraphs = new ParagraphReader(gathered, (line) => all.add(line));
  const reader = oneBranch({
    open: (name, _attrs, empty) => paragraphs.open(name, empty),
    close: (name) => paragraphs.close(name),
    text: (text) => paragraphs.text(text),
  });
  const scan = await scanAt(file, part, reader, at?.place ?? null, into, gathered);
  if (typeof scan !== "boolean") return scan;
  paragraphs.end();
  return { ok: true, text: scan ? all.text : "" };
}

/** A slide's text: that outside its text boxes, and each box's that shows anything, by its shape; and whether the slide
 * says that it is not shown. */
export type SlideText = {
  readonly notShown: boolean;
  readonly body: string;
  readonly boxes: readonly { readonly shape: number; readonly text: string }[];
};

/** Reads a slide's text; null, with why among `into`, for a slide that could not be read. */
export async function readSlideText(
  file: OfficeFile,
  slide: Slide,
  into: Unread[],
): Promise<{ readonly ok: true; readonly slide: SlideText | null } | DocumentRefusal> {
  const gathered = new Gathered();
  const shapes = new ShapeCount();
  const body = new Paragraphs();
  const boxes = new Map<number, Paragraphs>();
  // A picture at no shape is the slide's own background.
  const pictures = new Set<number | null>();
  let notShown = false;
  const paragraphs = new ParagraphReader(gathered, (line) => {
    const shape = shapes.innermost;
    ((shape === null ? undefined : boxes.get(shape)) ?? body).add(line);
  });
  const reader = oneBranch({
    open(name, attrs, empty) {
      const shape = shapes.open(name, empty);
      paragraphs.open(name, empty);
      if (name === "sld") notShown = isFalse(attrs.get("show"));
      else if (name === "tc") gathered.object();
      else if (name === "cNvSpPr" && shape !== null) {
        const box = attrs.get("txBox");
        if ((box === "1" || box === "true") && !boxes.has(shape)) {
          gathered.object();
          boxes.set(shape, new Paragraphs());
        }
      } else if ((name === "pic" || name === "blip") && !pictures.has(shape)) {
        gathered.object();
        pictures.add(shape);
      }
    },
    close(name) {
      paragraphs.close(name);
      shapes.close(name);
    },
    text: (text) => paragraphs.text(text),
  });
  const scan = await scanAt(file, slide.part, reader, slide.place, into, gathered);
  if (typeof scan !== "boolean") return scan;
  if (!scan) return { ok: true, slide: null };
  paragraphs.end();
  const read = {
    notShown,
    body: body.text,
    boxes: Array.from(boxes, ([shape, text]) => ({ shape, text: text.text })).filter((b) => isVisible(b.text)),
  };
  if (!isVisible(read.body) && read.boxes.length === 0)
    for (const shape of pictures)
      into.push(unread("picture-unread", { part: slide.part, at: shapePlace(slide, shape) }));
  return { ok: true, slide: read };
}

/** Counts a slide's shapes as they open, and tells the innermost one the scan stands in. */
class ShapeCount {
  count = 0;
  private readonly standing: number[] = [];
  /** The shape an element is, or else stands in; null at the slide's own level. */
  open(name: string, empty: boolean): number | null {
    if (!SHAPES.has(name)) return this.innermost;
    const shape = this.count++;
    if (!empty) this.standing.push(shape);
    return shape;
  }
  close(name: string): void {
    if (SHAPES.has(name)) this.standing.pop();
  }
  get innermost(): number | null {
    return this.standing.at(-1) ?? null;
  }
}

/** What a slide's markup holds beside its text: whether it says it is not shown; its shapes, `null` where some of the
 * markup was not read; the links made on it, by relationship; and the shape each relationship is first used at. */
export type SlideUses = {
  readonly notShown: boolean;
  readonly shapes: number | null;
  readonly links: readonly { readonly id: string; readonly shape: number | null }[];
  readonly at: ReadonlyMap<string, number | null>;
};

/** Reads what a slide holds beside its text; null, with why among `into`, for a slide that could not be read. */
export async function readSlideUses(
  file: OfficeFile,
  deck: Deck,
  slide: Slide,
  into: Unread[],
  gathered: Gathered,
): Promise<{ readonly ok: true; readonly slide: SlideUses | null } | DocumentRefusal> {
  const ids = new Set((deck.byPart.get(slide.part) ?? []).map((r) => r.id));
  const shapes = new ShapeCount();
  const links: { id: string; shape: number | null }[] = [];
  const at = new Map<string, number | null>();
  let notShown = false;
  const use = (attrs: Attributes, shape: number | null): void => {
    for (const { name, value } of attrs.all())
      if (name.includes(":") && ids.has(value) && !at.has(value)) at.set(value, shape);
  };
  let told = false;
  const branch = oneBranch({
    open(name, attrs, empty) {
      told = true;
      const shape = shapes.open(name, empty);
      use(attrs, shape);
      if (name === "sld") notShown = isFalse(attrs.get("show"));
      else if (LINKS.has(name)) {
        // A link with an empty relationship is an action of the show, such as its next slide, and names no address.
        const id = attrs.prefixed("id");
        if (id === null || id === "") return;
        gathered.object();
        links.push({ id, shape });
      }
    },
    close: (name) => shapes.close(name),
    text() {},
  });
  const reader: PartReader = {
    open(name, attrs, empty) {
      told = false;
      branch.open(name, attrs, empty);
      // What only a branch not read uses still hangs on the shape that holds the branches.
      if (!told) use(attrs, shapes.innermost);
    },
    close: (name) => branch.close(name),
    text: (text) => branch.text(text),
  };
  const found: Unread[] = [];
  const scan = await scanAt(file, slide.part, reader, slide.place, found, gathered);
  if (typeof scan !== "boolean") return scan;
  into.push(...found);
  if (!scan) return { ok: true, slide: null };
  // A count short of the slide's would call a shape it does hold no part of it.
  const shapeCount = found.length === 0 ? shapes.count : null;
  return { ok: true, slide: { notShown, shapes: shapeCount, links, at } };
}
