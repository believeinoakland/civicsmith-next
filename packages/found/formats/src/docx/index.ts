// Word documents. The body is one section, and each part beside it another; what the body itself holds outside its
// running text, its deletions and its text boxes, is the last. A section is read from its part each time it is asked;
// what the body's reading tells the others, the places of their marks, is kept once it is known.

import { containerImages } from "@civicsmith/found-formats-container";
import type { EnvelopeExtent, EnvelopeItem, Extent } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  ActivePart,
  DocumentRefusal,
  DocumentStructure,
  EnvelopeRead,
  OverLimit,
  PartRefused,
  UnitKind,
  Unread,
} from "../../contract.ts";
import { activeParts } from "../office/active.ts";
import { draws, graphicParts, readGraphic } from "../office/graphics.ts";
import {
  bytesInFile,
  Gathered,
  linksUnread,
  readRelationships,
  scanPart,
  scanSidePart,
  textOver,
} from "../office/parts.ts";
import { readProperties, titleOf } from "../office/properties.ts";
import type { OfficeOpened, OfficeReader, Section, SectionRead } from "../reader.ts";
import { IMAGE_TYPES } from "../registry.ts";
import { type Element, isVisible, type ParagraphElement, PartPlaces, paraPlace, refused, unread } from "../units.ts";
import { linksOf, type Told } from "./links.ts";
import { readNumbering } from "./numbering.ts";
import { SIDES, type SideKind, type SidePart, toldElsewhere, WordParts } from "./parts.ts";
import { Lines, type Paragraph, type Piece, type Spot, type Story, StoryReader } from "./story.ts";
import { readStyles, type Styles } from "./styles.ts";
import { cellPlace } from "./tables.ts";

/** A body's or a side part's reading: its paragraphs, what it holds beside them, and what of it was not read. */
type Read = {
  readonly ok: true;
  /** Let go one by one by the reader that takes them. */
  readonly paragraphs: Paragraph[];
  readonly story: Story;
  readonly unread: readonly Unread[];
};

/** A side part's reading: what it holds, the place of each of its pieces, and where in the body each hangs. */
type SideRead = {
  readonly ok: true;
  readonly story: Story;
  readonly at: readonly Extent[];
  readonly anchors: readonly (Extent | null)[];
  readonly aside: readonly Element[];
};

/** The notes Word writes to draw the line above notes, which are no one's words. */
const SEPARATOR = /^(?:separator|continuationSeparator|continuationNotice)$/;

const malformed = (part: string): PartRefused => ({ ok: false, code: "part-malformed", part, detail: null });

const bodyPlace = ({ para, run }: Spot): Extent => paraPlace(para, run);
const bodySpot = (at: Spot | null | undefined): Extent | null =>
  at === null || at === undefined ? null : bodyPlace(at);

