// The slides of an OpenDocument deck, in the order the file holds them, which is the deck's own: each slide's shapes
// numbered as they open, its text outside its text boxes, and what hangs on it: its text boxes, its speaker notes and
// its comments; and the headers and footers the file states once for the slides that show them.

import type { Extent } from "@civicsmith/found-passages";
import type { UnitKind } from "../../contract.ts";
import { owned } from "../docx/kept.ts";
import type { Into, Reach } from "../odf/document.ts";
import {
  type Drawn,
  Frames,
  Holder,
  LINKS,
  type Made,
  type Missed,
  Paragraph,
  Piece,
  unsigned,
  Walk,
} from "../odf/walk.ts";
import type { Gathered } from "../office/parts.ts";
import type { Attributes } from "../office/scan.ts";
import { joined, type Said, slidePlace } from "../units.ts";

/** The drawings a slide's shapes are numbered over. A shape's number is part of the addresses of what is cited on it, so
 * the list does not change: another drawing's words are the slide's, under no number of their own. */
const NUMBERED: ReadonlySet<string> = new Set([
  "draw:frame",
  "draw:custom-shape",
  "draw:rect",
  "draw:ellipse",
  "draw:circle",
  "draw:line",
  "draw:polyline",
  "draw:polygon",
  "draw:path",
  "draw:connector",
  "draw:measure",
  "draw:caption",
  "draw:g",
  "draw:page-thumbnail",
  "draw:control",
  "draw:object",
  "draw:image",
]);

const RUNNING: ReadonlyMap<string, readonly [UnitKind, string]> = new Map([
  ["presentation:header-decl", ["header", "header"]],
  ["presentation:footer-decl", ["footer", "footer"]],
  ["presentation:date-time-decl", ["footer", "date"]],
]);

/** A shape's own words: the paragraphs in it that are in no shape within it. */
export class Shape extends Holder {
  /** Its number on the slide; `null` for the slide's words outside every numbered shape. */
  readonly number: number | null;
  /** Whether it is a frame that is no placeholder of the slide's layout: a text box in it is then a free one. */
  readonly frame: boolean;
  /** Whether the slide does not show it, itself or with the group that holds it. */
  readonly hidden: boolean;
  /** Whether it is a free text box. */
  box = false;
  constructor(number: number | null, frame: boolean, hidden = false) {
    super();
    this.number = number;
    this.frame = frame;
    this.hidden = hidden;
  }
}

/** The words of several shapes, one after another, those that hold none left out. */
export const wordsOf = (shapes: readonly Holder[]): Said => joined(shapes.map((s) => s.said));

/** A slide's speaker notes: the words of its boxes, then those outside any. */
export class Notes extends Piece {
  readonly boxes: Holder[] = [];
  override get said(): Said {
    return joined([wordsOf(this.boxes), super.said]);
  }
}

export type Slide = {
  readonly number: number;
  /** Whether what hangs on it is asked for. */
  readonly asked: boolean;
  readonly hidden: boolean;
  readonly shapes: Shape[];
  /** How many shapes are numbered. */
  count: number;
  /** The shapes the file itself says are hidden, by their numbers. */
  readonly hiddenShapes: number[];
  notes: Notes | null;
  readonly comments: Piece[];
  /** What is said of its pictures and those of what hangs on it. */
  readonly described: Described[];
  /** Whether a picture stands behind it, or on it in no shape. */
  pictured: boolean;
};

/** What the file says of a drawing: the numbered shape it is, or what of the slide it stands in. */
export type Described = {
  readonly piece: Piece;
  readonly shape: number | null;
  readonly within: "notes" | "comment" | null;
  readonly hidden: boolean;
};

type Around = { readonly href: string | null; placed: boolean };

export class Deck extends Walk {
  /** The slides whose notes and comments are asked for; and how many shapes each slide has, by its number from one. */
  readonly slides: Slide[] = [];
  readonly counts: number[] = [];
  /** The headers and footers stated for the whole deck, and the name the slides ask each by. */
  readonly running: { readonly piece: Piece; readonly name: string }[] = [];
  readonly links: Made[] = [];
  readonly missed: Missed[] = [];
  readonly objects = new Map<string, Drawn>();
  readonly names = new Map<string, number>();
  /** The place each named shape is at. */
  readonly shapeNames = new Map<string, Extent>();
  /** Whether the part holds the body of a deck at all. */
  found = false;

