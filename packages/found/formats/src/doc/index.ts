// Word's files from before 2007: a compound file whose text stands in one stream, its stories one after another, with
// tables beside it that say where each begins and what hangs on it. The body is one section, and each kind of text
// beside it another; what the body itself holds outside its running text is the last. A section is read from its text
// each time it is asked, the body a window of it at a time; what the body's reading tells the others, where its paragraphs end, is kept once it is known.

import { normalizePartName, readVbaStreams } from "@civicsmith/found-formats-container";
import type { EnvelopeExtent, EnvelopeItem, Extent } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  ActivePart,
  DocumentLink,
  DocumentStructure,
  EnvelopeRead,
  MacroUnread,
  StructurePiece,
  Unread,
} from "../../contract.ts";
import { type CursorState, isCount } from "../cursor.ts";
import type { Numbering } from "../docx/numbering.ts";
import { outsideLink } from "../office/links.ts";
import { Gathered } from "../office/parts.ts";
import { titleOf } from "../office/properties.ts";
import { SHARE, stretchFrom } from "../office/stretch.ts";
import { BodyWindow } from "../office/window.ts";
import { type Art, artIn, bareMetafile, type Picture, pictureAt, picturesOf, type Stored } from "../ole/art.ts";
import { embeddedLink, kindOf } from "../ole/embedded.ts";
import { type OleEntry, pathOf } from "../ole/index.ts";
import { readSummary } from "../ole/properties.ts";
import type { CompoundFile, CompoundReader, OfficeOpened, SectionRead } from "../reader.ts";
import type { StructureStretch } from "../structure.ts";
import {
  addTo,
  type Element,
  type HiddenWords,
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
  unread,
} from "../units.ts";
import { FIB_BYTES, type Fib, fibOf, type Range } from "./fib.ts";
import { textsOf, timeOf } from "./lists.ts";
import { DATA_STREAM, MACROS, MAIN_STREAM, OBJECT_POOL } from "./names.ts";
import { numberingOf } from "./numbering.ts";
import { familyOf, fibOfOlder } from "./older/index.ts";
import { type Side, type Sides, sidesOf } from "./sides.ts";
import { answered, locked, malformed, stop } from "./stop.ts";
import {
  ALL,
  type Change,
  NONE,
  type Paragraph,
  paragraphAt,
  type Reach,
  type Story,
  StoryReader,
  type Taker,
} from "./story.ts";
import { placesOf, Streams } from "./streams.ts";
import { DocStyles } from "./styles.ts";
import { cellOf } from "./tables.ts";
import { DocText } from "./text.ts";

/** Opens a Word file from before 2007. */
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
export const openDoc: CompoundReader = (file) => answered(() => open(file));

async function open(file: CompoundFile): Promise<OfficeOpened> {
  const { ole } = file;
  const main = ole.find(MAIN_STREAM);
  if (main === null) return stop(malformed(MAIN_STREAM));
  const streams = new Streams(ole, main, () => file.breathe());
  const head = await streams.needed(main, 0, FIB_BYTES);
  const family = familyOf(head);
  if (family !== null) streams.older = await family.open(head, streams);
  const { older } = streams;
  const fib = older !== null ? fibOfOlder(older) : family !== null ? "older" : fibOf(head);
  if (fib === "older") return stop(refused("format-differs", "legacy-word"));
  if (fib.encrypted) return stop(locked);
  const styles = await DocStyles.read(streams, fib);
  const text = await DocText.open(streams, fib, styles);
  const sides = await sidesOf(streams, fib);
  const summary = await readSummary(ole);
  if (!summary.ok) return stop(summary);
  if (ole.partial) streams.broken("directory");
  // A template's own second document, of the texts it keeps to insert, is not opened.
  // Nor are Word 6's macros, which are in a form of their own, or what its story of them holds.
  const { macros } = fib.stories;
  if (fib.glossary || hasOldMacros(fib) || macros.to > macros.from)
    streams.state(unread("part-not-opened", true, { part: MAIN_STREAM }));
  const doc = new Doc(file, streams, fib, text, styles, sides);
  const whole = [...(summary.unread === null ? [] : [summary.unread]), ...streams.unread, ...(older?.unread ?? [])];
  const properties = summary.properties ?? older?.properties ?? null;
  return {
    ok: true,
    variant: fib.template ? "dot" : null,
    title: titleOf(properties?.title ?? null),
    encoding: fib.encoding,
    sections: doc.sections().map(({ bytes, read }) => ({
      bytes,
      read: (from, stretch) => answered(() => read(from, stretch)),
    })),
    unread: whole,
    structure: (stretch) => answered(() => doc.structure(stretch, properties, whole)),
  };
}

/** Whether a file carries macros as Word 6 kept them. */
const hasOldMacros = (fib: Fib): boolean => fib.old && fib.at("oldMacros").length > 0;

/** A story read, with `many` for a body that holds more beside its words than is held at once: its story then has none of
 * its changes, links, actions and tables. */
type Read = {
  readonly story: Story;
  readonly many: boolean;
  readonly paragraphs: StoryReader["paragraphs"];
  readonly unread: readonly Unread[];
};

const nameOf = (para: number): string => `¶${para + 1}`;

class Doc {
  private readonly file: CompoundFile;
  private readonly streams: Streams;
  private readonly fib: Fib;
  private readonly text: DocText;
  private readonly styles: DocStyles;
  private readonly sides: Sides;
  /** The storages of what other programs made. */
  private readonly objects: readonly OleEntry[];
  private known: Omit<Read, "paragraphs"> | null = null;
  /** Whether the body holds more than is held at once, once that is known. */
  private many = false;
  /** The lists as they stand before any is counted, for the paragraphs that are not. */
  private listed: { readonly numbering: Numbering | null } | null = null;
  /** The marks of pictures that a header or a footer does not show, by the header's place. */
  private readonly unseen = new Map<number, ReadonlySet<number>>();

