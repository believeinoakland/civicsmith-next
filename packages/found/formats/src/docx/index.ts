// Word documents. The body is one section, and each part beside it another; what the body itself holds outside its
// running text, its deletions and its text boxes, is the last. A section is read from its part each time it is asked,
// the body a window of its text at a time;
// what the body's reading tells the others, the places of their marks, is kept once it is known.
//
// A part of more changes, links, boxes or notes than can be held is read by stretches (`../office/stretch.ts`). What one
// stretch must know of the rest of the document, where its notes are marked and what its links name, is then looked for
// by reading the parts again for those names alone.

import { containerImages } from "@civicsmith/found-formats-container";
import type { EnvelopeExtent, EnvelopeItem, Extent } from "@civicsmith/found-passages";
import type {
  ActivePart,
  DocumentLink,
  DocumentRefusal,
  DocumentStructure,
  EnvelopeRead,
  PartRefused,
  StructurePiece,
  TableRead,
  UnitKind,
  Unread,
} from "../../contract.ts";
import { type CursorState, isCount } from "../cursor.ts";
import { activeParts } from "../office/active.ts";
import { draws, graphicParts, readGraphic } from "../office/graphics.ts";
import { outsideLink } from "../office/links.ts";
import {
  bytesInFile,
  Gathered,
  linksFrom,
  linksUnread,
  readRelationships,
  linksOf as relatedOf,
  scanPart,
  scanSidePart,
  textOver,
} from "../office/parts.ts";
import { readProperties, titleOf } from "../office/properties.ts";
import { SHARE, stretchFrom } from "../office/stretch.ts";
import { BodyWindow } from "../office/window.ts";
import type { OfficeOpened, OfficeReader, Section, SectionRead } from "../reader.ts";
import { IMAGE_TYPES } from "../registry.ts";
import type { StructureStretch } from "../structure.ts";
import {
  addTo,
  type Element,
  hiddenKept,
  isVisible,
  numbersUnread,
  type ParagraphElement,
  Parted,
  PartPlaces,
  paraPlace,
  refused,
  stating,
  symbolsUnread,
  tablePlace,
  unread,
} from "../units.ts";
import { type Bookmarks, LinksOf, type Told } from "./links.ts";
import { type Numbering, readNumbering } from "./numbering.ts";
import { SIDES, type SideKind, type SidePart, toldElsewhere, WordParts } from "./parts.ts";
import {
  ALL,
  type Cover,
  type Mark,
  NONE,
  type Paragraph,
  type Piece,
  type Reach,
  type Spot,
  type Story,
  StoryReader,
  type Taker,
} from "./story.ts";
import { type ListIn, readStyles, type Styles } from "./styles.ts";
import { cellOf } from "./tables.ts";

/** The body's reading: what it holds beside its paragraphs, and what of it was not read. `many` says that it holds more
 * than is held at once: its story then tells only of the whole of it. */
type Read = {
  readonly ok: true;
  readonly story: Story;
  readonly unread: readonly Unread[];
  readonly many: boolean;
};

/** A side part as it is scanned, and the names taken in it. */
type SideScan = { readonly ok: true; readonly story: Story; readonly places: PartPlaces };

/** A list of a side part, and how many of its paragraphs show words. */
type Listed = { readonly of: ListIn; paragraphs: number };

/** A side part's reading, as far as it was asked for: what it holds, the place of what stands at a spot in it, and where
 * in the body that hangs. */