  private readonly placeOf: (piece: Piece) => Extent | null;
  private inBody = false;
  // Bodies within the body, which no file has: their ends are not its end.
  private nested = 0;
  private slide: Slide | null = null;
  // Whether a page's style hides it, by the style's name.
  private readonly hides = new Map<string, boolean>();
  private style: string | null = null;
  private readonly lineEnds: ((paragraph: Paragraph) => void)[] = [];
  // Each link open, and those of them around shapes that no shape has opened in yet: the first to open is what such a
  // link is of.
  private readonly around: Around[] = [];
  private waiting: Around[] = [];
  private readonly frames = new Frames();
  // What the words and the links at each open holder are of: the innermost piece or numbered shape about it.
  private readonly owners: (Holder | null)[] = [];
  // The comments open, the innermost last.
  private readonly remarks: Piece[] = [];

  private readonly ended: (slide: Slide) => void;
  private readonly reach: Reach;
  private readonly tellsLink: Into["linked"];

  /** `ended` is given each slide as it closes, whose shapes and their words are then let go. */
  constructor(
    part: string,
    gathered: Gathered,
    placeOf: Deck["placeOf"],
    { styles, lists, reach, linked }: Pick<Into, "styles" | "lists" | "reach" | "linked">,
    ended: Deck["ended"],
  ) {
    super(part, gathered, lists, true);
    this.others = styles;
    this.placeOf = placeOf;
    this.ended = ended;
    this.reach = reach;
    this.tellsLink = linked;
  }

  get reached(): number {
    return this.counts.length;
  }
  // A deck tracks no changes.
  readonly declared = 0;

  /** What stands on no slide goes with the one before it, or with the first. */
  protected override get asked(): boolean {
    return this.slide?.asked ?? this.asks(Math.max(0, this.counts.length - 1));
  }
  private asks(slide: number): boolean {
    return slide >= this.reach.from && slide < this.reach.to;
  }

  private stands(holder: Holder): void {
    this.holders.push(holder);
    const owns = holder instanceof Piece || (holder instanceof Shape && holder.number !== null);
    this.owners.push(owns ? holder : (this.owners.at(-1) ?? null));
  }

  private ends(): Holder | undefined {
    this.owners.pop();
    const holder = this.holders.pop();
    holder?.closes();
    return holder;
  }

  // ---- paragraphs ----

  protected override paragraphOpens(): Holder | null {
    let { holder } = this;
    const { slide } = this;
    if (holder === null) {
      if (slide === null) return null;
      // Words on the slide in no numbered shape are the slide's, where they stand among its shapes.
      holder = new Shape(null, false);
      this.gathered.object();
      slide.shapes.push(holder as Shape);
      this.loose = holder;
      this.stands(holder);
    }
    this.lineEnds.push(this.lineOf(holder));
    return holder;
  }

  private loose: Holder | null = null;

  protected override paragraphCloses(holder: Holder, paragraph: Paragraph): void {
    this.lineEnds.pop()?.(paragraph);
    if (holder === this.loose && holder.paragraphs.length === 0) {
      this.loose = null;
      this.ends();
    }
  }

  // ---- everything else ----

  protected override enter(name: string, attrs: Attributes): void {
    if (!this.inBody) {
      this.styles.see(name, attrs, (chars) => this.gathered.text(chars));
      this.styled(name, attrs);
      return;
    }
    this.frames.enter(name);
    if (name === "office:presentation") {
      this.nested++;
      return;
    }
    const running = RUNNING.get(name);
    if (running !== undefined && this.slide === null) {
      const [kind, what] = running;
      const stated = attrs.get("name") ?? what;
      this.keeps(stated);
      const piece = new Piece(kind, this.part, null);
      this.running.push({ piece, name: `${stated} (${what})` });
      this.stands(piece);
      this.reopen(piece);
      return;
    }
    if (name === "draw:page") {
      this.paged(attrs);
      return;
    }
    const { slide } = this;
    if (slide === null) return;
    if (name === "presentation:notes") {
      if (slide.asked) this.gathered.spend(4, 0);
      slide.notes ??= new Notes("speaker-note", this.part, null);
      slide.notes.passing = !slide.asked;
      if (this.behind(name, attrs)) slide.notes.picture = true;
      this.stands(slide.notes);
      return;
    }
    const { notes } = slide;
    // A numbered shape is told what stands behind it as it begins.
    if (!NUMBERED.has(name) && this.behind(name, attrs)) this.pictures(slide);
    if (name === "office:annotation") {
      if (slide.asked) this.gathered.object();
      const comment = new Piece("comment", this.part, null, unsigned());
      comment.passing = !slide.asked;
      if (slide.asked) slide.comments.push(comment);
      this.remarks.push(comment);
      this.stands(comment);
      return;
    }
    if (LINKS.has(name) || name === "presentation:event-listener") {
      this.linked(name, attrs);
      return;
    }
    // The shapes of a slide's notes have no number of the slide's; a box of them is a box of the notes.
    if (notes !== null && this.holders[0] === notes) {
      if (NUMBERED.has(name) && this.behind(name, attrs)) this.pictures(slide);
      if (name === "draw:object" || name === "draw:object-ole") this.drawn(attrs.get("href"));
      if (name !== "draw:text-box") return;
      const box = new Holder();
      box.passing = !slide.asked;
      if (slide.asked) {
        this.gathered.spend(3, 0);
        notes.boxes.push(box);
      }
      this.stands(box);
      return;
    }
    this.shaped(name, attrs, slide);
  }