  constructor(file: CompoundFile, streams: Streams, fib: Fib, text: DocText, styles: DocStyles, sides: Sides) {
    this.file = file;
    this.streams = streams;
    this.fib = fib;
    this.text = text;
    this.styles = styles;
    this.sides = sides;
    this.objects = (file.ole.find(OBJECT_POOL)?.children ?? []).filter((c) => c.kind === "storage");
  }

  // ---- reading ----

  /** Reads a story, or a range of one, and what of it was not read; `taker` is given its paragraphs. A section's limits
   * are counted from its own beginning in `gathered`, so a document read in pieces is read as one read at once is. */
  private async read(
    range: Range,
    sections?: ReadonlySet<number>,
    taker: Taker | null = null,
    gathered = new Gathered(),
    reach: Reach = ALL,
  ): Promise<Read> {
    const stated = this.streams.unread.length;
    const reader = new StoryReader(this.styles, gathered, sections, taker, reach);
    const story = await reader.read(this.text, range, () => this.file.breathe());
    const unread = [...this.settled(stated), ...story.unread];
    return { story, paragraphs: reader.paragraphs, unread, many: reach !== ALL };
  }

  /** Takes what was stated of the file's tables since there were `before` statements: it is said of what was read then,
   * and again when that is read again. */
  private settled(before: number): Unread[] {
    const notes = this.streams.unread.splice(before);
    this.streams.forget(notes);
    return notes;
  }

  /** Reads the body; `begin` gives what takes its paragraphs and what they are counted in, afresh for each reading. */
  private async body(
    begin: () => Promise<{ readonly taker: Taker; readonly gathered: Gathered }>,
  ): Promise<Omit<Read, "paragraphs">> {
    // What another reading of it kept is let go first, so that it is not held twice.
    this.known = null;
    let read: Read | null = null;
    while (read === null) {
      const { taker, gathered } = await begin();
      const stated = this.streams.unread.length;
      const sections = new Set(this.sides.sections);
      const answer = await answered(() =>
        this.read(this.fib.stories.body, sections, taker, gathered, this.many ? NONE : ALL),
      );
      if ("story" in answer) read = answer;
      else if (this.many || gathered.refusal === null) stop(answer);
      else {
        this.many = true;
        // What this reading stated is stated again by the next.
        this.settled(stated);
      }
    }
    const { story } = read;
    const place = (at: number): Extent | null => this.bodyPlace(story, at);
    this.known = {
      story,
      many: this.many,
      unread: [...read.unread, ...this.unreadIn(story, place), ...this.unopened(story, place)],
    };
    return this.known;
  }

  private async bodyKnown(): Promise<Omit<Read, "paragraphs">> {
    return this.known ?? (await this.body(async () => ({ taker: () => false, gathered: new Gathered() })));
  }

  /** What the body holds of its changes, links, actions and tables from a paragraph on, and where the rest begins. */
  private async bodyFrom(from: number): Promise<{ readonly story: Story; readonly next: number | null }> {
    const { story, many } = await this.bodyKnown();
    if (!many) return { story, next: null };
    const read = await stretchFrom<Story>(from, async (to, gathered) => {
      const stated = this.streams.unread.length;
      const reader = new StoryReader(this.styles, gathered, new Set(this.sides.sections), () => false, { from, to });
      const read = await answered(() => reader.read(this.text, this.fib.stories.body, () => this.file.breathe()));
      this.settled(stated);
      return { read, reached: reader.reached, total: story.ends.length };
    });
    return read.ok ? { story: read.read, next: read.next } : stop(read);
  }

  private bodyPlace(body: Story, at: number | null): Extent | null {
    const para = at === null ? null : paragraphAt(body.ends, at);
    return para === null ? null : paraPlace(para);
  }

  /** What a story shows that is not in its words: pictures, and fields nothing ends. */
  private unreadIn(story: Story, place: (at: number) => Extent | null): readonly Unread[] {
    const pictured = story.pictured.filter(
      ({ drawings }) => drawings === null || drawings.some((cp) => this.sides.pictureAt(cp) ?? this.sides.art === null),
    );
    return [
      ...symbolsUnread(MAIN_STREAM, story.symbols),
      // The words after a field that nothing ends are given as text.
      ...story.unended.map((at) => unread("markup-unterminated", false, { part: MAIN_STREAM, at: place(at) })),
      ...stating(
        "picture-unread",
        true,
        pictured.map(({ at }) => ({ part: MAIN_STREAM, at: place(at) })),
      ),
      // A file from before Word 6 keeps what other programs made in its own stream, and no storage of it.
      ...stating(
        "part-not-opened",
        true,
        this.streams.older === null
          ? []
          : [...story.objects.values()].map((at) => ({ part: MAIN_STREAM, at: place(at) })),
      ),
    ];
  }

  /** What other programs made, which is not opened, and what of it the text shows and the file has not. */
  private unopened(story: Story, place: (at: number) => Extent | null): readonly Unread[] {
    const held = new Map(this.objects.map((o) => [o.name, o]));
    const shown = new Map([...story.objects].map(([number, at]) => [`_${number}`, at]));
    const absent = this.streams.older === null ? [...shown].filter(([name]) => !held.has(name)) : [];
    return [
      ...stating(
        "part-unreadable",
        true,
        absent.map(([name, at]) => ({ part: `${OBJECT_POOL}/${name}`, at: place(at), detail: "part-absent" })),
      ),
      ...stating(
        "part-not-opened",
        true,
        this.objects.map((o) => {
          const at = shown.get(o.name);
          return { part: pathOf(o), at: at === undefined ? null : place(at) };
        }),
      ),
    ];
  }