type SideRead = {
  readonly ok: true;
  readonly story: Story;
  readonly place: (at: Spot) => Extent | null;
  readonly anchor: (at: Spot) => Extent | null;
  readonly aside: Asides;
  /** How many of its paragraphs show words and have a number in a list, one that cannot be told of among them. */
  readonly numbered: number;
};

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

  // The lists as they stand before any is counted, for the paragraphs that are not.
  let listed: { readonly numbering: Numbering | null } | null = null;
  /** How many of the paragraphs counted by their list have a number. */
  const numbered = async (lists: Iterable<Listed>): Promise<number | DocumentRefusal> => {
    let count = 0;
    for (const { of, paragraphs } of lists) {
      if (listed === null) {
        const read = await readNumbering(file, parts.numbering(), []);
        if (!read.ok) return read;
        listed = { numbering: read.numbering };
      }
      if (listed.numbering?.numbers(of) !== false) count += paragraphs;
    }
    return count;
  };

  let known: Omit<Read, "ok"> | null = null;
  // Whether the body holds more than is held at once, once that is known.
  let many = false;
  // Which relationship of the body first draws each chart or diagram, kept with its story.
  let drawing: { readonly story: Story; readonly ids: ReadonlyMap<string, string> } | null = null;

  /** Scans the body, keeping what `reach` asks for. */
  const scanBody = async (
    reach: Reach,
    taker: Taker,
    gathered: Gathered,
    ids = idsOf(file.mainPart),
  ): Promise<{ readonly read: Omit<Read, "many"> | DocumentRefusal; readonly reached: number }> => {
    const { mainPart: part } = file;
    const reader = new StoryReader({ unit: null, ids, gathered, taker, place: null, reach });
    const scan = await scanPart(file, part, reader.reader, gathered);
    const { reached } = reader;
    if (!scan.ok) return { read: scan, reached };
    const story = reader.story();
    // A body that is not one is no empty document.
    // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
    return { read: story.root === "document" ? { ok: true, story, unread: scan.unread } : malformed(part), reached };
  };
  /** Reads the body; `begin` gives what takes its paragraphs and what they are counted in, afresh for each reading. A
   * section's limits are counted from its own beginning, so a document read in pieces is read as one read at once is. */
  const readBody = async (
    begin: () => { readonly taker: Taker; readonly gathered: Gathered },
  ): Promise<Read | DocumentRefusal> => {
    // What another reading of it kept is let go first, so that it is not held twice.
    known = drawing = null;
    for (;;) {
      const { taker, gathered } = begin();
      const { read } = await scanBody(many ? NONE : ALL, taker, gathered);
      if (read.ok) {
        known = { story: read.story, unread: read.unread, many };
        return { ok: true, ...known };
      }
      if (many || gathered.refusal === null) return read;
      many = true;
    }
  };
  const body = async () =>
    known === null
      ? readBody(() => ({ taker: () => {}, gathered: new Gathered() }))
      : ({ ok: true, ...known } as const);

  /** Where in the body the notes and comments of these names are marked. */
  const marksOf = async (
    main: Read,
    names: ReadonlySet<string>,
  ): Promise<ReadonlyMap<string, Mark> | DocumentRefusal> => {
    if (!main.many || names.size === 0) return main.story.marks;
    const { read } = await scanBody({ ...NONE, marks: names }, () => {}, new Gathered());
    return read.ok ? read.story.marks : read;
  };

  /** The parts one part's text shows that the package does not hold, each at the first place that shows it. */
  const absent = (part: string, story: Story, place: (at: Mark) => Extent | null): readonly Unread[] => {
    const all = new Map<string, Extent | null>();
    for (const r of relationships.of.get(part) ?? []) {
      const at = r.id === null ? undefined : story.uses.get(r.id);
      if (r.external || at === undefined || toldElsewhere(r)) continue;
      const { part: target, held } = parts.target(part, r);
      if (!held && !all.has(target)) all.set(target, place(at));
    }
    return stating(
      "part-unreadable",
      true,
      [...all].map(([target, at]) => ({ part: target, at, detail: "part-absent" })),
    );
  };

  /** Scans a part beside the body, keeping what `reach` asks for; null for one that could not be read, or is none, which
   * is stated among `into`. */
  const scanSide = async (
    { part, kind }: SidePart,
    asked: {
      readonly reach: Reach;
      readonly gathered: Gathered;
      readonly taker?: Taker;
      readonly ids?: ReadonlySet<string>;
      /** Told the name of each of its pieces, as it is met. */
      readonly names?: (name: string | null) => void;
      readonly changed?: (piece: number) => void;
    },
    into: Unread[],
  ): Promise<{ readonly read: SideScan | DocumentRefusal | null; readonly reached: number }> => {
    const { unit, root } = SIDES[kind];
    const places = new PartPlaces();
    const { names, ids = idsOf(part), ...rest } = asked;
    const place = (id: string | null): Extent => {
      names?.(nameIn(kind, { id }));
      return places.place(part, id === null ? null : `${kind} ${id}`);
    };
    const reader = new StoryReader({ unit, ids, taker: () => {}, place, ...rest });
    const read = await scanSidePart(file, part, reader.reader, into, asked.gathered);
    const { reached } = reader;
    if (typeof read !== "boolean") return { read, reached };
    if (!read) return { read: null, reached };
    const story = reader.story();
    if (story.root === root) return { read: { ok: true, story, places }, reached };
    into.push(unread("part-malformed", true, { part, apart: true }));
    return { read: null, reached };
  };

  /** Where in the body the comments of these names hang that are marked in a part beside it: where that part's own text
   * does. */
  const markedBeside = async (
    main: Read,
    names: ReadonlySet<string>,
  ): Promise<ReadonlyMap<string, Extent> | DocumentRefusal> => {
    const found = new Map<string, Extent>();
    for (const side of sides) {
      if (side.kind === "comment") continue;
      const { read } = await scanSide(side, { reach: { ...NONE, marks: names }, gathered: new Gathered() }, []);
      if (read === null) continue;
      if (!read.ok) return read;
      const { marks } = read.story;
      const own = new Set([...marks.values()].flatMap(({ in: head }) => nameIn(side.kind, head) ?? []));
      const anchors = await marksOf(main, own);
      if ("ok" in anchors) return anchors;
      const whole = SIDES[side.kind].unit === null ? { anchor: anchorOf(side, main.story) } : null;
      for (const [name, at] of marks) {
        const anchor = whole === null ? bodySpot(anchors.get(nameIn(side.kind, at.in) ?? "")) : whole.anchor;
        if (anchor !== null && !found.has(name)) found.set(name, anchor);
      }
    }
    return found;
  };

  /** Where in the body the pieces of these names hang, of one kind of part. */
  const anchorsNamed = async (
    main: Read,
    kind: SideKind,
    names: ReadonlySet<string>,
  ): Promise<{ readonly of: (name: string) => Extent | null } | DocumentRefusal> => {
    const marks = await marksOf(main, names);
    if ("ok" in marks) return marks;
    const missing = new Set(kind === "comment" ? [...names].filter((name) => !marks.has(name)) : []);
    const beside = missing.size === 0 ? new Map<string, Extent>() : await markedBeside(main, missing);
    if ("ok" in beside) return beside;
    return { of: (name) => bodySpot(marks.get(name)) ?? beside.get(name) ?? null };
  };

  /** How many changes and comments of a part divided into pieces stand before its `from`th piece at each of these
   * anchors, by the item and the anchor (`alikeIn`). The pieces are found by their names, which are looked for at the
   * anchors: a share of them at a time, where they are more than are held. */
  const alikeBefore = async (
    side: SidePart,
    main: Read,
    from: number,
    anchors: ReadonlySet<string>,
  ): Promise<Alike | DocumentRefusal> => {
    const { kind } = side;
    for (let shares = 1; ; shares *= 2) {
      const alike = new Map<string, number>();
      let over: DocumentRefusal | null = null;
      for (let share = 0; share < shares && over === null; share++) {
        const gathered = new Gathered();
        const asks = (name: string): boolean =>
          shares === 1 || !name.startsWith(`${kind} `) || shareOf(name) % shares === share;
        const names = await namedAt(side, main, anchors, asks, gathered);
        if (gathered.refusal !== null) over = gathered.refusal;
        else if ("ok" in names) return names;
        else {
          const no = await countAlike(side, from, names, alike);
          if (no !== null) return no;
        }
      }
      if (over === null) return alike;
      // What no share makes less hangs at the anchors beside what is asked for.
      if (shares > MOST_SHARES) return over;
    }
  };
  /** The pieces of a part that hang at these anchors, by their names, those of them `asks` answers to, each with its
   * anchor. A comment may be marked in a note, and then hangs where the note does. */
  const namedAt = async (
    side: SidePart,
    main: Read,
    anchors: ReadonlySet<string>,
    asks: (name: string) => boolean,
    gathered: Gathered,
  ): Promise<ReadonlyMap<string, string> | DocumentRefusal> => {
    const { kind } = side;
    const marks = { has: (name: string, at: Spot) => asks(name) && anchors.has(anchorKey(bodyPlace(at))) };
    const { read } = await scanBody({ ...NONE, marks }, () => {}, gathered);
    if (!read.ok) return read;
    const names = new Set(read.story.marks.keys());
    for (const other of kind === "comment" ? sides : []) {
      if (other.kind === "comment") continue;
      const whole = SIDES[other.kind].unit === null;
      if (whole && !anchors.has(anchorKey(anchorOf(other, main.story)))) continue;
      const { read } = await scanSide(other, { reach: { ...NONE, marks: { has: asks } }, gathered }, []);
      if (read === null) continue;
      if (!read.ok) return read;
      for (const [name, { in: head }] of read.story.marks)
        if (whole || names.has(nameIn(other.kind, head) ?? "")) names.add(name);
    }
    const own = new Set([...names].filter((name) => name.startsWith(`${kind} `)));
    // One marked at several places hangs at the first of them, which may be another than these.
    const anchored = await anchorsNamed(main, kind, own);
    if ("ok" in anchored) return anchored;
    const at = new Map<string, string>();
    for (const name of own) {
      const anchor = anchorKey(anchored.of(name));
      if (anchors.has(anchor)) at.set(name, anchor);
    }
    return at;
  };
  /** Adds to `alike` what a part's pieces before its `from`th are, or hold, of those of these names. */
  const countAlike = async (
    side: SidePart,
    from: number,
    names: ReadonlyMap<string, string>,
    alike: Map<string, number>,
  ): Promise<DocumentRefusal | null> => {
    // The anchors of the pieces met, by their number.
    const met = new Map<number, string>();
    const count = (item: EnvelopeItem, piece: number): void => {
      const anchor = met.get(piece);
      if (anchor === undefined) return;
      const key = alikeIn(item, anchor);
      alike.set(key, (alike.get(key) ?? 0) + 1);
    };
    let n = 0;
    const { read } = await scanSide(
      side,
      {
        reach: NONE,
        gathered: new Gathered(),
        names(name) {
          const anchor = n < from && name !== null ? names.get(name) : undefined;
          if (anchor !== undefined) met.set(n, anchor);
          if (side.kind === "comment") count("comment", n);
          n++;
        },
        changed: (piece) => count("tracked-change", Math.max(0, piece)),
      },
      [],
    );
    return read === null || read.ok ? null : read;
  };

  /** A side part's reading from a piece on, or, of one that is one text, from a paragraph on: as much as is held at once,
   * and where the rest begins. Null for one that could not be read; what of it was not is stated among `into`. */
  const readSide = async (
    side: SidePart,
    main: Read,
    from: number,
    into: Unread[],
    most?: number,
  ): Promise<{ readonly ok: true; readonly read: SideRead | null; readonly next: number | null } | DocumentRefusal> => {
    const { part, kind } = side;
    const styled = await stylesOf();
    if (!styled.ok) return styled;
    const { styles } = styled;
    let scanned: Unread[] = [];
    let lists = new Map<string, Listed>();
    const stretch = await stretchFrom<SideScan | null>(
      from,
      async (to, gathered) => {
        scanned = [];
        lists = new Map();
        const taker: Taker = (para, one) => {
          const { style, list, piece } = one.of;
          const at = SIDES[kind].unit === null ? para : Math.max(0, piece);
          const of = at >= from && at < to && isVisible(one.text) ? styles.listOf(style, list) : null;
          if (of === null) return;
          const key = JSON.stringify(of);
          const known = lists.get(key);
          if (known === undefined) lists.set(key, { of, paragraphs: 1 });
          else known.paragraphs++;
        };
        const { read, reached } = await scanSide(side, { reach: { ...ALL, from, to }, gathered, taker }, scanned);
        const total = read?.ok === true ? (SIDES[kind].unit === null ? read.story.paragraphs : reached + 1) : 0;
        return { read, reached, total };
      },
      most,
    );
    if (!stretch.ok) return stretch;
    // What is told of the whole part is told with its first stretch.
    if (from === 0) into.push(...scanned);
    const { read, next } = stretch;
    if (read === null) return { ok: true, read, next: null };
    const { story, places } = read;
    const { pieces } = story;

    const names = new Set(pieces.flatMap((p) => nameIn(kind, p) ?? []));
    const anchored = await anchorsNamed(main, kind, names);
    if ("ok" in anchored) return anchored;
    const anchors = pieces.map((p) => {
      const name = nameIn(kind, p);
      return name === null ? null : anchored.of(name);
    });
    // A part that is one text is one piece, wherever in it something stands.
    const whole = SIDES[kind].unit === null;
    const alone = whole ? { place: partPlace(part), anchor: anchorOf(side, main.story) } : null;
    const first = pieces[0]?.index ?? 0;
    const at = ({ piece }: Spot): number => Math.max(0, piece) - first;
    const place = (spot: Spot): Extent | null => (alone === null ? (pieces[at(spot)]?.place ?? null) : alone.place);
    const anchor = (spot: Spot): Extent | null => (alone === null ? (anchors[at(spot)] ?? null) : alone.anchor);

    const aside = asides(part, story, places, styles, anchor);
    const pictured = new Set(story.pictures.flatMap((p) => (p.box < 0 ? [Math.max(0, p.at.piece)] : [])));
    const inBoxes = new Set(story.pictures.map((p) => p.box));
    const pictures = [
      ...pieces.flatMap((p) => (pictured.has(p.index) ? [p.place] : [])),
      ...story.boxes.flatMap((b, k) => (inBoxes.has(b.index) ? [aside.boxes[k] ?? null] : [])),
    ];
    into.push(
      ...stating(
        "picture-unread",
        true,
        pictures.map((at) => ({ part, at })),
      ),
    );
    if (from === 0) {
      into.push(...symbolsUnread(part, story.symbols));
      into.push(...absent(part, story, (spot) => alone?.place ?? spot.in?.place ?? null));
    }
    const count = await numbered(lists.values());
    if (typeof count !== "number") return count;
    return { ok: true, read: { ok: true, story, place, anchor, aside, numbered: count }, next };
  };

  /** What of the body was not read: in its part, its pictures, and the parts it shows that are not held or not opened. */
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
      ...symbolsUnread(file.mainPart, story.symbols),
      ...stating(
        "picture-unread",
        true,
        story.pictured.first.map((at) => ({ part: file.mainPart, at: at.para < 0 ? null : bodyPlace(at) })),
        story.pictured.count,
      ),
      ...absent(file.mainPart, story, bodyPlace),
      ...stating(
        "part-not-opened",
        true,
        parts.carried().unopened.map((part) => ({ part, at: shown.get(part) ?? null })),
      ),
    ];
  };

  const bodySection: Section = {
    bytes: bytesInFile(file, file.mainPart),
    read: async (from) => {
      const ofStyles: Unread[] = [];
      const known = await stylesOf(ofStyles);
      if (!known.ok) return known;
      const { styles } = known;
      const ofLists: Unread[] = [];
      const lists = await readNumbering(file, parts.numbering(), ofLists);
      if (!lists.ok) return lists;
      const { numbering } = lists;
      let window = new BodyWindow<ParagraphElement>(from, new Gathered());
      let parted = new Parted();
      let unnumbered = 0;
      const taken: Taker = (para, one) => {
        const { text, cell } = one;
        const { box, style, outline, list, shows, endHidden, endDeleted } = one.of;
        // canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
        if (box >= 0) {
          // canon:8ghvb1 — Undetermined is a first-class answer
          if (isNumbered(one, styles, numbering)) unnumbered++;
          return;
        }
        const words = styles.hidden(shows);
        const hidden = words === "all";
        // Every paragraph of a list is counted, one that shows nothing too, but for one no reader is shown and one whose
        // end is deleted, which is one with the next as the text now stands.
        const of = hidden && endHidden ? null : styles.listOf(style, list);
        let number: string | null = "";
        if (of !== null && !endDeleted) number = numbering?.next(of) ?? null;
        else if (of !== null && numbering?.numbers(of) !== false) number = null;
        if (!isVisible(text)) return;
        if (number === null) unnumbered++;
        if (words === "part") parted.add(para);
        // canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
        // Written out in full where there is nothing more to say of it, which is most of them: made by adding to another,
        // an object takes more memory than its text.
        const heading = cell === null ? styles.heading(style, outline) : null;
        const more = { ...(hidden ? { hidden } : {}), ...(number ? { lead: number } : {}) };
        if (cell !== null) window.take({ kind: "table-cell", para, text, cell: cellOf(cell), ...more });
        else if (heading !== null) window.take({ kind: "heading", para, text, level: heading.level, ...more });
        else if (hidden || number) window.take({ kind: "body", para, text, ...more });
        else window.take({ kind: "body", para, text });
      };
      const read = await readBody(() => {
        // The lists have counted what an earlier reading gave them.
        numbering?.begin();
        const gathered = new Gathered();
        window = new BodyWindow<ParagraphElement>(from, gathered);
        parted = new Parted();
        unnumbered = 0;
        return { taker: taken, gathered };
      });
      if (!read.ok) return read;
      const paragraphs = paragraphsOf(read.story, read.unread);
      return {
        ok: true,
        elements: window.elements,
        window: { from, count: window.count },
        unread: [
          ...bodyUnread(read.story, read.unread),
          ...ofStyles,
          ...ofLists,
          // canon:8ghvb1 — Undetermined is a first-class answer
          ...numbersUnread(file.mainPart, unnumbered),
          ...parted.stated(file.mainPart),
        ],
        ...(paragraphs === null ? {} : { paragraphs }),
      };
    },
  };

  /** The stretch a cursor names, by its number from zero; null for one that names none. */
  const stretchOf = (stretch: CursorState): number | null =>
    stretch === null ? 0 : isCount(stretch) && stretch > 0 ? stretch : null;
  const goesOn = (next: number | null): Pick<SectionRead, "next"> => (next === null ? {} : { next });

  const sideSection = (side: SidePart): Section => ({
    bytes: bytesInFile(file, side.part),
    read: async (_, stretch) => {
      const from = stretchOf(stretch);
      if (from === null) return refused("cursor-differs");
      const main = await body();
      if (!main.ok) return main;
      const notes: Unread[] = [];
      const answer = await readSide(side, main, from, notes);
      if (!answer.ok) return answer;
      const { read, next } = answer;
      if (read === null) return { ok: true, elements: [], unread: notes };
      const { story, aside, anchor } = read;
      const styles = await stylesOf();
      if (!styles.ok) return styles;
      const parted: Extent[] = [];
      const elements = story.pieces.flatMap((piece): Element[] => {
        const { place, text, index, cells } = piece;
        if (place === null) return [];
        const words = styles.styles.hidden(piece.shows);
        if (words === "part") parted.push(place);
        const at = anchor({ piece: index, para: 0, run: null });
        const own = cells === undefined ? {} : { cells };
        return [{ kind: side.kind, place, text, ...own, anchor: at, hidden: words === "all" }];
      });
      addTo(parted, aside.parted);
      notes.push(...numbersUnread(side.part, read.numbered));
      notes.push(...hiddenKept(side.part, parted.length, (k) => parted[k] ?? null));
      return { ok: true, elements: [...elements, ...aside.elements], unread: notes, ...goesOn(next) };
    },
  });

  /** What the body holds beside its text from a paragraph on, and where the rest begins. */
  const storyFrom = async (
    main: Read,
    from: number,
    most = Number.POSITIVE_INFINITY,
  ): Promise<{ readonly ok: true; readonly story: Story; readonly next: number | null } | DocumentRefusal> => {
    if (!main.many && from === 0 && most === Number.POSITIVE_INFINITY)
      return { ok: true, story: main.story, next: null };
    const read = await stretchFrom<Story>(
      from,
      async (to, gathered) => {
        const { read, reached } = await scanBody({ ...NONE, from, to }, () => {}, gathered);
        return read.ok ? { read: read.story, reached, total: read.story.paragraphs } : { read, reached, total: 0 };
      },
      most,
    );
    return read.ok ? { ok: true, story: read.read, next: read.next } : read;
  };

  const asideSection: Section = {
    bytes: 0,
    read: async (_, stretch): Promise<SectionRead | DocumentRefusal> => {
      const from = stretchOf(stretch);
      if (from === null) return refused("cursor-differs");
      const main = await body();
      if (!main.ok) return main;
      const styles = await stylesOf();
      if (!styles.ok) return styles;
      const read = await storyFrom(main, from);
      if (!read.ok) return read;
      // What is named by one paragraph is all in one stretch, so no two stretches name a thing alike.
      const { elements, parted } = asides(file.mainPart, read.story, new PartPlaces(), styles.styles, (_, from) =>
        bodySpot(from),
      );
      const kept = hiddenKept(file.mainPart, parted.length, (k) => parted[k] ?? null);
      return { ok: true, elements, unread: kept, ...goesOn(read.next) };
    },
  };

  const graphics = graphicParts(file, relationships);
  const drawingOf = (story: Story) => {
    if (drawing?.story === story) return drawing;
    const ids = new Map<string, string>();
    for (const r of relationships.of.get(file.mainPart) ?? []) {
      if (!draws(r) || r.id === null || !story.uses.has(r.id)) continue;
      const { part } = parts.target(file.mainPart, r);
      if (!ids.has(part)) ids.set(part, r.id);
    }
    drawing = { story, ids };
    return drawing;
  };
  const readDrawing = async (part: string, story: Story): Promise<SectionRead | DocumentRefusal> => {
    const lost: Unread[] = [];
    const read = await readGraphic(file, part, lost);
    if (!read.ok) return read;
    const styles = await stylesOf();
    if (!styles.ok) return styles;
    const { ids } = drawingOf(story);
    const id = ids.get(part) ?? "";
    const anchor = bodySpot(story.uses.get(id));
    const cover = story.graphics.get(id);
    const hidden = cover !== undefined && isCovered(cover, styles.styles);
    return {
      ok: true,
      elements: [{ kind: "graphic-text", place: new PartPlaces().place(part, null), text: read.text, anchor, hidden }],
      unread: lost.map((u) => ({ ...u, at: anchor })),
    };
  };
  const graphicSection = (part: string): Section => ({
    bytes: bytesInFile(file, part),
    read: async (): Promise<SectionRead | DocumentRefusal> => {
      const main = await body();
      return main.ok ? readDrawing(part, main.story) : main;
    },
  });

  const linksOf = (of = relationships.of) => new LinksOf(file, { ...relationships, of }, parts);
  const linkedParts: readonly (SidePart | null)[] = [null, ...sides];

  /** What a part beside its text holds, as the document's structure lists it: `null` for the body. */
  type Holds = {
    readonly tables: readonly TableRead[];
    readonly envelope: Envelope;
    readonly told: Told;
    readonly active: readonly ActivePart[];
    readonly comments: () => void;
  };
  const holds = (side: SidePart | null, story: Story, read: SideRead | null, envelope: Envelope): Holds => {
    const part = side?.part ?? file.mainPart;
    envelope.changes(part, story, read?.anchor ?? bodySpot);
    return {
      tables: side === null ? story.tables : [],
      envelope,
      told: { part, story, place: read?.place ?? bodyPlace },
      active: story.actions.map((link): ActivePart => ({ kind: "external", link: { part, ...link } })),
      comments: () => {
        if (side?.kind === "comment" && read !== null) envelope.comments(part, story, read.anchor);
      },
    };
  };

  /** What only the whole of the document tells, and the lists as they are given with it. */
  const ends = async (
    main: Read,
    lists: Pick<StructurePiece["lists"], "tables" | "envelope" | "active" | "links">,
    links: LinksOf,
    told: readonly Told[],
    notes: Unread[],
  ): Promise<DocumentStructure | DocumentRefusal> => {
    const { story } = main;
    for (const part of graphics) {
      const read = await readDrawing(part, story);
      if (!read.ok) return read;
      notes.push(...read.unread);
    }
    const rest = await links.rest(told);
    if (!rest.ok) return rest;
    const active = await activeParts(file, relationships, "word/");
    if (!active.ok) return active;
    // A picture may stand anywhere in the package, so it is looked for in the whole of it.
    const { images, why } = await containerImages(file.source, file.container, "", IMAGE_TYPES);
    if (why?.code === "media-part-unreadable" && why.cause === "source-unreadable") return refused("source-unreadable");
    return {
      ok: true,
      facts: {
        container: "word-processing",
        pages: null,
        pageBoxes: null,
        paragraphs: paragraphsOf(story, main.unread),
        slides: null,
        shapes: null,
        tables: brokeOff(main.unread) ? null : story.tableCount,
        sheets: null,
        // An image is a part by its hash. With the images unread the list would lack them, and one cited would be
        // refused as absent.
        parts: images === null ? null : [...parts.all, ...new Set(images.map((i) => i.part))],
        pageImages: null,
      },
      tables: lists.tables,
      named: [],
      images,
      imagesWhy: why,
      links: [...lists.links, ...rest.links],
      properties: properties.properties,
      envelope: lists.envelope,
      active: [...active.active, ...lists.active],
      unread: notes,
    };
  };

  /** The whole of it at once; null where that is more than is held. */
  const atOnce = async (main: Read): Promise<DocumentStructure | DocumentRefusal | null> => {
    const notes = [...whole, ...bodyUnread(main.story, main.unread)];
    const styles = await stylesOf(notes);
    if (!styles.ok) return styles;
    // Every part's story is held at once here, so what they hold together is counted, besides each part's own count.
    const kept = new Gathered(1, SHARE);
    const over = ({ held }: Story): boolean => {
      for (let n = 0; n < held.objects && kept.refusal === null; n++) kept.object();
      kept.text(held.chars);
      return kept.refusal !== null;
    };
    const envelope = new Envelope();
    const all: Holds[] = [];
    for (const side of linkedParts) {
      if (side === null) {
        if (over(main.story)) return null;
        all.push(holds(null, main.story, null, envelope));
        continue;
      }
      const answer = await readSide(side, main, 0, notes);
      if (!answer.ok) return answer;
      const { read, next } = answer;
      if (next !== null) return null;
      if (read === null) continue;
      if (over(read.story)) return null;
      all.push(holds(side, read.story, read, envelope));
    }
    for (const { comments } of all) comments();
    const told = all.map((h) => h.told);
    const bookmarks = new Map<string, Extent | null>();
    for (const { story, place } of told)
      for (const [name, at] of story.bookmarks) if (!bookmarks.has(name)) bookmarks.set(name, place(at));
    const links = linksOf();
    const made: DocumentLink[] = [];
    for (const one of told) {
      const of = await links.of(one, bookmarks, kept);
      if (of === null) return null;
      addTo(made, of);
      addTo(made, links.used(one));
    }
    const [tables, active] = [all.flatMap((h) => h.tables), all.flatMap((h) => h.active)];
    return ends(main, { tables, envelope: envelope.items, active, links: made }, links, told, notes);
  };

  /** Where in the document the bookmarks of these names stand: the first of each, by the parts in their order. */
  const bookmarksOf = async (names: ReadonlySet<string>): Promise<Bookmarks | DocumentRefusal> => {
    const found = new Map<string, Extent | null>();
    const reach: Reach = { ...NONE, bookmarks: names };
    for (const side of linkedParts) {
      if (found.size >= names.size) break;
      const { read } =
        side === null
          ? await scanBody(reach, () => {}, new Gathered())
          : await scanSide(side, { reach, gathered: new Gathered() }, []);
      if (read === null) continue;
      if (!read.ok) return read;
      for (const [name, at] of read.story.bookmarks)
        if (!found.has(name)) found.set(name, side === null ? bodyPlace(at) : (at.in?.place ?? null));
    }
    return found;
  };

  /** The anchor that what a part holds may have in any of its stretches: that of one that is one text, or none. */
  const fixedAnchor = (side: SidePart | null, main: Read): string =>
    side !== null && SIDES[side.kind].unit === null ? anchorKey(anchorOf(side, main.story)) : "";

  /** What a stretch of a part's structure begins with: the envelope's items alike that its stretches before gave. In
   * the body, what is alike is all in one stretch. A part of pieces is asked for those at the anchors of this one; how
   * many hang nowhere, or in a part that is one text at the part's own anchor, is what the cursor tells. */
  const envelopeFrom = async (
    side: SidePart | null,
    main: Read,
    from: number,
    given: Given,
    read: SideRead | null,
  ): Promise<Envelope | DocumentRefusal> => {
    if (side === null || read === null || from === 0) return new Envelope();
    const { story, anchor } = read;
    const fixed = fixedAnchor(side, main);
    const alike = new Map([
      [alikeIn("tracked-change", fixed), given.changes],
      [alikeIn("comment", fixed), given.comments],
    ]);
    const anchors = new Set<string>();
    if (SIDES[side.kind].unit !== null) {
      for (const { at } of story.changes) anchors.add(anchorKey(anchor(at)));
      if (side.kind === "comment")
        for (const { index } of story.pieces) anchors.add(anchorKey(anchor({ piece: index, para: 0, run: null })));
      anchors.delete("");
    }
    if (anchors.size > 0) {
      const before = await alikeBefore(side, main, from, anchors);
      if ("ok" in before) return before;
      for (const [key, n] of before) alike.set(key, n);
    }
    return new Envelope(side.part, alike);
  };

  /** The links of the `k`th part of very many that no link in its text uses, from the `from`th on. */
  const unusedAt = async (k: number, from: number): Promise<StructureStretch | DocumentRefusal> => {
    const at = linkedParts.length + k;
    const [part, statedIn] = [...relationships.many][k] ?? [];
    if (part === undefined || statedIn === undefined) return refused("cursor-differs");
    const stretch = await linksFrom(file, statedIn, from);
    if (!stretch.ok) return stretch;
    const { read: stated, next } = stretch;
    const ids = new Set(stated.flatMap((r) => r.id ?? []));
    const side = linkedParts.find((one) => (one?.part ?? file.mainPart) === part);
    const { read } =
      side === undefined
        ? { read: null }
        : side === null
          ? await scanBody(NONE, () => {}, new Gathered(), ids)
          : await scanSide(side, { reach: NONE, gathered: new Gathered(), ids }, []);
    if (read !== null && !read.ok) return read;
    const place = (at: Mark | undefined): Extent | null =>
      at === undefined ? null : side === null ? bodyPlace(at) : (at.in?.place ?? null);
    const links = stated.flatMap(({ id, target, external }) =>
      external && !(id !== null && read?.story.linked.has(id))
        ? [outsideLink(target, place(read?.story.uses.get(id ?? "")))]
        : [],
    );
    return { ok: true, lists: { links }, next: next === null ? [at + 1, 0, 0, 0] : [at, next, 0, 0] };
  };

  /** The stretch a part holds from one of its paragraphs, or its pieces, on; after the last part, the links of those of
   * very many that no text uses; and then the end. */
  const stretchAt = async (
    main: Read,
    at: number,
    from: number,
    given: Given,
    most?: number,
  ): Promise<StructureStretch | DocumentStructure | DocumentRefusal> => {
    const notes: Unread[] = [];
    const side = linkedParts[at];
    if (side === undefined && at < linkedParts.length + relationships.many.size)
      return unusedAt(at - linkedParts.length, from);
    if (side === undefined) {
      const links = linksOf();
      const told: Told[] = [];
      const made: DocumentLink[] = [];
      for (const one of linkedParts) {
        const read = one === null ? main : (await scanSide(one, { reach: NONE, gathered: new Gathered() }, [])).read;
        if (read === null) continue;
        if (!read.ok) return read;
        const place = (at: Spot | Mark): Extent | null =>
          one === null ? bodyPlace(at) : "in" in at ? (at.in?.place ?? null) : null;
        const part = { part: one?.part ?? file.mainPart, story: read.story, place };
        links.names(part);
        told.push(part);
        addTo(made, links.used(part));
      }
      notes.push(...whole, ...bodyUnread(main.story, main.unread));
      const styles = await stylesOf(notes);
      if (!styles.ok) return styles;
      return ends(main, { tables: [], envelope: [], active: [], links: made }, links, told, notes);
    }
    let read: SideRead | null = null;
    let answer: { readonly story: Story; readonly next: number | null };
    if (side === null) {
      const own = await storyFrom(main, from, most);
      if (!own.ok) return own;
      answer = own;
    } else {
      const own = await readSide(side, main, from, notes, most);
      if (!own.ok) return own;
      if (own.read === null) return { ok: true, lists: { unread: notes }, next: [at + 1, 0, 0, 0] };
      read = own.read;
      answer = { story: read.story, next: own.next };
    }
    const { story, next } = answer;
    const envelope = await envelopeFrom(side, main, from, given, read);
    if ("ok" in envelope) return envelope;
    const { tables, told, active, comments } = holds(side, story, read, envelope);
    comments();
    const kept = new Gathered();
    const statedIn = relationships.many.get(told.part);
    const used = new Set(statedIn === undefined ? [] : story.links.flatMap((l) => l.rid ?? []));
    const stated = await relatedOf(file, statedIn ?? "", kept, used);
    if (!stated.ok && kept.refusal === null) return stated;
    const own = relationships.of.get(told.part) ?? [];
    const links = linksOf(stated.ok ? new Map([[told.part, [...own, ...stated.links]]]) : relationships.of);
    const bookmarks = await bookmarksOf(stated.ok ? links.bookmarked(told) : new Set());
    if ("ok" in bookmarks) return bookmarks;
    const made = stated.ok ? await links.of(told, bookmarks, kept) : null;
    if (made === null) {
      // The links' addresses are longer than the links: half the stretch is asked for.
      const half = from + Math.floor(((next ?? story.paragraphs) - from) / 2);
      return half > from ? stretchAt(main, at, from, given, half) : (kept.refusal ?? refused("reader-failed"));
    }
    return {
      ok: true,
      lists: { tables, links: made, envelope: envelope.items, active, unread: notes },
      next: next === null ? [at + 1, 0, 0, 0] : [at, next, ...envelope.givenAt(told.part, fixedAnchor(side, main))],
    };
  };

  const structure = async (stretch: CursorState): Promise<StructureStretch | DocumentStructure | DocumentRefusal> => {
    const main = await body();
    if (!main.ok) return main;
    if (stretch === null) {
      const all = main.many || relationships.many.size > 0 ? null : await atOnce(main);
      return all ?? stretchAt(main, 0, 0, { changes: 0, comments: 0 });
    }
    if (!Array.isArray(stretch)) return refused("cursor-differs");
    const [at, from, changes, comments] = stretch as readonly CursorState[];
    if (!isCount(at) || at > linkedParts.length + relationships.many.size || !isCount(from))
      return refused("cursor-differs");
    if (!isCount(changes) || !isCount(comments)) return refused("cursor-differs");
    return stretchAt(main, at, from, { changes, comments });
  };

  const opened: OfficeOpened = {
    ok: true,
    title: titleOf(properties.properties?.title ?? null),
    sections: [bodySection, ...sides.map(sideSection), asideSection, ...graphics.map(graphicSection)],
    unread: whole,
    structure,
  };
  return opened;
};