  protected override leave(name: string): void {
    if (!this.inBody) {
      if (name === "style:style") this.style = null;
      return;
    }
    const pictured = this.frames.leave(name);
    if (name === "office:presentation") {
      if (this.nested > 0) this.nested--;
      else this.inBody = false;
      return;
    }
    if (RUNNING.has(name) && this.slide === null) {
      const piece = this.ends();
      const words = piece?.paragraphs.pop();
      if (piece !== undefined && words !== undefined) {
        piece.lines.push(words.text);
        this.paragraphsOpen--;
      }
      return;
    }
    if (name === "draw:page") {
      this.turned();
      return;
    }
    const { slide } = this;
    if (slide === null) return;
    if (name === "presentation:notes") this.ends();
    else if (name === "office:annotation") {
      this.ends();
      const comment = this.remarks.pop();
      if (comment?.picture) this.misses(slide.number, null);
    } else if (name === "text:a" || name === "draw:a") {
      const link = this.around.pop();
      if (link === undefined || link.placed) return;
      this.waiting.pop();
      if (link.href !== null) this.follows(link.href, this.place());
    } else if (slide.notes !== null && this.holders[0] === slide.notes) {
      if (name === "draw:text-box") this.ends();
      if (pictured) (this.remarks.at(-1) ?? slide.notes).picture = true;
    } else if (NUMBERED.has(name)) {
      const shape = this.ends();
      const shows = this.remarks.at(-1) ?? shape;
      if (pictured && shows !== undefined) shows.picture = true;
    }
  }

  protected override described(text: string): void {
    const { slide } = this;
    if (slide === null) return;
    this.gathered.object();
    const owner = this.owners.at(-1) ?? null;
    const piece = new Piece("picture-text", this.part, null);
    piece.lines.push(text);
    slide.described.push({
      piece,
      shape: owner instanceof Shape ? owner.number : null,
      within: owner instanceof Notes ? "notes" : owner instanceof Piece ? "comment" : null,
      hidden: owner instanceof Shape && owner.hidden,
    });
  }

  /** A declaration's words stand in it with no paragraph of their own. */
  private reopen(piece: Piece): void {
    piece.paragraphs.push(new Paragraph());
    this.paragraphsOpen++;
  }

  private styled(name: string, attrs: Attributes): void {
    if (name === "office:presentation") {
      this.inBody = true;
      this.found = true;
    } else if (name === "style:style" && attrs.get("family") === "drawing-page") this.style = attrs.get("name");
    else if (name === "style:drawing-page-properties" && this.style !== null) {
      const visibility = attrs.get("visibility");
      if (visibility === null) return;
      this.keeps(this.style);
      this.hides.set(this.style, visibility === "hidden");
    }
  }

  private paged(attrs: Attributes): void {
    // A page within a page is no deck: it ends the one it stands in.
    this.turned();
    const asked = this.asks(this.counts.length);
    // It keeps a list for each kind of thing that hangs on it.
    if (asked) this.gathered.spend(4, 0);
    const own = attrs.get("visibility");
    const hidden = own === null ? this.hides.get(attrs.get("style-name") ?? "") === true : own === "hidden";
    const number = this.counts.push(0);
    const slide: Slide = {
      number,
      asked,
      hidden,
      shapes: [],
      count: 0,
      hiddenShapes: [],
      notes: null,
      comments: [],
      described: [],
      pictured: this.behind("draw:page", attrs),
    };
    if (asked) this.slides.push(slide);
    this.slide = slide;
    const name = attrs.get("name");
    if (name !== null && !this.names.has(name) && this.reach.names?.has(name) !== false) {
      this.keeps(name);
      this.names.set(name, number);
    }
  }

  private turned(): void {
    const { slide } = this;
    if (slide === null) return;
    const shows = slide.shapes.filter((s) => s.picture);
    if (slide.pictured || shows.some((s) => s.number === null)) this.misses(slide.number, null);
    for (const { number } of shows) if (number !== null) this.misses(slide.number, number);
    if (slide.notes?.picture) this.misses(slide.number, null);
    this.remarks.length = 0;
    this.owners.length = 0;
    this.around.length = 0;
    this.waiting = [];
    this.holders.length = 0;
    this.slide = null;
    this.gives(slide);
  }