/** Opens a DOCX. */
export const openDocx: OfficeReader = async (file) => {
  const relationships = await readRelationships(file);
  if (!("of" in relationships)) return relationships;
  const parts = new WordParts(file, relationships);
  const sides = parts.sides();
  const texts = new Set<string>([file.mainPart, ...sides.map((s) => s.part)]);
  const over = textOver(file, (name) => texts.has(name));
  if (over !== null) return over;
  const properties = await readProperties(file, relationships);
  if (!properties.ok) return properties;
  const whole = [...linksUnread(relationships), ...(properties.unread === null ? [] : [properties.unread])];

  const idsOf = (part: string): ReadonlySet<string> =>
    new Set((relationships.of.get(part) ?? []).flatMap((r) => (r.id === null ? [] : [r.id])));

  // The styles and what of them was not read, kept once they are known.
  let styled: { readonly styles: Styles; readonly unread: readonly Unread[] } | null = null;
  const stylesOf = async (
    into: Unread[] = [],
  ): Promise<{ readonly ok: true; readonly styles: Styles } | DocumentRefusal> => {
    if (styled === null) {
      const notes: Unread[] = [];
      const read = await readStyles(file, parts.styles(), notes);
      if (!read.ok) return read;
      styled = { styles: read.styles, unread: notes };
    }
    into.push(...styled.unread);
    return { ok: true, styles: styled.styles };
  };

  let known: { readonly story: Story; readonly unread: readonly Unread[] } | null = null;
  const readBody = async (): Promise<Read | DocumentRefusal> => {
    const { mainPart: part } = file;
    // A section's limits are counted from its own beginning, so a document read in pieces is refused where one read at
    // once is.
    const gathered = new Gathered();
    const reader = new StoryReader(null, idsOf(part), gathered);
    const scan = await scanPart(file, part, reader.reader, gathered);
    if (!scan.ok) return scan;
    const story = reader.story();
    // A body that is not one is no empty document.
    // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
    if (story.root !== "document") return malformed(part);
    known = { story, unread: scan.unread };
    return { ok: true, paragraphs: reader.paragraphs, ...known };
  };
  const body = async () => (known === null ? readBody() : ({ ok: true, ...known } as const));

  /** The parts one part's text shows that the package does not hold, each at the first place that shows it. */
  const absent = (part: string, story: Story, place: (at: Spot) => Extent | null): readonly Unread[] => {
    const all = new Map<string, Extent | null>();
    for (const r of relationships.of.get(part) ?? []) {
      const at = r.id === null ? undefined : story.uses.get(r.id);
      if (r.external || at === undefined || toldElsewhere(r)) continue;
      const { part: target, held } = parts.target(part, r);
      if (!held && !all.has(target)) all.set(target, place(at));
    }
    return listed(
      "part-unreadable",
      [...all].map(([target, at]) => ({ part: target, at, detail: "part-absent" })),
    );
  };

  /** Where in the body each comment hangs that is marked in a part beside it, by its unit's name: where that part's
   * own text does. */
  let marked: ReadonlyMap<string, Extent> | null = null;
  const markedBeside = async (main: Story): Promise<ReadonlyMap<string, Extent> | DocumentRefusal> => {
    if (marked !== null) return marked;
    const found = new Map<string, Extent>();
    const gathered = new Gathered();
    for (const side of sides) {
      if (side.kind === "comment") continue;
      const read = await readSide(side, main, []);
      if (read === null) continue;
      if (!read.ok) return read;
      for (const [name, spot] of read.story.marks) {
        const at = read.anchors[pieceAt(spot)] ?? null;
        if (at === null || !name.startsWith("comment ") || found.has(name)) continue;
        gathered.object();
        gathered.text(name.length);
        found.set(name, at);
      }
      if (gathered.refusal !== null) return gathered.refusal;
    }
    marked = found;
    return found;
  };

  /** A side part's reading, `null` for one that could not be read; what of it was not is stated among `into`. */
  const readSide = async (side: SidePart, main: Story, into: Unread[]): Promise<SideRead | DocumentRefusal | null> => {
    const { part, kind } = side;
    const { unit, root } = SIDES[kind];
    const gathered = new Gathered();
    const reader = new StoryReader(unit, idsOf(part), gathered);
    const scanned: Unread[] = [];
    const read = await scanSidePart(file, part, reader.reader, scanned, gathered);
    into.push(...scanned);
    if (typeof read !== "boolean") return read;
    if (!read) return null;
    let story = reader.story();
    if (story.root !== root) {
      into.push(unread("part-malformed", { part }));
      return null;
    }
    if (unit === null) {
      const piece = pieceOf(reader.paragraphs);
      const { objects, chars } = story.held;
      story = { ...story, pieces: [piece], held: { objects, chars: chars + piece.text.length } };
    }
    const places = new PartPlaces();
    const placed = placesOf(side, story, main, places);
    const { at } = placed;
    let { anchors } = placed;
    if (kind === "comment" && story.pieces.some((p, k) => p.id !== null && anchors[k] === null)) {
      const beside = await markedBeside(main);
      if ("ok" in beside) return beside;
      anchors = anchors.map((anchor, k) => anchor ?? beside.get(nameIn(kind, story.pieces[k]) ?? "") ?? null);
    }
    const styles = await stylesOf();
    if (!styles.ok) return styles;
    const { elements: aside, boxes } = asides(
      part,
      story,
      places,
      styles.styles,
      (spot) => anchors[pieceAt(spot)] ?? null,
    );
    const pictured = new Set(story.pictures.flatMap((p) => (p.box < 0 ? [pieceAt(p.at)] : [])));
    const inBoxes = new Set(story.pictures.map((p) => p.box));
    const pictures = [
      ...story.pieces.flatMap((piece, k) => (pictured.has(k) && !isVisible(piece.text) ? [at[k] ?? null] : [])),
      ...story.boxes.flatMap((b, k) => (inBoxes.has(b.index) && !isVisible(b.text) ? [boxes[k] ?? null] : [])),
    ];
    for (const place of pictures) into.push(unread("picture-unread", { part, at: place }));
    into.push(...symbolsUnread(part, story));
    for (const one of absent(part, story, (spot) => at[pieceAt(spot)] ?? null)) into.push(one);
    return { ok: true, story, at, anchors, aside };
  };

  /** What of the body was not read: in its part, its pictures with no words beside them, and the parts it shows that
   * are not held or not opened. */
  const bodyUnread = (story: Story, scanned: readonly Unread[]): Unread[] => {
    const shown = new Map<string, Extent>();
    for (const r of relationships.of.get(file.mainPart) ?? []) {
      const at = r.id === null ? undefined : story.uses.get(r.id);
      if (r.external || at === undefined) continue;
      const { part } = parts.target(file.mainPart, r);
      if (!shown.has(part)) shown.set(part, bodyPlace(at));
    }
    return [
      ...scanned,
      ...symbolsUnread(file.mainPart, story),
      ...listed(
        "picture-unread",
        story.pictures.map((p) => ({ part: file.mainPart, at: bodyPlace(p.at) })),
      ),
      ...absent(file.mainPart, story, bodyPlace),
      ...listed(
        "part-not-opened",
        parts.carried().unopened.map((part) => ({ part, at: shown.get(part) ?? null })),
      ),
    ];
  };

  const bodySection: Section = {
    bytes: bytesInFile(file, file.mainPart),
    read: async () => {
      const read = await readBody();
      if (!read.ok) return read;
      const notes = bodyUnread(read.story, read.unread);
      const known = await stylesOf(notes);
      if (!known.ok) return known;
      const { styles } = known;
      const lists = await readNumbering(file, parts.numbering(), notes);
      if (!lists.ok) return lists;
      const { numbering } = lists;
      const elements: ParagraphElement[] = [];
      let unnumbered = 0;
      const next = (
        { box, cell, text, style, outline, list, shows, endHidden }: Paragraph,
        para: number,
      ): ParagraphElement | null => {
        // canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
        if (box >= 0) return null;
        const hidden = styles.hides(shows);
        // Every paragraph of a list is counted, one that shows nothing too, but for one no reader is shown.
        const of = hidden && endHidden ? null : styles.listOf(style, list);
        const number = of === null ? "" : (numbering?.next(of) ?? null);
        if (!isVisible(text)) return null;
        if (number === null) unnumbered++;
        // canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
        // Written out in full where there is nothing more to say of it, which is most of them: made by adding to another,
        // an object takes more memory than its text.
        const heading = cell === null ? styles.heading(style, outline) : null;
        if (cell === null && heading === null && !hidden && !number) return { kind: "body", para, text };
        const more = { ...(hidden ? { hidden } : {}), ...(number ? { lead: number } : {}) };
        if (cell !== null) return { kind: "table-cell", para, text, cell: cellPlace(cell), ...more };
        if (heading !== null) return { kind: "heading", para, text, level: heading.level, ...more };
        return { kind: "body", para, text, ...more };
      };
      // Each paragraph is let go as its element is made, so a long body is not held twice.
      const left = read.paragraphs.reverse();
      for (let para = 0, one = left.pop(); one !== undefined; para++, one = left.pop()) {
        const element = next(one, para);
        if (element !== null) elements.push(element);
      }
      // canon:8ghvb1 — Undetermined is a first-class answer
      if (unnumbered > 0) notes.push(unread("list-numbers-unread", { part: file.mainPart, count: unnumbered }));
      const paragraphs = paragraphsOf(read.story, read.unread);
      return { ok: true, elements, unread: notes, ...(paragraphs === null ? {} : { paragraphs }) };
    },
  };

  const sideSection = (side: SidePart): Section => ({
    bytes: bytesInFile(file, side.part),
    read: async () => {
      const main = await body();
      if (!main.ok) return main;
      const notes: Unread[] = [];
      const read = await readSide(side, main.story, notes);
      if (read === null) return { ok: true, elements: [], unread: notes };
      if (!read.ok) return read;
      const { story, at, anchors, aside } = read;
      const styles = await stylesOf();
      if (!styles.ok) return styles;
      const elements = story.pieces.flatMap((piece, k): Element[] => {
        const place = at[k];
        return place === undefined || SEPARATOR.test(piece.type ?? "")
          ? []
          : [
              {
                kind: side.kind,
                place,
                text: piece.text,
                anchor: anchors[k] ?? null,
                hidden: styles.styles.hides(piece.shows),
              },
            ];
      });
      return { ok: true, elements: [...elements, ...aside], unread: notes };
    },
  });

  const asideSection: Section = {
    bytes: 0,
    read: async (): Promise<SectionRead | DocumentRefusal> => {
      const main = await body();
      if (!main.ok) return main;
      const styles = await stylesOf();
      if (!styles.ok) return styles;
      const places = new PartPlaces();
      return {
        ok: true,
        elements: asides(file.mainPart, main.story, places, styles.styles, (_, from) => bodySpot(from)).elements,
        unread: [],
      };
    },
  };

  const graphicSection = (part: string): Section => ({
    bytes: bytesInFile(file, part),
    read: async (): Promise<SectionRead | DocumentRefusal> => {
      const main = await body();
      if (!main.ok) return main;
      const lost: Unread[] = [];
      const read = await readGraphic(file, part, lost);
      if (!read.ok) return read;
      const use = (relationships.of.get(file.mainPart) ?? []).find(
        (r) => draws(r) && r.id !== null && main.story.uses.has(r.id) && parts.target(file.mainPart, r).part === part,
      );
      const anchor = bodySpot(use?.id === undefined || use.id === null ? null : main.story.uses.get(use.id));
      const place = new PartPlaces().place(part, null);
      return {
        ok: true,
        elements: [{ kind: "graphic-text", place, text: read.text, anchor }],
        unread: lost.map((u) => ({ ...u, at: anchor })),
      };
    },
  });

  const structure = async (): Promise<DocumentStructure | DocumentRefusal> => {
    const main = await body();
    if (!main.ok) return main;
    const notes = [...whole, ...bodyUnread(main.story, main.unread)];
    const styles = await stylesOf(notes);
    if (!styles.ok) return styles;
    // Every part's story is held at once here, so what they hold together is counted, besides each part's own count.
    const kept = new Gathered();
    const over = (story: Story): OverLimit | null => {
      for (let n = 0; n < story.held.objects && kept.refusal === null; n++) kept.object();
      kept.text(story.held.chars);
      return kept.refusal;
    };
    const overBody = over(main.story);
    if (overBody !== null) return overBody;
    const told: Told[] = [{ part: file.mainPart, story: main.story, place: bodyPlace }];
    const envelope = new Envelope();
    envelope.changes(file.mainPart, main.story, bodySpot);
    const comments: (() => void)[] = [];
    for (const side of sides) {
      const read = await readSide(side, main.story, notes);
      if (read === null) continue;
      if (!read.ok) return read;
      const { story, at, anchors } = read;
      const overAll = over(story);
      if (overAll !== null) return overAll;
      told.push({ part: side.part, story, place: (spot) => at[pieceAt(spot)] ?? null });
      envelope.changes(side.part, story, (spot) => anchors[pieceAt(spot)] ?? null);
      if (side.kind === "comment") comments.push(() => envelope.comments(side.part, story, at, anchors));
    }
    for (const add of comments) add();
    const links = await linksOf(file, relationships, parts, told, kept);
    if (!links.ok) return links;
    const active = await activeParts(file, relationships, "word/");
    if (!active.ok) return active;
    const fields = told.flatMap(({ part, story }) =>
      story.actions.map((link): ActivePart => ({ kind: "external", link: { part, ...link } })),
    );
    // A picture may stand anywhere in the package, so it is looked for in the whole of it.
    const { images, why } = await containerImages(file.source, file.container, "", IMAGE_TYPES);
    if (why?.code === "media-part-unreadable" && why.cause === "source-unreadable") return refused("source-unreadable");
    const { story } = main;
    return {
      ok: true,
      facts: {
        container: "word-processing",
        pages: null,
        pageBoxes: null,
        paragraphs: paragraphsOf(story, main.unread),
        slides: null,
        shapes: null,
        tables: brokeOff(main.unread) ? null : story.tables.length,
        sheets: null,
        // An image is a part by its hash. With the images unread the list would lack them, and one cited would be
        // refused as absent.
        parts: images === null ? null : [...parts.all, ...new Set(images.map((i) => i.part))],
        pageImages: null,
      },
      tables: story.tables,
      named: [],
      images,
      imagesWhy: why,
      links: links.links,
      properties: properties.properties,
      envelope: envelope.items,
      active: [...active.active, ...fields],
      unread: notes,
    };
  };

  const opened: OfficeOpened = {
    ok: true,
    title: titleOf(properties.properties?.title ?? null),
    sections: [
      bodySection,
      ...sides.map(sideSection),
      asideSection,
      ...graphicParts(file, relationships).map(graphicSection),
    ],
    unread: whole,
    structure,
  };
  return opened;
};