/** Whether a paragraph that is not counted shows words and has a number in a list, or one that cannot be told of. */
function isNumbered({ text, of: told }: Paragraph, styles: Styles, numbering: Numbering | null): boolean {
  const of = isVisible(text) ? styles.listOf(told.style, told.list) : null;
  return of !== null && numbering?.numbers(of) !== false;
}

/** Whether what stands under a cover is hidden: by itself, by its run, or with the text box it is in. Text boxes stand in
 * one another as deep as a file makes them, so what is found is kept with each cover gone past. */
// canon:vkfdk1 — What the envelope adds
function isCovered(cover: Cover, styles: Styles): boolean {
  const passed: Cover[] = [];
  let hides: boolean | null = null;
  for (let c: Cover | null = cover; c !== null && hides === null; c = c.within) {
    hides = c.hides;
    if (hides !== null) break;
    passed.push(c);
    if (c.gone || styles.hidden(c.run) === "all") hides = true;
  }
  for (const one of passed) one.hides = hides ?? false;
  return hides ?? false;
}

/** Whether a part's markup never closes. A body that breaks off is counted no further than it was read, which is no
 * count of the document. */
const brokeOff = (read: readonly Unread[]): boolean => read.some((u) => u.code === "markup-unterminated");

/** The body's paragraphs, or null where they are not established. */
// canon:2j973e — A container's extents have three states, and are never zero
const paragraphsOf = (story: Story, read: readonly Unread[]): number | null =>
  brokeOff(read) || story.paragraphs === 0 ? null : story.paragraphs;