  // ---- sections ----

  sections(): readonly {
    readonly bytes: number;
    readonly read: (from: number, stretch: CursorState) => Promise<SectionRead>;
  }[] {
    const { footnotes, endnotes, headers, comments, boxes } = this.sides;
    const { body } = this.fib.stories;
    const sides = [footnotes, endnotes, headers, comments, boxes].filter((s) => s.length > 0);
    return [
      { bytes: this.text.bytes(body), read: (from) => this.bodySection(from) },
      ...sides.map((side) => ({
        bytes: side.reduce((n, s) => n + this.text.bytes(s), 0),
        read: (_: number, stretch: CursorState) => this.sideSection(side, stretchOf(stretch)),
      })),
      { bytes: 0, read: (_, stretch) => this.lastSection(stretchOf(stretch)) },
    ];
  }

  private async bodySection(from: number): Promise<SectionRead> {
    let numbering: Numbering | null = null;
    let ofLists: readonly Unread[] = [];
    let window = new BodyWindow<ParagraphElement>(from, new Gathered());
    let parted = new Parted();
    let unnumbered = 0;
    const taker: Taker = (para, { text, cell, of: told }) => {
      const { style, outline, endHidden, endDeleted, list, level } = told;
      const hidden = told.hidden === "all";
      // Every paragraph of a list is counted, one that shows nothing too, but for one no reader is shown and one whose
      // end is deleted, which is one with the next as the text now stands.
      const of = hidden && endHidden ? null : this.styles.listOf(style, list, level);
      let number: string | null = "";
      if (this.numberedByWord6(told)) number = null;
      else if (of !== null && !endDeleted) number = numbering?.next(of) ?? null;
      else if (of !== null && numbering?.numbers(of) !== false) number = null;
      if (!isVisible(text)) return false;
      if (number === null) unnumbered++;
      if (told.hidden === "part") parted.add(para);
      // canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
      const heading = cell === null ? this.styles.heading(style, outline) : null;
      const more = { ...(hidden ? { hidden } : {}), ...(number ? { lead: number } : {}) };
      if (cell !== null) return window.take({ kind: "table-cell", para, text, cell: cellOf(cell), ...more });
      if (heading !== null) return window.take({ kind: "heading", para, text, level: heading.level, ...more });
      // Written out in full where there is nothing more to say of it, which is most of them, for the memory it takes.
      return window.take(hidden || number ? { kind: "body", para, text, ...more } : { kind: "body", para, text });
    };
    const read = await this.body(async () => {
      const stated = this.streams.unread.length;
      // It counts as it is asked, so each reading has its own.
      numbering = await numberingOf(this.streams, this.fib);
      ofLists = this.settled(stated);
      const gathered = new Gathered();
      window = new BodyWindow<ParagraphElement>(from, gathered);
      parted = new Parted();
      unnumbered = 0;
      return { taker, gathered };
    });
    const notes = [
      ...read.unread,
      ...ofLists,
      // canon:8ghvb1 — Undetermined is a first-class answer
      ...numbersUnread(MAIN_STREAM, unnumbered),
      ...parted.stated(MAIN_STREAM),
      ...(this.streams.older === null ? [] : read.story.struck.stated(MAIN_STREAM, "deleted-words-untold")),
      ...(this.streams.older?.untold ?? []),
    ];
    const paragraphs = paragraphsOf(read.story, notes);
    return {
      ok: true,
      elements: window.elements,
      window: { from, count: window.count },
      unread: notes,
      ...(paragraphs === null ? {} : { paragraphs }),
    };
  }

  /** Whether Word 6 numbers a paragraph, by itself or by its style. */
  private numberedByWord6({ numbered, style }: Paragraph["of"]): boolean {
    return numbered ?? this.styles.numbers(style);
  }

  /** How many of these paragraphs beside the body show words and have a number in a list, one that cannot be told of
   * among them. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  private async numbersIn(paragraphs: Iterable<Paragraph>): Promise<number> {
    let count = 0;
    for (const one of paragraphs) {
      if (!isVisible(one.text)) continue;
      const of = this.styles.listOf(one.of.style, one.of.list, one.of.level);
      if (this.numberedByWord6(one.of)) count++;
      else if (of !== null) {
        if (this.listed === null) {
          const stated = this.streams.unread.length;
          this.listed = { numbering: await numberingOf(this.streams, this.fib) };
          // What is wrong with the lists is said with the body, which counts by them.
          this.settled(stated);
        }
        if (this.listed.numbering?.numbers(of) !== false) count++;
      }
    }
    return count;
  }

  /** The pieces of one kind of text beside the body from the `from`th on, then the deletions in them and what is said of
   * their pictures: as many as may be held, and where the rest begin. A piece names all that stands in it, so no two
   * stretches name a thing alike. */
  // canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
  private async sideSection(sides: readonly Side[], from: number): Promise<SectionRead> {
    const { story: body } = await this.bodyKnown();
    const stated = this.streams.unread.length;
    const elements: Element[] = [];
    const after: Element[] = [];
    const notes: Unread[] = [];
    const places = new PartPlaces();
    const drawn = this.drawings();
    const parted: Extent[] = [];
    let unnumbered = 0;
    const gathered = new Gathered(SHARE);
    let next: number | null = null;
    for (const [k, side] of sides.entries()) {
      if (k < from) continue;
      const { name, kind, text, words, anchor, story, paragraphs, unread: here } = await this.side(side, body);
      if (tooMany(gathered, story, text) && k > from) {
        next = k;
        break;
      }
      const place = places.place(MAIN_STREAM, name);
      // A box is hidden with its drawing, or with the mark it hangs from.
      const hidden = words === "all" || side.gone || (side.mark !== null && (await this.isUnseen(side.mark, body)));
      if (words === "part" && !hidden) parted.push(place);
      if (this.streams.older !== null && story.struck.count > 0)
        notes.push(unread("deleted-words-untold", false, { part: MAIN_STREAM, at: place }));
      unnumbered += await this.numbersIn(paragraphs);
      elements.push({ kind, place, text, hidden, anchor });
      for (const { change, text: words } of story.changes)
        if (change === "deletion")
          after.push({
            kind: "tracked-deletion",
            place: places.place(MAIN_STREAM, `${name} deletion`),
            text: words,
            anchor,
          });
      for (const { kind: of, words, hidden: unseen } of await this.inPictures(story, drawn))
        after.push({
          kind: of,
          hidden: unseen,
          place: places.place(MAIN_STREAM, `${name} (${of === "text-box" ? "drawn text" : "picture"})`),
          text: words,
          anchor,
        });
      for (const one of here) notes.push(one);
    }
    notes.push(...this.settled(stated), ...numbersUnread(MAIN_STREAM, unnumbered));
    notes.push(...hiddenKept(MAIN_STREAM, parted.length, (k) => parted[k] ?? null));
    return { ok: true, elements: [...elements, ...after], unread: notes, ...(next === null ? {} : { next }) };
  }