/** Things not read for one reason, one by one up to as many as a piece holds units, and the rest by their count. */
function listed(code: Unread["code"], all: readonly Partial<Unread>[]): readonly Unread[] {
  const most = readBounds.reading.piece_units.standard;
  const each = all.slice(0, most).map((one) => unread(code, one));
  return all.length > most ? [...each, unread(code, { count: all.length - most })] : each;
}

/** The characters of symbol fonts in a part, which stand for no text. */
// canon:8ghvb1 — Undetermined is a first-class answer
const symbolsUnread = (part: string, { symbols }: Story): readonly Unread[] =>
  symbols === 0 ? [] : [unread("symbols-unread", { part, count: symbols })];

/** Whether a part's markup never closes. A body that breaks off is counted no further than it was read, which is no
 * count of the document. */
const brokeOff = (read: readonly Unread[]): boolean => read.some((u) => u.code === "markup-unterminated");

/** The body's paragraphs, or null where they are not established. */
// canon:2j973e — A container's extents have three states, and are never zero
const paragraphsOf = (story: Story, read: readonly Unread[]): number | null =>
  brokeOff(read) || story.paragraphs === 0 ? null : story.paragraphs;

/** The piece a place in a side part is in: a part that is one text has one. */
const pieceAt = ({ piece }: Spot): number => Math.max(0, piece);