/** The name of a note or a comment in its part, which its mark names too; null for one with no id. */
const nameIn = (kind: SideKind, piece: Pick<Piece, "id"> | null | undefined): string | null =>
  (piece?.id ?? null) === null ? null : `${kind} ${piece?.id}`;

/** The place of a part that is one text. */
const partPlace = (part: string): Extent => new PartPlaces().place(part, null);

/** Where in the body a side part that is one text hangs. */
const anchorOf = (side: SidePart, body: Story): Extent | null =>
  bodySpot(side.ids.map((id) => body.uses.get(id)).find((at) => at !== undefined));

/** What tells the anchor of an item of the envelope from another's: its paragraph and its run; empty for none. */
const anchorKey = (at: Extent | null): string => (at?.kind === "doc-para" ? `${at.para} ${at.run ?? ""}` : "");

/** How many items of the envelope of one part are alike, by their kind and their anchor. */
type Alike = ReadonlyMap<string, number>;
const alikeIn = (item: EnvelopeItem, anchor: string): string => `${item}\u0000${anchor}`;

/** Which of a number of shares a name is of. */
const shareOf = (name: string): number => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (31 * hash + name.charCodeAt(i)) >>> 0;
  return hash;
};
const MOST_SHARES = 1024;

const nameOf = ({ para, run }: Spot): string => `¶${para + 1}${run === null ? "" : ` run ${run + 1}`}`;