  /** One piece beside the body, its paragraphs a line each. */
  private async side(side: Side, body: Story) {
    const read = await this.read(side);
    const place = new PartPlaces().place(MAIN_STREAM, side.name);
    const shown = [...read.paragraphs].filter((p) => p.text !== "");
    const said = new Set(shown.filter((p) => isVisible(p.text)).map((p) => p.of.hidden));
    const words: HiddenWords = said.size === 1 ? ([...said][0] ?? "none") : said.size === 0 ? "none" : "part";
    return {
      ...side,
      place,
      story: read.story,
      paragraphs: read.paragraphs,
      text: shown.map((p) => p.text).join("\n"),
      words,
      anchor: this.bodyPlace(body, side.anchor),
      unread: [...read.unread, ...this.unreadIn(read.story, () => place)],
    };
  }

  /** What one reading may take of the drawings in the text. */
  private drawings(): Drawings {
    // Each picture has bytes of its own, so together they take no more than the stream; a program's slip of some bytes
    // is let pass. Those that take more point at one another's, and to read each would be to read one of them forever.
    return { gathered: new Gathered(), bytes: 2 * (this.data()?.size ?? 0) };
  }

  /** The words that the pictures in a story's text draw, and what the file says of each, and where it stands. One that
   * is damaged is stated. */
  private async inPictures(story: Story, drawings: Drawings): Promise<readonly InPicture[]> {
    const found: InPicture[] = [];
    for (const [offset, at] of story.pictures) {
      const held = await this.inText(offset, drawings);
      if (held === null) this.lostDrawing();
      for (const { words, description, hidden: own } of held?.shapes ?? []) {
        const hidden = own || story.unseen.has(at);
        if (words !== null) found.push({ at, kind: "text-box", words, hidden });
        if (description !== null) found.push({ at, kind: "picture-text", words: description, hidden });
      }
    }
    return found;
  }

  /** Whether what hangs from a drawing's mark is not shown: the mark is hidden, or deleted with changes tracked. */
  // canon:vkfdk1 — What the envelope adds
  private async isUnseen(mark: number, body: Story): Promise<boolean> {
    if (mark < this.fib.stories.body.to) return body.unseen.has(mark);
    const header = this.sides.headers.find((h) => mark >= h.from && mark < h.to);
    if (header === undefined) return false;
    let known = this.unseen.get(header.from);
    if (known === undefined) {
      const stated = this.streams.unread.length;
      known = (await this.read(header)).story.unseen;
      // What of the header is not read is said with it.
      this.settled(stated);
      this.unseen.set(header.from, known);
    }
    return known.has(mark);
  }

  private lostDrawing(): void {
    if (this.data() === null)
      this.streams.state(unread("part-unreadable", true, { part: DATA_STREAM, detail: "part-absent" }));
    else this.streams.broken(this.fib.old ? MAIN_STREAM : DATA_STREAM);
  }

  /** What the body holds outside its running text: its deletions, the words its drawings draw, and what the file says of
   * its pictures and of the drawings, those of the headers and footers among them. */
  // canon:pzyr5w — Text from the envelope is never presented as the document's own text
  private async lastSection(from: number): Promise<SectionRead> {
    const { story, next } = await this.bodyFrom(from);
    const stated = this.streams.unread.length;
    const places = new PartPlaces();
    const deleted = story.changes.flatMap(({ change, at, text }): Element[] => {
      const para = paragraphAt(story.ends, at);
      if (change !== "deletion" || para === null) return [];
      const place = places.place(MAIN_STREAM, nameOf(para));
      return [{ kind: "tracked-deletion", place, text, anchor: paraPlace(para) }];
    });
    // What the file's own tables tell of is given once, after the last of the deletions.
    if (next !== null) return { ok: true, elements: deleted, unread: this.settled(stated), next };
    const drawn: Element[] = [];
    for (const { name, words, anchor, mark, gone } of this.sides.drawn)
      drawn.push({
        kind: "text-box",
        place: places.place(MAIN_STREAM, name),
        text: words,
        anchor: this.bodyPlace(story, anchor),
        hidden: gone || (mark !== null && (await this.isUnseen(mark, story))),
      });
    const pictured = (await this.inPictures(story, this.drawings())).map((p) => ({ ...p, anchor: p.at, beside: null }));
    const drawings = [];
    for (const { words, anchor, beside, mark, gone } of this.sides.described) {
      const hidden = gone || (mark !== null && (await this.isUnseen(mark, story)));
      drawings.push({ kind: "picture-text" as const, words, anchor, beside, hidden });
    }
    const described = [...pictured, ...drawings].map(({ kind, anchor, words, beside, hidden }): Element => {
      const at = this.bodyPlace(story, anchor);
      const name = beside ?? (at?.kind === "doc-para" ? nameOf(at.para) : MAIN_STREAM);
      // Named apart from what the header's own section names, whose pictures stand in its text.
      const what = kind === "text-box" ? "drawn text" : beside === null ? "picture" : "drawing";
      return { kind, place: places.place(MAIN_STREAM, `${name} (${what})`), text: words, anchor: at, hidden };
    });
    return { ok: true, elements: [...deleted, ...drawn, ...described], unread: this.settled(stated) };
  }