/** A header or a footer as the one piece it is, its text boxes' words left out. */
function pieceOf(paragraphs: readonly Paragraph[]): Piece {
  const lines = new Lines();
  for (const { box, text, shows } of paragraphs) if (box < 0 && text !== "") lines.add(text, shows);
  return { id: null, type: null, author: null, date: null, initials: null, ...lines.words };
}

/** The name of a note or a comment in its part, which its mark names too; null for one with no id. */
const nameIn = (kind: SideKind, piece: Piece | undefined): string | null =>
  piece === undefined || piece.id === null ? null : `${kind} ${piece.id}`;

/** The place of each piece of a side part, and where in the body each hangs. */
function placesOf(
  side: SidePart,
  story: Story,
  body: Story,
  places: PartPlaces,
): { readonly at: readonly Extent[]; readonly anchors: readonly (Extent | null)[] } {
  if (SIDES[side.kind].unit === null) {
    const used = side.ids.map((id) => body.uses.get(id)).find((at) => at !== undefined);
    return { at: [places.place(side.part, null)], anchors: [bodySpot(used)] };
  }
  const names = story.pieces.map((p) => nameIn(side.kind, p));
  return {
    at: names.map((name) => places.place(side.part, name)),
    anchors: names.map((name) => (name === null ? null : bodySpot(body.marks.get(name)))),
  };
}