  /** Gives the slide a part that breaks off leaves open. */
  finish(): void {
    if (this.slide !== null) this.gives(this.slide);
    this.slide = null;
  }

  private gives(slide: Slide): void {
    let paragraphs = 0;
    let chars = 0;
    for (const { lines, cells } of slide.shapes) {
      paragraphs += lines.length + cells.size;
      for (const line of lines) chars += line.length;
    }
    for (const { piece } of slide.described) chars += piece.text.length;
    this.gathered.release(2 * (slide.shapes.length + slide.described.length) + paragraphs, chars);
    this.counts[slide.number - 1] = slide.count;
    this.ended(slide);
    // What hangs on the slide may still name a shape.
    for (const { lines } of slide.shapes) lines.length = 0;
    slide.shapes.length = slide.described.length = 0;
  }

  protected override shown(holder: Holder): void {
    if (this.slide === null) holder.picture = true;
    else this.pictures(this.slide);
  }

  /** A picture stands here: in a comment, the notes, a shape, or on the slide itself. */
  private pictures(slide: Slide): void {
    const { notes } = slide;
    const within = this.remarks.at(-1) ?? (notes !== null && this.holders[0] === notes ? notes : this.holder);
    if (within === null) slide.pictured = true;
    else within.picture = true;
  }

  /** A place that shows a picture is stated. */
  private misses(slide: number, shape: number | null): void {
    if (!this.asks(slide - 1)) return;
    const place = slidePlace(slide, shape);
    this.gathered.object();
    this.missed.push({ code: "picture-unread", at: () => place });
  }

  /** An object is drawn here. */
  private drawn(href: string | null): void {
    const at = this.place();
    if (href === null) {
      if (!this.asked) return;
      this.gathered.object();
      this.missed.push({ code: "part-not-opened", at });
    } else if (!this.objects.has(href)) {
      this.keeps(href);
      const owner = this.owners.at(-1);
      const unseen = this.slide?.hidden === true || (owner instanceof Shape && owner.hidden);
      this.objects.set(owned(href), { at, cover: null, unseen });
    }
  }

  private shaped(name: string, attrs: Attributes, slide: Slide): void {
    const within = this.holder;
    // An object is at the frame it stands in, not at a shape of its own.
    if (name === "draw:object" || name === "draw:object-ole") this.drawn(attrs.get("href"));
    if (name === "draw:text-box") {
      if (within instanceof Shape && within.frame) within.box = true;
      return;
    }
    if (NUMBERED.has(name)) {
      this.gathered.object();
      const marked = attrs.get("display") === "none";
      const number = slide.count++;
      // What a hidden group holds is hidden with it.
      const hidden = marked || (within instanceof Shape && within.hidden);
      const shape = new Shape(number, name === "draw:frame" && attrs.get("class") === null, hidden);
      shape.picture = this.behind(name, attrs);
      slide.shapes.push(shape);
      if (marked && slide.asked) {
        this.gathered.paragraph();
        slide.hiddenShapes.push(number);
      }
      const named = attrs.get("name");
      if (named !== null && !this.shapeNames.has(named) && this.reach.names?.has(named) !== false) {
        this.keeps(named);
        this.shapeNames.set(named, slidePlace(slide.number, shape.number));
      }
      if (this.waiting.length > 0) {
        const place = slidePlace(slide.number, shape.number);
        for (const link of this.waiting) {
          link.placed = true;
          if (link.href !== null) this.follows(link.href, () => place);
        }
        this.waiting = [];
      }
      this.stands(shape);
    }
  }

  // ---- links ----

  /** The place of what stands here: the innermost shape, the piece whose words these are, or the slide. */
  private place(): Made["from"] {
    const owner = this.owners.at(-1) ?? null;
    const place = slidePlace(this.slide?.number ?? 1, owner instanceof Shape ? owner.number : null);
    return owner instanceof Piece ? () => this.placeOf(owner) ?? place : () => place;
  }

  private linked(name: string, attrs: Attributes): void {
    const href = attrs.get("href");
    // What a click on a shape does is a link where it shows a slide or a document.
    const shows = name !== "presentation:event-listener" || attrs.get("action") === "show";
    const opens = name === "text:a" || name === "draw:a";
    // Words are a link where they stand; a link outside a paragraph is of the shape it wraps.
    const wraps = opens && this.paragraphsOpen === 0;
    if (opens) {
      const link = { href, placed: !wraps };
      this.around.push(link);
      if (wraps) this.waiting.push(link);
    }
    if (href !== null && shows && !wraps) this.follows(href, this.place());
  }

  private follows(href: string, from: Made["from"]): void {
    this.tellsLink(href);
    if (!this.asked) return;
    this.keeps(href);
    this.links.push({ href: owned(href), from });
  }
}