  // ---- what the document holds beside its text ----

  /** The whole of it at once where it can be held; else the body by stretches of its paragraphs, what stands beside it by
   * its pieces, and then what is told of the whole. `stretch` is null, or which of the three and where in it. */
  async structure(
    stretch: CursorState,
    properties: DocumentStructure["properties"],
    whole: readonly Unread[],
  ): Promise<StructureStretch | DocumentStructure> {
    if (stretch === null) {
      const { many } = await this.bodyKnown();
      const all = many ? null : await this.holds("body", 0, new Gathered());
      if (all === null || all.next !== null) return this.stretchAt("body", 0);
      const rest = await this.holds("sides", 0, all.gathered, true);
      return rest.next !== null ? this.stretchAt("body", 0) : this.ends(properties, whole, [all, rest]);
    }
    const [at, from] = Array.isArray(stretch) ? (stretch as readonly CursorState[]) : [];
    if (!isCount(from)) return stop(refused("cursor-differs"));
    if (at === "body" || at === "sides") return this.stretchAt(at, from);
    return at === "end" ? this.ends(properties, whole, []) : stop(refused("cursor-differs"));
  }

  private async stretchAt(at: "body" | "sides", from: number): Promise<StructureStretch> {
    const { lists, next } = await this.holds(at, from, new Gathered(SHARE));
    return { ok: true, lists, next: next === null ? [at === "body" ? "sides" : "end", 0] : [at, next] };
  }

  /** What the body, or what stands beside it, holds from here on, as the structure's lists, and where the rest begins. A
   * comment is after every change. One piece alone is given though it is more than `gathered` allows, but where that
   * counts what else is held `beside` it. */
  private async holds(
    at: "body" | "sides",
    from: number,
    gathered: Gathered,
    beside = false,
  ): Promise<{ readonly lists: Holds; readonly next: number | null; readonly gathered: Gathered }> {
    const { story: body } = await this.bodyKnown();
    const envelope = new Envelope(textsOf(await this.streams.table(this.fib, "authors"), this.fib, 2));
    const stated = this.streams.unread.length;
    const linked = await this.linking(body);
    const notes: Unread[] = [];
    const active: ActivePart[] = [];
    const links: DocumentLink[] = [];
    const took = (story: Story, place: (at: number) => Extent | null): void => {
      addTo(links, linked(story, place));
      for (const action of story.actions) active.push({ kind: "external", link: { part: MAIN_STREAM, ...action } });
    };
    if (at === "body") {
      const { story, next } = await this.bodyFrom(from);
      tooMany(gathered, story, "");
      const place = (at: number): Extent | null => this.bodyPlace(story, at);
      envelope.changes(story.changes, place, (at) => nameOf(paragraphAt(story.ends, at) ?? 0));
      took(story, place);
      const { tables } = story;
      return { lists: { tables, links, active, envelope: envelope.items, unread: notes }, next, gathered };
    }
    const comments: (() => void)[] = [];
    const changed: (() => void)[] = [];
    const sides = this.allSides();
    // The anchors of the changes in these pieces, and of the comments.
    const anchors = { changes: new Set<number | null>(), comments: new Set<number | null>() };
    let next: number | null = null;
    for (const [k, side] of sides.entries()) {
      if (k < from) continue;
      const read = await this.side(side, body);
      if (tooMany(gathered, read.story, read.kind === "comment" ? read.text : "") && (beside || k > from)) {
        next = k;
        break;
      }
      const { changes } = read.story;
      if (changes.length > 0) anchors.changes.add(anchoredAt(read.anchor));
      changed.push(() =>
        envelope.changes(
          changes,
          () => read.anchor,
          () => side.name,
        ),
      );
      took(read.story, () => read.place);
      addTo(notes, read.unread);
      if (side.kind !== "comment") continue;
      anchors.comments.add(anchoredAt(read.anchor));
      comments.push(() => envelope.comment(side, read.text, read.anchor));
    }
    await this.countAlike(envelope, sides.slice(0, from), body, anchors);
    for (const add of [...changed, ...comments]) add();
    addTo(notes, this.settled(stated));
    return { lists: { tables: [], links, active, envelope: envelope.items, unread: notes }, next, gathered };
  }

