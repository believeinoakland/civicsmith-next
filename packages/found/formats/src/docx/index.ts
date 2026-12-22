// Word documents. The body is one section, and each part beside it another; what the body itself holds outside its
// running text, its deletions and its text boxes, is the last. A section is read from its part each time it is asked;
// what the body's reading tells the others, the places of their marks, is kept once it is known.

import { containerImages } from "@civicsmith/found-formats-container";
import type { EnvelopeExtent, EnvelopeItem, Extent } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  DocumentRefusal,
  DocumentStructure,
  EnvelopeRead,
  PartRefused,
  UnitKind,
  Unread,
} from "../../contract.ts";
import { activeParts } from "../office/active.ts";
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
import { type Element, isVisible, PartPlaces, paraPlace, refused, unread } from "../units.ts";
import { linksOf, type Told } from "./links.ts";
import { SIDES, type SidePart, WordParts } from "./parts.ts";
import { type Paragraph, type Piece, type Spot, type Story, StoryReader } from "./story.ts";
import { readStyles } from "./styles.ts";
import { cellPlace } from "./tables.ts";

/** A body's or a side part's reading: its paragraphs, what it holds beside them, and what of it was not read. */
type Read = {
  readonly ok: true;
  readonly paragraphs: readonly Paragraph[];
  readonly story: Story;
  readonly unread: readonly Unread[];
};

