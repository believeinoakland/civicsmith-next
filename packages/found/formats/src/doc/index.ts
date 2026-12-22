// Word's files from before 2007: a compound file whose text stands in one stream, its stories one after another, with
// tables beside it that say where each begins and what hangs on it. The body is one section, and each kind of text
// beside it another; what the body itself holds outside its running text is the last. A section is read from its text
// each time it is asked; what the body's reading tells the others, where its paragraphs end, is kept once it is known.

import { normalizePartName, readVbaStreams } from "@civicsmith/found-formats-container";
import type { EnvelopeExtent, EnvelopeItem, Extent } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  ActivePart,
  DocumentLink,
  DocumentRefusal,
  DocumentStructure,
  EnvelopeRead,
  Unread,
} from "../../contract.ts";
import { outsideLink } from "../office/links.ts";
import { Gathered } from "../office/parts.ts";
import { titleOf } from "../office/properties.ts";
import { artOf, bareMetafile, type Picture, pictureAt, picturesOf, type Stored } from "../ole/art.ts";
import { embeddedLink, kindOf } from "../ole/embedded.ts";
import { type OleEntry, pathOf } from "../ole/index.ts";
import { readSummary } from "../ole/properties.ts";
import type { CompoundFile, CompoundReader, OfficeOpened, SectionRead } from "../reader.ts";
import { type Element, isVisible, PartPlaces, paraPlace, refused, unread } from "../units.ts";
import { FIB_BYTES, type Fib, fibOf, type Range } from "./fib.ts";
import { textsOf, timeOf } from "./lists.ts";
import { DATA_STREAM, MACROS, MAIN_STREAM, OBJECT_POOL } from "./names.ts";
import { type Side, type Sides, sidesOf } from "./sides.ts";
import { answered, malformed, stop } from "./stop.ts";
import { type Change, type Paragraph, paragraphAt, type Story, StoryReader } from "./story.ts";
import { placesOf, Streams } from "./streams.ts";
import { DocStyles } from "./styles.ts";
import { cellPlace } from "./tables.ts";
import { DocText, textOver } from "./text.ts";

/** Opens a Word file from before 2007. */
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta
export const openDoc: CompoundReader = (file) => answered(() => open(file));

async function open(file: CompoundFile): Promise<OfficeOpened> {
  const { ole } = file;
  const main = ole.find(MAIN_STREAM);
  if (main === null) return stop(malformed(MAIN_STREAM));
  const streams = new Streams(ole, main);
  const fib = fibOf(await streams.needed(main, 0, FIB_BYTES));
  if (fib === "older") return stop(refused("format-differs", "legacy-word"));
  if (fib.encrypted) return stop({ ok: false, code: "part-unreadable", part: MAIN_STREAM, detail: "member-encrypted" });
  const over = textOver(fib);
  if (over !== null)
    return stop({
      ok: false,
      code: "over-limit",
      key: over.key,
      limit: readBounds.office.decoded_chars.standard,
      size: over.size,
    });
  const text = await DocText.open(streams, fib);
  const styles = await DocStyles.read(streams, fib);
  const sides = await sidesOf(streams, fib);
  const summary = await readSummary(ole);
  if (!summary.ok) return stop(summary);
  if (ole.partial) streams.broken("directory");
  // A template's own second document, of the texts it keeps to insert, is not opened.
  if (fib.glossary) streams.state(unread("part-not-opened", { part: MAIN_STREAM }));
  const doc = new Doc(file, streams, fib, text, styles, sides);
  // The tables are read as they are needed and what is wrong with them is gathered as they are, so two readings asked
  // for at once are done one after the other.
  let turn: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(read: () => Promise<T>): Promise<T | DocumentRefusal> => {
    const mine = turn.then(() => answered(read));
    turn = mine.catch(() => undefined);
    return mine;
  };
  const whole = [...(summary.unread === null ? [] : [summary.unread]), ...streams.unread];
  return {
    ok: true,
    variant: fib.template ? "dot" : null,
    title: titleOf(summary.properties?.title ?? null),
    sections: doc.sections().map(({ bytes, read }) => ({ bytes, read: () => inTurn(read) })),
    unread: whole,
    structure: () => inTurn(() => doc.structure(summary.properties, whole)),
  };
}