const nameOf = ({ para, run }: Spot): string => `¶${para + 1}${run === null ? "" : ` run ${run + 1}`}`;

/** What a part holds outside its running text: its deletions, then its text boxes, then what it says of its pictures,
 * each named by its paragraph; and the place of each of those boxes. */
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
function asides(
  part: string,
  story: Story,
  places: PartPlaces,
  styles: Styles,
  anchor: (at: Spot, from: Spot | null) => Extent | null,
): { readonly elements: readonly Element[]; readonly boxes: readonly Extent[] } {
  const element = (kind: UnitKind, at: Spot, text: string, from: Spot | null, name = nameOf(at)): Element => ({
    kind,
    place: places.place(part, name),
    text,
    anchor: anchor(at, from),
  });
  const deleted = story.changes.flatMap((c) =>
    c.change === "deletion" && c.text !== "" ? [element("tracked-deletion", c.at, c.text, c.at)] : [],
  );
  const boxed = story.boxes.map((b) => ({
    ...element("text-box", b.first, b.text, b.from),
    hidden: styles.hides(b.shows),
  }));
  const described = story.described.map(({ at, text }) =>
    element("picture-text", at, text, at, `${nameOf({ ...at, run: null })} (picture)`),
  );
  return { elements: [...deleted, ...boxed, ...described], boxes: boxed.map((b) => b.place) };
}