/** What a part holds outside its running text; the place of each of its text boxes; and the places of those that hide
 * some of their words. */
type Asides = {
  readonly elements: readonly Element[];
  readonly boxes: readonly Extent[];
  readonly parted: readonly Extent[];
};

/** A part's deletions, then its text boxes, then what it says of its pictures, each named by its paragraph, and of its
 * tables. */
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
function asides(
  part: string,
  story: Story,
  places: PartPlaces,
  styles: Styles,
  anchor: (at: Spot, from: Spot | null) => Extent | null,
): Asides {
  const element = (kind: UnitKind, at: Spot, text: string, from: Spot | null, name = nameOf(at)): Element => ({
    kind,
    place: places.place(part, name),
    text,
    anchor: anchor(at, from),
  });
  const deleted = story.changes.flatMap((c) =>
    c.change === "deletion" && c.text !== "" ? [element("tracked-deletion", c.at, c.text, c.at)] : [],
  );
  const parted: Extent[] = [];
  const boxed = story.boxes.map((b) => {
    const one = element("text-box", b.first, b.text, b.from);
    const words = styles.hidden(b.shows);
    const hidden = words === "all" || isCovered(b.cover, styles);
    if (words === "part" && !hidden) parted.push(one.place);
    return { ...one, ...(b.cells === undefined ? {} : { cells: b.cells }), hidden };
  });
  const described = story.described.map(({ at, text, cover }) => ({
    ...element("picture-text", at, text, at, `${nameOf({ ...at, run: null })} (picture)`),
    hidden: isCovered(cover, styles),
  }));
  const tables = story.tablesSaid.map(({ table, at, lines }): Element => {
    const place = tablePlace(table);
    const one = element("picture-text", at, lines.join("\n"), null, `${place.ref} (description)`);
    return { ...one, anchor: story.root === "document" ? place : anchor(at, null) };
  });
  return { elements: [...deleted, ...boxed, ...described, ...tables], boxes: boxed.map((b) => b.place), parted };
}