/** A side part's reading: what it holds, the place of each of its pieces, and where in the body each hangs. */
type SideRead = {
  readonly ok: true;
  readonly story: Story;
  readonly at: readonly Extent[];
  readonly anchors: readonly (Extent | null)[];
  readonly places: PartPlaces;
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
    return { ok: true, paragraphs: reader.paragraphs, story, unread: scan.unread };
  };
  const body = async () => (known === null ? readBody() : ({ ok: true, ...known } as const));

  /** A side part's reading, `null` for one that could not be read; what of it was not is stated among `into`. */
  const readSide = async (side: SidePart, main: Story, into: Unread[]): Promise<SideRead | DocumentRefusal | null> => {
    const { part, kind } = side;
    const { unit, root } = SIDES[kind];
    const gathered = new Gathered();
    const reader = new StoryReader(unit, idsOf(part), gathered);
    const read = await scanSidePart(file, part, reader.reader, into, gathered);
    if (typeof read !== "boolean") return read;
    if (!read) return null;
    let story = reader.story();
    if (story.root !== root) {
      into.push(unread("part-malformed", { part }));
      return null;
    }
    if (unit === null) story = { ...story, pieces: [pieceOf(reader.paragraphs)] };
    const places = new PartPlaces();
    const placed = placesOf(side, story, main, places);
    const pictured = new Set(story.pictures.map((p) => pieceAt(p)));
    story.pieces.forEach((piece, k) => {
      if (pictured.has(k) && !isVisible(piece.text))
        into.push(unread("picture-unread", { part, at: placed.at[k] ?? null }));
    });
    return { ok: true, story, ...placed, places };
  };

  /** What of the body was not read: in its part, its pictures with no words beside them, and the parts it shows that
   * are not opened. */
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
      ...listed(
        "picture-unread",
        story.pictures.map((p) => ({ part: file.mainPart, at: bodyPlace(p) })),
      ),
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
      const styles = await readStyles(file, parts.styles(), notes);
      if (!styles.ok) return styles;
      const elements: Element[] = [];
      read.paragraphs.forEach(({ box, cell, text, style, outline }, para) => {
        // canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
        if (box >= 0) return;
        // canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
        const place = paraPlace(para);
        if (cell !== null) {
          elements.push({ kind: "table-cell", place, text, cell: cellPlace(cell) });
          return;
        }
        const heading = styles.styles.heading(style, outline);
        elements.push(
          heading === null ? { kind: "body", place, text } : { kind: "heading", place, text, level: heading.level },
        );
      });
      return { ok: true, elements, unread: notes, paragraphs: read.story.paragraphs };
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
      const { story, at, anchors, places } = read;
      const elements = story.pieces.flatMap((piece, k): Element[] => {
        const place = at[k];
        return place === undefined || SEPARATOR.test(piece.type ?? "")
          ? []
          : [{ kind: side.kind, place, text: piece.text, anchor: anchors[k] ?? null }];
      });
      const aside = asides(side.part, story, places, (spot) => anchors[pieceAt(spot)] ?? null);
      return { ok: true, elements: [...elements, ...aside], unread: notes };
    },
  });

  const asideSection: Section = {
    bytes: 0,
    read: async (): Promise<SectionRead | DocumentRefusal> => {
      const main = await body();
      if (!main.ok) return main;
      return {
        ok: true,
        elements: asides(file.mainPart, main.story, new PartPlaces(), (_, from) => bodySpot(from)),
        unread: [],
      };
    },
  };

  const structure = async (): Promise<DocumentStructure | DocumentRefusal> => {
    const main = await body();
    if (!main.ok) return main;
    const notes = [...whole, ...bodyUnread(main.story, main.unread)];
    const told: Told[] = [{ part: file.mainPart, story: main.story, place: bodyPlace }];
    const envelope = new Envelope();
    envelope.changes(file.mainPart, main.story, bodySpot);
    const comments: (() => void)[] = [];
    for (const side of sides) {
      const read = await readSide(side, main.story, notes);
      if (read === null) continue;
      if (!read.ok) return read;
      const { story, at, anchors } = read;
      told.push({ part: side.part, story, place: (spot) => at[pieceAt(spot)] ?? null });
      envelope.changes(side.part, story, (spot) => anchors[pieceAt(spot)] ?? null);
      if (side.kind === "comment") comments.push(() => envelope.comments(side.part, story, at, anchors));
    }
    for (const add of comments) add();
    const links = await linksOf(file, relationships, parts, told);
    if (!links.ok) return links;
    const active = await activeParts(file, relationships, "word/");
    if (!active.ok) return active;
    const { images, why } = await containerImages(file.source, file.container, `${parts.folder}media/`, IMAGE_TYPES);
    if (why?.code === "media-part-unreadable" && why.cause === "source-unreadable") return refused("source-unreadable");
    const { story } = main;
    // A body that breaks off is counted no further than it was read, which is no count of the document.
    const cut = main.unread.some((u) => u.code === "markup-unterminated");
    return {
      ok: true,
      facts: {
        container: "word-processing",
        pages: null,
        pageBoxes: null,
        // canon:2j973e — A container's extents have three states, and are never zero
        paragraphs: cut || story.paragraphs === 0 ? null : story.paragraphs,
        slides: null,
        shapes: null,
        tables: cut ? null : story.tables.length,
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
      active: active.active,
      unread: notes,
    };
  };

  const opened: OfficeOpened = {
    ok: true,
    title: titleOf(properties.properties?.title ?? null),
    sections: [bodySection, ...sides.map(sideSection), asideSection],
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

/** The piece a place in a side part is in: a part that is one text has one. */
const pieceAt = ({ piece }: Spot): number => Math.max(0, piece);

/** A header or a footer as the one piece it is, its text boxes' words left out. */
const pieceOf = (paragraphs: readonly Paragraph[]): Piece => ({
  id: null,
  type: null,
  author: null,
  date: null,
  initials: null,
  text: paragraphs.flatMap((p) => (p.box < 0 && p.text !== "" ? [p.text] : [])).join("\n"),
});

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
  const names = story.pieces.map((p) => (p.id === null ? null : `${side.kind} ${p.id}`));
  return {
    at: names.map((name) => places.place(side.part, name)),
    anchors: names.map((name) => (name === null ? null : bodySpot(body.marks.get(name)))),
  };
}

const nameOf = ({ para, run }: Spot): string => `¶${para + 1}${run === null ? "" : ` run ${run + 1}`}`;

/** What a part holds outside its running text: its deletions, then its text boxes, each named by its paragraph. */
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
function asides(
  part: string,
  story: Story,
  places: PartPlaces,
  anchor: (at: Spot, from: Spot | null) => Extent | null,
): readonly Element[] {
  const element = (kind: UnitKind, at: Spot, text: string, from: Spot | null): Element => ({
    kind,
    place: places.place(part, nameOf(at)),
    text,
    anchor: anchor(at, from),
  });
  return [
    ...story.changes.flatMap((c) =>
      c.change === "deletion" && c.text !== "" ? [element("tracked-deletion", c.at, c.text, c.at)] : [],
    ),
    ...story.boxes.map((b) => element("text-box", b.first, b.text, b.from)),
  ];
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