/** The envelope's items as they are found, each numbered among those of its kind that share its part and its anchor. */
// canon:vkfdk1 — What the envelope adds
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
class Envelope {
  readonly items: EnvelopeRead[] = [];
  private readonly counts = new Map<string, number>();

  changes(part: string, story: Story, anchor: (at: Spot) => Extent | null): void {
    for (const c of story.changes) {
      const at = anchor(c.at);
      const place = this.place("tracked-change", part, at, `tracked change ${nameOf(c.at)}`);
      const { change, author, date } = c;
      this.items.push({
        item: "tracked-change",
        change,
        place,
        at,
        author,
        date,
        initials: null,
        text: c.text || null,
      });
    }
  }

  comments(part: string, story: Story, units: readonly Extent[], anchors: readonly (Extent | null)[]): void {
    story.pieces.forEach(({ author, date, initials, text }, k) => {
      const at = anchors[k] ?? null;
      const place = this.place("comment", part, at, units[k]?.ref ?? part);
      this.items.push({ item: "comment", place, at, author, date, initials, text: text || null });
    });
  }

  private place(item: EnvelopeItem, part: string, at: Extent | null, ref: string): EnvelopeExtent {
    const anchor = at?.kind === "doc-para" ? at : null;
    const key = `${item}\u0000${part}\u0000${anchor?.para ?? ""}\u0000${anchor?.run ?? ""}`;
    const n = this.counts.get(key) ?? 0;
    this.counts.set(key, n + 1);
    return { kind: "envelope", ref, item, part, at: anchor, name: null, n };
  }
}