type Read = { readonly story: Story; readonly paragraphs: readonly Paragraph[]; readonly unread: readonly Unread[] };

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

  /** Reads a story, or a range of one, and what of it was not read. A section's limits are counted from its own
   * beginning, so a document read in pieces is refused where one read at once is. */
  private async read(range: Range, sections?: ReadonlySet<number>): Promise<Read> {
    const stated = this.streams.unread.length;
    this.text.cut = false;
    const reader = new StoryReader(this.styles, new Gathered(), sections);
    const story = await reader.read(this.text, range, () => this.file.breathe());
    const notes = this.settled(stated);
    if (this.text.cut) notes.push(unread("markup-unterminated", { part: MAIN_STREAM }));
    return { story, paragraphs: reader.paragraphs, unread: notes };
  }

  /** Takes what was stated of the file's tables since there were `before` statements: it is said of what was read then,
   * and again when that is read again. */
  private settled(before: number): Unread[] {
    const notes = this.streams.unread.splice(before);
    this.streams.forget(notes);
    return notes;
  }

  private async body(): Promise<Read> {
    const read = await this.read(this.fib.stories.body, new Set(this.sides.sections));
    const place = (at: number): Extent | null => this.bodyPlace(read.story, at);
    this.known = {
      story: read.story,
      unread: [...read.unread, ...this.unreadIn(read.story, place), ...this.unopened(read.story, place)],
    };
    return { ...read, unread: this.known.unread };
  }

  private async bodyKnown(): Promise<Omit<Read, "paragraphs">> {
    return this.known ?? (await this.body());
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
      ...story.unended.map((at) => unread("markup-unterminated", { part: MAIN_STREAM, at: place(at) })),
      ...listed(
        "picture-unread",
        pictured.map(({ at }) => ({ part: MAIN_STREAM, at: place(at) })),
      ),
    ];
  }

  /** What other programs made, which is not opened, and what of it the text shows and the file has not. */
  private unopened(story: Story, place: (at: number) => Extent | null): readonly Unread[] {
    const held = new Map(this.objects.map((o) => [o.name, o]));
    const shown = new Map([...story.objects].map(([number, at]) => [`_${number}`, at]));
    const absent = [...shown].filter(([name]) => !held.has(name));
    return [
      ...listed(
        "part-unreadable",
        absent.map(([name, at]) => ({ part: `${OBJECT_POOL}/${name}`, at: place(at), detail: "part-absent" })),
      ),
      ...listed(
        "part-not-opened",
        this.objects.map((o) => {
          const at = shown.get(o.name);
          return { part: pathOf(o), at: at === undefined ? null : place(at) };
        }),
      ),
    ];
  }

  // ---- sections ----

  sections(): readonly { readonly bytes: number; readonly read: () => Promise<SectionRead> }[] {
    const { footnotes, endnotes, headers, comments, boxes } = this.sides;
    const { body } = this.fib.stories;
    const sides = [footnotes, endnotes, headers, comments, boxes].filter((s) => s.length > 0);
    return [
      { bytes: this.text.bytes(body), read: () => this.bodySection() },
      ...sides.map(
        (side) => ({
          bytes: side.reduce((n, s) => n + this.text.bytes(s), 0),
          read: () => this.sideSection(side),
        }),
      ),
      { bytes: 0, read: () => this.lastSection() },
    ];
  }

  private async bodySection(): Promise<SectionRead> {
    const { paragraphs, story, unread: notes } = await this.body();
    const elements = paragraphs.map(({ text, cell, style, outline, hidden }, para): Element => {
      // canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
      const place = paraPlace(para);
      if (cell !== null) return { kind: "table-cell", place, text, hidden, cell: cellPlace(cell) };
      const heading = this.styles.heading(style, outline);
      return heading === null
        ? { kind: "body", place, text, hidden }
        : { kind: "heading", place, text, hidden, level: heading.level };
    });
    const count = paragraphsOf(story, notes);
    return { ok: true, elements, unread: notes, ...(count === null ? {} : { paragraphs: count }) };
  }

  /** The pieces of one kind of text beside the body, then the deletions in them. */
  // canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
  private async sideSection(sides: readonly Side[]): Promise<SectionRead> {
    const { story: body } = await this.bodyKnown();
    const elements: Element[] = [];
    const deletions: Element[] = [];
    const notes: Unread[] = [];
    const places = new PartPlaces();
    for (const side of sides) {
      const { name, kind, text, hidden, anchor, story, unread: here } = await this.side(side, body);
      const place = places.place(MAIN_STREAM, name);
      elements.push({ kind, place, text, hidden, anchor });
      for (const { change, text: words } of story.changes)
        if (change === "deletion")
          deletions.push({
            kind: "tracked-deletion",
            place: places.place(MAIN_STREAM, `${name} deletion`),
            text: words,
            anchor,
          });
      for (const one of here) notes.push(one);
    }
    return { ok: true, elements: [...elements, ...deletions], unread: notes };
  }

  /** One piece beside the body, its paragraphs a line each. */
  private async side(side: Side, body: Story) {
    const read = await this.read(side);
    const place = new PartPlaces().place(MAIN_STREAM, side.name);
    const shown = read.paragraphs.filter((p) => p.text !== "");
    return {
      ...side,
      place,
      story: read.story,
      text: shown.map((p) => p.text).join("\n"),
      hidden: shown.some((p) => p.hidden) && shown.every((p) => p.hidden || !isVisible(p.text)),
      anchor: this.bodyPlace(body, side.anchor),
      unread: [...read.unread, ...this.unreadIn(read.story, () => place)],
    };
  }

  /** What the body holds outside its running text: its deletions, and the words its drawings draw. */
  // canon:pzyr5w — Text from the envelope is never presented as the document's own text
  private async lastSection(): Promise<SectionRead> {
    const { story } = await this.bodyKnown();
    const places = new PartPlaces();
    const deleted = story.changes.flatMap(({ change, at, text }): Element[] => {
      const para = paragraphAt(story.ends, at);
      if (change !== "deletion" || para === null) return [];
      const place = places.place(MAIN_STREAM, nameOf(para));
      return [{ kind: "tracked-deletion", place, text, anchor: paraPlace(para) }];
    });
    const drawn = this.sides.drawn.map(
      ({ name, words, anchor }): Element => ({
        kind: "text-box",
        place: places.place(MAIN_STREAM, name),
        text: words,
        anchor: this.bodyPlace(story, anchor),
      }),
    );
    return { ok: true, elements: [...deleted, ...drawn], unread: [] };
  }

  // ---- what the document holds beside its text ----

  async structure(properties: DocumentStructure["properties"], whole: readonly Unread[]): Promise<DocumentStructure> {
    const { story: body, unread: notes } = await this.bodyKnown();
    const all: Unread[] = [...whole, ...notes];
    const stated = this.streams.unread.length;
    const kept = new Gathered();
    const over = ({ held }: Story): void => {
      for (let n = 0; n < held.objects && kept.refusal === null; n++) kept.object();
      kept.text(held.chars);
      if (kept.refusal !== null) stop(kept.refusal);
    };
    over(body);
    const authors = textsOf(await this.streams.table(this.fib, "authors"), this.fib, 2);
    const envelope = new Envelope(authors);
    envelope.changes(
      body.changes,
      (at) => this.bodyPlace(body, at),
      (at) => nameOf(paragraphAt(body.ends, at) ?? 0),
    );
    const stories: { readonly story: Story; readonly place: (at: number) => Extent | null }[] = [
      { story: body, place: (at) => this.bodyPlace(body, at) },
    ];
    const comments: (() => void)[] = [];
    const { footnotes, endnotes, headers, comments: commented, boxes } = this.sides;
    const sides: { readonly range: Range; readonly place: Extent }[] = [];
    for (const side of [...footnotes, ...endnotes, ...headers, ...commented, ...boxes]) {
      const read = await this.side(side, body);
      over(read.story);
      kept.text(read.kind === "comment" ? read.text.length : 0);
      stories.push({ story: read.story, place: () => read.place });
      sides.push({ range: side, place: read.place });
      envelope.changes(
        read.story.changes,
        () => read.anchor,
        () => side.name,
      );
      for (const one of read.unread) all.push(one);
      if (side.kind === "comment") comments.push(() => envelope.comment(side, read.text, read.anchor));
    }
    for (const add of comments) add();
    const placeOf = (cp: number): Extent | null =>
      cp < this.fib.stories.body.to
        ? this.bodyPlace(body, cp)
        : (sides.find(({ range }) => cp >= range.from && cp < range.to)?.place ?? null);

    const pictures = await this.pictures(stories.map((s) => s.story));
    const { images, imagesWhy } = pictures;
    const objectAt = new Map<string, Extent | null>();
    for (const { story, place } of stories)
      for (const [number, at] of story.objects) if (!objectAt.has(`_${number}`)) objectAt.set(`_${number}`, place(at));
    const links = await this.links(stories, placeOf, objectAt);
    const active = await this.active(stories.map((s) => s.story));
    for (const one of this.settled(stated)) all.push(one);
    return {
      ok: true,
      facts: {
        container: "word-processing",
        pages: null,
        pageBoxes: null,
        paragraphs: paragraphsOf(body, notes),
        slides: null,
        shapes: null,
        tables: brokeOff(notes) ? null : body.tables.length,
        sheets: null,
        // An image is a part by its hash. With the images unread the list would lack them, and one cited would be
        // refused as absent.
        parts: images === null ? null : [...this.parts(), ...new Set(images.map((i) => i.part))],
        pageImages: null,
      },
      tables: body.tables,
      named: [],
      images,
      imagesWhy,
      links,
      properties,
      envelope: envelope.items,
      active,
      unread: all,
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

  private async pictures(stories: readonly Story[]): Promise<Pick<DocumentStructure, "images" | "imagesWhy">> {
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
    // Word 6 keeps its pictures in the stream of its text.
    const data = this.fib.old ? this.streams.main : ole.find(DATA_STREAM);
    const inText = new Set(stories.flatMap((s) => [...s.pictures]));
    for (const at of inText) {
      if (data === null) lost ??= DATA_STREAM;
      else if (!(await this.inText(data, at, add, found))) lost ??= pathOf(data);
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

  /** Finds the pictures of one mark in the text: a drawing's, or a bare metafile; false where its head is damaged. */
  private async inText(
    data: OleEntry,
    at: number,
    add: (stream: OleEntry, stored: Pick<Stored, "at" | "name">) => Promise<void>,
    found: Picture[],
  ): Promise<boolean> {
    const head = await this.streams.range(data, at, 8);
    if (!(head instanceof Uint8Array) || head.length < 8) return false;
    const v = new DataView(head.buffer, head.byteOffset, head.byteLength);
    const [length, before, kind] = [v.getUint32(0, true), v.getUint16(4, true), v.getUint16(6, true)];
    if (length < before || at + length > data.size) return false;
    if (kind === METAFILE) {
      const from = at + before;
      if (length > before)
        found.push({ stream: data, at: from, length: length - before, kind: bareMetafile, unpacked: null, name: "" });
      return true;
    }
    if (kind !== DRAWN && kind !== LINKED) return true;
    let from = at + before;
    if (kind === LINKED) {
      const name = await this.streams.range(data, from, 1);
      from += 1 + (name instanceof Uint8Array ? (name[0] ?? 0) : 0);
    }
    // Only the records' heads are wanted, but a picture's are within its whole.
    const size = at + length - from;
    if (size <= 0) return true;
    if (size > readBounds.office.text_bytes.standard) return false;
    const bytes = await this.streams.range(data, from, size);
    const art = bytes instanceof Uint8Array ? artOf(bytes) : null;
    if (art === null) return false;
    for (const stored of art.stored)
      if (stored.delayed) await add(this.streams.main, stored);
      else await add(data, { ...stored, at: from + stored.at });
    return true;
  }

  // canon:2c79mb — Every link is put in one of four partitions
  private async links(
    stories: readonly { readonly story: Story; readonly place: (at: number) => Extent | null }[],
    placeOf: (cp: number) => Extent | null,
    objectAt: ReadonlyMap<string, Extent | null>,
  ): Promise<readonly DocumentLink[]> {
    const names = textsOf(await this.streams.table(this.fib, "bookmarkNames"), this.fib);
    const starts = placesOf(await this.streams.table(this.fib, "bookmarkStarts"), this.fib.old ? 2 : 4);
    const bookmarks = new Map<string, number>();
    for (const [n, name] of names.entries())
      if (n < starts.count && !bookmarks.has(name)) bookmarks.set(name, starts.cp(n));
    const links: DocumentLink[] = [];
    for (const { story, place } of stories)
      for (const { at, url, anchor } of story.links) {
        const from = place(at);
        if (url !== null) {
          const whole = anchor === null || anchor === "" || url.includes("#") ? url : `${url}#${anchor}`;
          links.push(outsideLink(whole, from));
          continue;
        }
        const name = anchor ?? "";
        const target = bookmarks.get(name);
        links.push(
          target === undefined
            ? { partition: "undetermined", why: "place-absent", target: name, from }
            : { partition: "anchor", name, to: placeOf(target), from },
        );
      }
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
  private async active(stories: readonly Story[]): Promise<readonly ActivePart[]> {
    const active: ActivePart[] = [];
    const macros = await this.macros();
    if (macros !== null) active.push(macros);
    for (const storage of this.objects) active.push({ kind: kindOf(storage), part: pathOf(storage) });
    const template = textsOf(await this.streams.table(this.fib, "associations"), this.fib)[TEMPLATE] ?? "";
    // A template named without a place is looked for among the person's own; one with a place is fetched from it.
    if (/[\\/:]/.test(template))
      active.push({ kind: "external", link: { part: MAIN_STREAM, type: "attachedTemplate", target: template } });
    for (const { actions } of stories)
      for (const action of actions) active.push({ kind: "external", link: { part: MAIN_STREAM, ...action } });
    return active;
  }

  private async macros(): Promise<ActivePart | null> {
    const { ole } = this.file;
    if (ole.find(MACROS) === null) return null;
    const project = await readVbaStreams(MACROS, async (name) => {
      const stream = ole.find(`${MACROS}/VBA/${name}`);
      if (stream === null || stream.kind !== "stream") return null;
      const read = await this.streams.range(stream, 0, stream.size);
      return read instanceof Uint8Array ? read : null;
    });
    const none = { parts: [MACROS], modules: [], autoRun: [], suspicious: [], events: [] };
    const macros = project.ok
      ? {
          ...none,
          modules: project.modules.flatMap((m) => (m.name === null ? [] : [m.name])),
          autoRun: project.autoRun,
          suspicious: project.suspicious,
          unread: project.undetermined.map((u) => ({ part: MACROS, code: u.code })),
        }
      : { ...none, unread: [{ part: MACROS, code: project.code }] };
    return { kind: "macros", part: MACROS, macros };
  }
}

/** Where, among the names of the files a document goes with, its template's is. */
const TEMPLATE = 1;

// What the head of a picture in the text says of what follows it: a metafile, a drawing, or a drawing after the name of
// the file it is linked to.
const METAFILE = 8;
const DRAWN = 0x64;
const LINKED = 0x66;

/** Things not read for one reason, one by one up to as many as a piece holds units, and the rest by their count. */
function listed(code: Unread["code"], all: readonly Partial<Unread>[]): readonly Unread[] {
  const most = readBounds.reading.piece_units.standard;
  const each = all.slice(0, most).map((one) => unread(code, one));
  return all.length > most ? [...each, unread(code, { count: all.length - most })] : each;
}

/** Whether a text is cut short; a field nothing ends is not, though it is stated by the same code. */
const brokeOff = (read: readonly Unread[]): boolean =>
  read.some((u) => u.code === "markup-unterminated" && u.at === null);

/** The body's paragraphs, or null where they are not established. */
// canon:2j973e — A container's extents have three states, and are never zero
const paragraphsOf = ({ ends }: Story, read: readonly Unread[]): number | null =>
  brokeOff(read) || ends.length === 0 ? null : ends.length;

/** The envelope's items as they are found, each numbered among those of its kind that share its anchor. */
// canon:vkfdk1 — What the envelope adds
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
class Envelope {
  readonly items: EnvelopeRead[] = [];
  private readonly authors: readonly string[];
  private readonly counts = new Map<string, number>();

  constructor(authors: readonly string[]) {
    this.authors = authors;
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
    const key = `${item} ${anchor?.para ?? ""}`;
    const n = this.counts.get(key) ?? 0;
    this.counts.set(key, n + 1);
    return { kind: "envelope", ref, item, part: MAIN_STREAM, at: anchor, name: null, n };
  }
}