  /** Counts in the envelope what was given before the pieces that stand beside the body from one on: the changes in the
   * body and in the pieces before, and the comments among those, at these anchors. */
  private async countAlike(
    envelope: Envelope,
    before: readonly Side[],
    body: Story,
    anchors: { readonly changes: ReadonlySet<number | null>; readonly comments: ReadonlySet<number | null> },
  ): Promise<void> {
    const stated = this.streams.unread.length;
    for (let next: number | null = anchors.changes.size > 0 ? 0 : null; next !== null; ) {
      const stretch: { readonly story: Story; readonly next: number | null } = await this.bodyFrom(next);
      for (const { at } of stretch.story.changes) {
        const para = paragraphAt(body.ends, at);
        if (anchors.changes.has(para)) envelope.passes("tracked-change", para);
      }
      next = stretch.next;
    }
    for (const side of before) {
      const para = anchoredAt(this.bodyPlace(body, side.anchor));
      if (side.kind === "comment" && anchors.comments.has(para)) envelope.passes("comment", para);
      if (!anchors.changes.has(para)) continue;
      const { changes } = (await this.side(side, body)).story;
      for (let n = 0; n < changes.length; n++) envelope.passes("tracked-change", para);
    }
    // What of them was not read was stated with them.
    this.settled(stated);
  }

  /** Every piece beside the body, by its kind. */
  private allSides(): readonly Side[] {
    const { footnotes, endnotes, headers, comments, boxes } = this.sides;
    return [...footnotes, ...endnotes, ...headers, ...comments, ...boxes];
  }

  /** What only the whole of the document tells, after what `held` gives. */
  private async ends(
    properties: DocumentStructure["properties"],
    whole: readonly Unread[],
    held: readonly { readonly lists: Holds }[],
  ): Promise<DocumentStructure> {
    const { story: body, unread: notes } = await this.bodyKnown();
    const stated = this.streams.unread.length;
    // Where in the data stream each picture in the text is, and the place each object is shown at.
    const pictured = new Set(body.pictures.keys());
    const objectAt = new Map<string, Extent | null>();
    const shows = (story: Story, place: (at: number) => Extent | null): void => {
      for (const at of story.pictures.keys()) pictured.add(at);
      for (const [number, at] of story.objects) if (!objectAt.has(`_${number}`)) objectAt.set(`_${number}`, place(at));
    };
    shows(body, (at) => this.bodyPlace(body, at));
    for (const side of this.allSides()) {
      const { story, place } = await this.side(side, body);
      shows(story, () => place);
    }
    // What of the pieces was not read was stated with them.
    this.settled(stated);
    const { images, imagesWhy } = await this.pictures(pictured);
    const links = held.flatMap(({ lists }) => lists.links);
    addTo(links, await this.embedded(objectAt));
    const active = [...(await this.active()), ...held.flatMap(({ lists }) => lists.active)];
    return {
      ok: true,
      facts: {
        container: "word-processing",
        pages: null,
        pageBoxes: null,
        paragraphs: paragraphsOf(body, notes),
        slides: null,
        shapes: null,
        tables: brokeOff(notes) ? null : body.tableCount,
        sheets: null,
        // An image is a part by its hash. With the images unread the list would lack them, and one cited would be
        // refused as absent.
        parts: images === null ? null : [...this.parts(), ...new Set(images.map((i) => i.part))],
        pageImages: null,
      },
      tables: held.flatMap(({ lists }) => lists.tables),
      named: [],
      images,
      imagesWhy,
      links,
      properties,
      envelope: held.flatMap(({ lists }) => lists.envelope),
      active,
      unread: [...whole, ...notes, ...held.flatMap(({ lists }) => lists.unread), ...this.settled(stated)],
    };
  }

  /** Every stream of the file, by its path. */
  private parts(): readonly string[] {
    const parts: string[] = [];
    const open = [this.file.ole.root];
    for (let at = open.pop(); at !== undefined; at = open.pop()) {
      if (at.parent !== null) parts.push(pathOf(at));
      open.push(...[...at.children].reverse());
    }
    return parts;
  }

  private async pictures(pictured: Iterable<number>): Promise<Pick<DocumentStructure, "images" | "imagesWhy">> {
    const { ole } = this.file;
    const { art } = this.sides;
    const found: Picture[] = [];
    let lost: string | null = art === null ? this.fib.tables : null;
    const add = async (stream: OleEntry | null, stored: Pick<Stored, "at" | "name">): Promise<void> => {
      const picture = stream === null ? null : await pictureAt(ole, stream, stored);
      if (picture === null) lost ??= stream === null ? DATA_STREAM : pathOf(stream);
      else if ("ok" in picture) stop(picture);
      else found.push(picture);
    };
    const tables = this.fib.old ? null : ole.find(this.fib.tables);
    const { offset } = this.fib.at("drawings");
    for (const stored of art?.stored ?? [])
      await add(
        stored.delayed ? this.streams.main : tables,
        stored.delayed ? stored : { ...stored, at: offset + stored.at },
      );
    const data = this.data();
    const drawings = this.drawings();
    for (const at of pictured) {
      const held = await this.inText(at, drawings);
      if (held === null) this.lostDrawing();
      if (held === null || held.unknown || data === null) {
        lost ??= data === null ? DATA_STREAM : pathOf(data);
        continue;
      }
      if (held.bare !== null) found.push({ ...held.bare, stream: data });
      for (const stored of held.stored) await add(stored.delayed ? this.streams.main : data, stored);
    }
    if (lost !== null)
      return {
        images: null,
        imagesWhy: { code: "media-part-unreadable", name: normalizePartName(lost), cause: "size-mismatch" },
      };
    const read = await picturesOf(ole, found, () => this.file.breathe());
    if (!read.ok) return stop(read);
    return { images: read.images, imagesWhy: read.why };
  }

  /** The stream the pictures in the text are in, which in Word 6 is the text's own. */
  private data(): OleEntry | null {
    return this.fib.old ? this.streams.main : this.file.ole.find(DATA_STREAM);
  }