/** How many of the changes and the comments of a part its stretches so far gave that share one anchor whatever stretch
 * they are in: none, or that of a part that is one text. */
type Given = { readonly changes: number; readonly comments: number };

/** The envelope's items as they are found, each numbered among those of its kind that share its part and its anchor; in a
 * later stretch of a part, on from how many `alike` its stretches before gave. */
// canon:vkfdk1 — What the envelope adds
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
class Envelope {
  readonly items: EnvelopeRead[] = [];
  private readonly counts = new Map<string, number>();
  constructor(part = "", alike: Alike = new Map()) {
    for (const [key, n] of alike) this.counts.set(`${part}\u0000${key}`, n);
  }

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

  comments(part: string, { pieces }: Story, anchor: (at: Spot) => Extent | null): void {
    for (const { index, place: unit, author, date, initials, text } of pieces) {
      const at = anchor({ piece: index, para: 0, run: null });
      const place = this.place("comment", part, at, unit?.ref ?? part);
      this.items.push({ item: "comment", place, at, author, date, initials, text: text || null });
    }
  }

  /** How many changes and comments of a part were given at this anchor, those before among them. */
  givenAt(part: string, anchor: string): readonly [number, number] {
    const at = (item: EnvelopeItem): number => this.counts.get(`${part}\u0000${alikeIn(item, anchor)}`) ?? 0;
    return [at("tracked-change"), at("comment")];
  }

  private place(item: EnvelopeItem, part: string, at: Extent | null, ref: string): EnvelopeExtent {
    const anchor = at?.kind === "doc-para" ? at : null;
    const key = `${part}\u0000${alikeIn(item, anchorKey(anchor))}`;
    const n = this.counts.get(key) ?? 0;
    this.counts.set(key, n + 1);
    return { kind: "envelope", ref, item, part, at: anchor, name: null, n };
  }
}