  /** What stands at the place of a picture in the text: a drawing's shapes and pictures, a bare metafile, or what is
   * `unknown` here, a bitmap in no file's form among it; null where it is damaged. */
  private async inText(at: number, drawings: Drawings): Promise<InText | null> {
    const data = this.data();
    if (data === null) return null;
    const none = { shapes: [], stored: [], bare: null, unknown: false };
    const metafile = (from: number, length: number): InText => ({
      ...none,
      bare: { at: from, length, kind: bareMetafile, unpacked: null, name: "" },
    });
    const told = this.streams.older?.picture;
    if (told) {
      const picture = await told(at);
      if (picture === null || typeof picture === "string")
        return picture === null ? null : { ...none, unknown: picture === "unread" };
      drawings.bytes -= picture.length;
      const inside = picture.at >= 0 && picture.length > 0 && picture.at + picture.length <= data.size;
      return inside && drawings.bytes >= 0 ? metafile(picture.at, picture.length) : null;
    }
    const read = async (offset: number, length: number): Promise<Uint8Array | null> => {
      const bytes = await this.streams.range(data, offset, length);
      return bytes instanceof Uint8Array ? bytes : null;
    };
    const head = await read(at, PICTURE_BYTES);
    if (head === null || head.length < 8) return null;
    const v = new DataView(head.buffer, head.byteOffset, head.byteLength);
    const [length, before, kind] = [v.getUint32(0, true), v.getUint16(4, true), v.getUint16(6, true)];
    const [from, end] = [at + before, at + length];
    if (length < before || end > data.size) return null;
    drawings.bytes -= length;
    if (drawings.bytes < 0) return null;
    await this.file.breathe();
    // One linked by its name alone is in another file.
    if (from === end || NAMED.has(kind) || (kind === NAMED_BEFORE && this.streams.older !== null)) return none;
    if (kind !== DRAWN && kind !== LINKED) {
      const bitmap = before >= PICTURE_BYTES && ((head[BITMAP_AT] ?? 0) & BITMAP) !== 0;
      if (bitmap || kind < 1 || kind > METAFILE) return { ...none, unknown: true };
      return metafile(from, end - from);
    }
    // The name of the file a picture is linked to stands before its drawing, behind its length.
    const name = kind === LINKED ? 1 + ((await read(from, 1))?.[0] ?? 0) : 0;
    const art = await artIn(read, from + name, end);
    if (art === null) return null;
    // canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
    const { gathered } = drawings;
    for (const { words, description } of art.shapes) {
      gathered.object();
      gathered.text((words?.length ?? 0) + (description?.length ?? 0));
    }
    if (gathered.refusal !== null) stop(gathered.refusal);
    return { ...none, ...art };
  }

  /** What gives a story's links, by the bookmarks the file names. */
  // canon:2c79mb — Every link is put in one of four partitions
  private async linking(
    body: Story,
  ): Promise<(story: Story, place: (at: number) => Extent | null) => readonly DocumentLink[]> {
    const names = textsOf(await this.streams.table(this.fib, "bookmarkNames"), this.fib);
    const starts = placesOf(await this.streams.table(this.fib, "bookmarkStarts"), this.fib.old ? 2 : 4);
    const bookmarks = new Map<string, number>();
    for (const [n, name] of names.entries())
      if (n < starts.count && !bookmarks.has(name)) bookmarks.set(name, starts.cp(n));
    const sides = this.allSides();
    const placeOf = (cp: number): Extent | null => {
      if (cp < this.fib.stories.body.to) return this.bodyPlace(body, cp);
      const side = sides.find(({ from, to }) => cp >= from && cp < to);
      return side === undefined ? null : new PartPlaces().place(MAIN_STREAM, side.name);
    };
    return ({ links }, place) =>
      links.map(({ at, url, anchor }): DocumentLink => {
        const from = place(at);
        if (url !== null)
          return outsideLink(anchor === null || anchor === "" || url.includes("#") ? url : `${url}#${anchor}`, from);
        const name = anchor ?? "";
        const target = bookmarks.get(name);
        return target === undefined
          ? { partition: "undetermined", why: "place-absent", target: name, from }
          : { partition: "anchor", name, to: placeOf(target), from };
      });
  }

  /** The files other programs made that are embedded, each where it is shown. */
  private async embedded(objectAt: ReadonlyMap<string, Extent | null>): Promise<readonly DocumentLink[]> {
    const links: DocumentLink[] = [];
    for (const storage of this.objects) {
      if (kindOf(storage) === "control") continue;
      const read = await embeddedLink(this.file.ole, storage, objectAt.get(storage.name) ?? null, () =>
        this.file.breathe(),
      );
      if (!read.ok) return stop(read);
      links.push(read.link);
    }
    return links;
  }

  // canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
  // canon:m378h9 — No macro in a workbook is run, and no external link is followed
  private async active(): Promise<readonly ActivePart[]> {
    const active: ActivePart[] = [];
    const macros = await this.macros();
    if (macros !== null) active.push(macros);
    for (const storage of this.objects) active.push({ kind: kindOf(storage), part: pathOf(storage) });
    const template = textsOf(await this.streams.table(this.fib, "associations"), this.fib)[TEMPLATE] ?? "";
    // A template named without a place is looked for among the person's own; one with a place is fetched from it.
    if (/[\\/:]/.test(template))
      active.push({ kind: "external", link: { part: MAIN_STREAM, type: "attachedTemplate", target: template } });
    return active;
  }

  private async macros(): Promise<ActivePart | null> {
    const { ole } = this.file;
    const none = (part: string) => ({ parts: [part], modules: [], autoRun: [], suspicious: [], events: [] });
    if (hasOldMacros(this.fib))
      return {
        kind: "macros",
        part: MAIN_STREAM,
        macros: { ...none(MAIN_STREAM), unread: [{ part: MAIN_STREAM, code: "macro-not-read" }] },
      };
    if (ole.find(MACROS) === null) return null;
    const over: MacroUnread[] = [];
    // Modules may name one stream many times over, and are read no further than a whole file's worth.
    let left = readBounds.office.bytes.standard;
    const project = await readVbaStreams(MACROS, async (name) => {
      const stream = ole.find(`${MACROS}/VBA/${name}`);
      if (stream === null || stream.kind !== "stream") return null;
      left -= stream.size;
      if (stream.size > readBounds.office.structural_part_bytes.standard || left < 0) {
        if (over.length === 0) over.push({ part: MACROS, code: "over-limit" });
        return null;
      }
      await this.file.breathe();
      const read = await this.streams.range(stream, 0, stream.size);
      return read instanceof Uint8Array ? read : null;
    });
    const macros = project.ok
      ? {
          ...none(MACROS),
          modules: project.modules.flatMap((m) => (m.name === null ? [] : [m.name])),
          autoRun: project.autoRun,
          suspicious: project.suspicious,
          unread: [...over, ...project.undetermined.map((u) => ({ part: MACROS, code: u.code }))],
        }
      : { ...none(MACROS), unread: over.length > 0 ? over : [{ part: MACROS, code: project.code }] };
    return { kind: "macros", part: MACROS, macros };
  }
}

/** What the structure lists of what stands in the text. */
type Holds = Pick<StructurePiece["lists"], "tables" | "links" | "active" | "envelope" | "unread">;

/** The stretch a cursor names, from zero. */
const stretchOf = (stretch: CursorState): number =>
  stretch === null ? 0 : isCount(stretch) && stretch > 0 ? stretch : stop(refused("cursor-differs"));

/** Counts what is kept of a story and these words of it, and says whether that is more than may be. */
function tooMany(gathered: Gathered, { held }: Story, words: string): boolean {
  gathered.object();
  gathered.spend(2 * held.objects, held.chars + words.length);
  return gathered.refusal !== null;
}

/** Where, among the names of the files a document goes with, its template's is. */
const TEMPLATE = 1;

/** What one reading may still take of the drawings that stand in the text: what is kept of them, against the office
 * limits, and the bytes they may be of. */
type Drawings = { readonly gathered: Gathered; bytes: number };
/** What a picture in the text says: words it draws, or what the file says of it; and whether the text shows it. */
type InPicture = {
  readonly at: number;
  readonly kind: "text-box" | "picture-text";
  readonly words: string;
  readonly hidden: boolean;
};
type InText = Art & { readonly bare: Omit<Picture, "stream"> | null; readonly unknown: boolean };

// What the head of a picture in the text says of what follows it: a metafile by any of its ways to measure, this the
// last of them; a drawing; a drawing after the name of the file it is linked to; or such a name alone.
const METAFILE = 8;
const NAMED: ReadonlySet<number> = new Set([94, 99]);
/** The kind of a picture that was one of those before Word 6. */
const NAMED_BEFORE = 98;
// The bytes of the head asked for, and the one that says whether what follows is a bitmap.
const PICTURE_BYTES = 46;
const BITMAP_AT = 0x2c;
const BITMAP = 0x20;
const DRAWN = 0x64;
const LINKED = 0x66;

/** Whether a text is cut short; a field nothing ends is not, though it is stated by the same code. */
const brokeOff = (read: readonly Unread[]): boolean =>
  read.some((u) => u.code === "markup-unterminated" && u.at === null);

/** The body's paragraphs, or null where they are not established. */
// canon:2j973e — A container's extents have three states, and are never zero
const paragraphsOf = ({ ends }: Story, read: readonly Unread[]): number | null =>
  brokeOff(read) || ends.length === 0 ? null : ends.length;

/** The paragraph an item of the envelope is anchored at, null for none. */
const anchoredAt = (at: Extent | null): number | null => (at?.kind === "doc-para" ? at.para : null);

/** The envelope's items as they are found, each numbered among those of its kind that share its anchor, those that
 * another stretch gave before it (`passes`) among them. */
// canon:vkfdk1 — What the envelope adds
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
class Envelope {
  readonly items: EnvelopeRead[] = [];
  private readonly authors: readonly string[];
  private readonly counts = new Map<string, number>();

  constructor(authors: readonly string[]) {
    this.authors = authors;
  }

  /** Counts an item anchored at a paragraph, and gives its number among those alike. */
  passes(item: EnvelopeItem, para: number | null): number {
    const key = `${item} ${para ?? ""}`;
    const n = this.counts.get(key) ?? 0;
    this.counts.set(key, n + 1);
    return n;
  }

  changes(changes: readonly Change[], anchor: (at: number) => Extent | null, name: (at: number) => string): void {
    for (const { change, author, time, at: cp, text } of changes) {
      const at = anchor(cp);
      this.items.push({
        item: "tracked-change",
        change,
        place: this.place("tracked-change", at, `tracked change ${name(cp)}`),
        at,
        author: author === null ? null : (this.authors[author] ?? null),
        date: timeOf(time),
        initials: null,
        text: text || null,
      });
    }
  }

  comment({ name, author, date, initials }: Side, text: string, at: Extent | null): void {
    const place = this.place("comment", at, name);
    this.items.push({ item: "comment", place, at, author, date, initials, text: text || null });
  }

  private place(item: EnvelopeItem, at: Extent | null, ref: string): EnvelopeExtent {
    const anchor = at?.kind === "doc-para" ? at : null;
    const n = this.passes(item, anchoredAt(anchor));
    return { kind: "envelope", ref, item, part: MAIN_STREAM, at: anchor, name: null, n };
  }
}
