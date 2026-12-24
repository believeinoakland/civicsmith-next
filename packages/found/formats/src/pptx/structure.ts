// What a deck holds beside its text: its slides and their shapes, its images, its links, what it states of itself, its
// envelope and what of it can act.

import { containerImages, type PartName, type Relationship } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  DocumentLink,
  DocumentProperties,
  DocumentRefusal,
  DocumentStructure,
  EnvelopeRead,
  Unread,
} from "../../contract.ts";
import { type CursorState, isCount } from "../cursor.ts";
import { activeParts } from "../office/active.ts";
import { readGraphic } from "../office/graphics.ts";
import { embeddedLinks, outsideLink } from "../office/links.ts";
import { bytesUnpacked, Gathered, linksOf, linksUnread, partNames } from "../office/parts.ts";
import { SHARE } from "../office/stretch.ts";
import type { OfficeFile } from "../reader.ts";
import { IMAGE_TYPES } from "../registry.ts";
import { sourceUnreadable } from "../source.ts";
import type { StructureStretch } from "../structure.ts";
import { addTo, isVisible, ofNoText, refused, unread } from "../units.ts";
import { readAuthors, readComments } from "./comments.ts";
import { type Deck, kindOf, onlySlide, type SidePart, type Slide, shapePlace } from "./deck.ts";
import type { Inherited } from "./inherited.ts";
import { anchorOf, commentPlace, masterPlace, notesPlace } from "./side.ts";
import { isNotShown, type LinkMade, readDrawn } from "./slide.ts";

/** What the file states of itself, as the opening read it, and why it could not where it could not. */
export type Stated = { readonly properties: DocumentProperties | null; readonly unread: Unread | null };

type Refused = DocumentRefusal | null;

const nothing = { author: null, date: null, initials: null } as const;

/** Reads the parts of a deck that hold what is beside its text: the links made in each, and the envelope. Each part is
 * held to the limits by itself, as the deck's units are, so the two are refused alike; what is kept of all of them
 * together is counted, and a deck of more is read a stretch of its parts at a time. */
class Beside {
  readonly unread: Unread[] = [];
  readonly envelope: EnvelopeRead[] = [];
  /** The shapes of each slide, by its number, where they were counted. */
  readonly shapes = new Map<number, number>();
  private readonly links = new Map<string, readonly LinkMade[]>();
  // The relationships of the links of a part that has very many, and the parts whose could not be had.
  private readonly many = new Map<string, readonly Relationship[]>();
  private readonly unrelated = new Set<string>();
  /** What is kept of the links and the items, their words and addresses with them. */
  readonly kept: Gathered;
  private readonly at = new Map<Slide, ReadonlyMap<string, number | null>>();
  private readonly file: OfficeFile;
  private readonly deck: Deck;
  private readonly inherited: Inherited;
  /** One for a `share`th of what may be held at once. */
  constructor(file: OfficeFile, deck: Deck, inherited: Inherited, share: number) {
    this.kept = new Gathered(share);
    this.inherited = inherited;
    this.file = file;
    this.deck = deck;
  }

  /** The relationships of a part: of one of very many links, with those its links use, once they are kept. */
  private related(part: string): readonly Relationship[] {
    const own = this.deck.byPart.get(part) ?? [];
    const links = this.many.get(part);
    return links === undefined ? own : [...own, ...links];
  }

  async keepLinks(part: string, made: readonly LinkMade[]): Promise<Refused> {
    const statedIn = this.deck.many.get(part);
    if (statedIn !== undefined) {
      // A part is held whole, so one that states more links than may be held is one whose links are not given.
      const gathered = new Gathered();
      const read = await linksOf(this.file, statedIn, gathered);
      if (read.ok) this.many.set(part, read.links);
      else if (gathered.refusal === null) return read;
      else {
        this.unrelated.add(part);
        this.unread.push(unread("links-unread", false, { part: statedIn, detail: "over-limit" }));
      }
      for (const { target } of this.many.get(part) ?? []) this.keep(target);
    }
    if (made.length === 0) return null;
    const targets = new Map(this.related(part).map((r) => [r.id, r.target]));
    for (const { id } of made) this.keep(targets.get(id) ?? id);
    this.links.set(part, made);
    return null;
  }

  private keepItems(items: readonly EnvelopeRead[]): void {
    for (const { text, author, date } of items) this.keep(text, author, date);
    addTo(this.envelope, items);
  }

  /** Counts a thing kept with these texts. */
  private keep(...texts: readonly (string | null)[]): void {
    this.kept.object();
    for (const text of texts) this.kept.text(text?.length ?? 0);
  }

  async slide(slide: Slide): Promise<Refused> {
    const { part, place, number } = slide;
    const uses = this.deck.byPart.get(part) ?? [];
    const read = await readDrawn(
      this.file,
      part,
      { inherited: this.inherited, at: place, apart: true, uses },
      this.unread,
    );
    if (!read.ok) return read;
    const { drawn } = read;
    // A slide that could not be read may still say that it is not shown.
    const notShown = drawn === null ? await isNotShown(this.file, slide) : slide.unshown || drawn.notShown;
    if (typeof notShown !== "boolean") return notShown;
    const items: EnvelopeRead[] = [];
    if (notShown) items.push({ item: "hidden-slide", place: null, at: place, ...nothing, text: null });
    for (const shape of drawn?.hidden ?? [])
      items.push({ item: "hidden-shape", place: null, at: shapePlace(slide, shape), ...nothing, text: null });
    this.keepItems(items);
    if (drawn === null) return null;
    this.at.set(slide, drawn.at);
    if (number !== null && drawn.shapes !== null) this.shapes.set(number, drawn.shapes);
    return this.keepLinks(part, drawn.links);
  }

  /** Reads of a slide no more than how many shapes it has and where it draws the parts it owns. */
  async counted(slide: Slide): Promise<Refused> {
    if (this.at.has(slide)) return null;
    const { part, place, number } = slide;
    const uses = this.deck.byPart.get(part) ?? [];
    const read = await readDrawn(this.file, part, { inherited: this.inherited, at: place, apart: true, uses }, []);
    if (!read.ok) return read;
    const { drawn } = read;
    if (drawn === null) return null;
    this.owned.set(slide, new Map([...drawn.at].filter(([id]) => this.owns(slide, id))));
    if (number !== null && drawn.shapes !== null) this.shapes.set(number, drawn.shapes);
    return null;
  }
  // The shapes at which slides of another stretch draw the parts they own, by the relationship each is drawn by.
  private readonly owned = new Map<Slide, ReadonlyMap<string, number | null>>();
  private readonly owning = new Map<Slide, Set<string>>();
  private owns(slide: Slide, id: string): boolean {
    if (this.owning.size === 0)
      for (const { slide, id } of this.deck.owners.values()) {
        const ids = this.owning.get(slide) ?? new Set();
        if (id !== null) ids.add(id);
        this.owning.set(slide, ids);
      }
    return this.owning.get(slide)?.has(id) === true;
  }

  /** Reads what the links made go to of the slides that were not read. */
  async targets(): Promise<Refused> {
    for (const [part, made] of this.links) {
      const byId = new Map(this.related(part).map((r) => [r.id, r]));
      for (const id of new Set(made.map((l) => l.id))) {
        const r = byId.get(id);
        const target = r === undefined || r.external ? null : this.deck.targetOf(part, r);
        const owner = target === null ? undefined : this.deck.owners.get(target);
        const no = owner === undefined || this.owned.has(owner.slide) ? null : await this.counted(owner.slide);
        if (no !== null) return no;
      }
    }
    return null;
  }

  async notes(side: SidePart): Promise<Refused> {
    const at = side.slides[0]?.place ?? null;
    const read = await readDrawn(this.file, side.part, { inherited: this.inherited, at, apart: false }, this.unread);
    if (!read.ok) return read;
    if (read.drawn === null) return null;
    const {
      said: { text },
      links,
    } = read.drawn;
    const no = await this.keepLinks(side.part, links);
    if (no !== null || !isVisible(text)) return no;
    const { ref } = notesPlace(side);
    const item = "speaker-note";
    const place = { kind: "envelope", ref, item, part: side.part, at: anchorOf(side), name: null, n: 0 } as const;
    this.keepItems([{ item, place, at: onlySlide(side)?.place ?? null, ...nothing, text }]);
    return null;
  }

  async master(part: PartName): Promise<Refused> {
    const read = await readDrawn(this.file, part, { inherited: this.inherited, at: null, apart: false }, this.unread);
    if (!read.ok) return read;
    return this.keepLinks(part, read.drawn?.links ?? []);
  }

  /** Reads a chart or a diagram for what of it is not read: its words are the text's. */
  async graphic(part: PartName): Promise<Refused> {
    const lost: Unread[] = [];
    const read = await readGraphic(this.file, part, lost);
    if (!read.ok) return read;
    const at = this.deck.owners.get(part)?.slide.place ?? null;
    for (const u of lost) this.unread.push({ ...u, at });
    return null;
  }

  // The authors comments name, and how many of the comments of each part name each.
  private readonly asked = new Set<string>();
  private readonly named: { readonly side: SidePart; readonly by: ReadonlyMap<string, number> }[] = [];

  /** Reads the comments of a part, whose authors are named as the part names them until they are read. */
  async comments(side: SidePart): Promise<Refused> {
    const read = await readComments(this.file, side, this.unread);
    if (!read.ok) return read;
    const no = await this.keepLinks(side.part, read.links);
    if (no !== null) return no;
    const on = { at: onlySlide(side)?.place ?? null, initials: null };
    const by = new Map<string, number>();
    const items = read.comments.map(({ author, date, text }, n): EnvelopeRead => {
      const { ref } = commentPlace(side, n);
      const item = "comment";
      const place = { kind: "envelope", ref, item, part: side.part, at: anchorOf(side), name: null, n } as const;
      if (author !== null) by.set(author, (by.get(author) ?? 0) + 1);
      return { item, place, ...on, author, date, text };
    });
    this.keepItems(items);
    for (const author of by.keys()) this.asked.add(author);
    this.named.push({ side, by });
    return null;
  }

  /** Reads who made the comments. What of the authors' own part is not read is stated where `states`, since every stretch
   * of the comments asks for it. */
  async authors(states: boolean): Promise<Refused> {
    if (this.asked.size === 0) return null;
    const lost: Unread[] = [];
    const who = await readAuthors(this.file, this.deck.authors, this.asked, lost);
    if (!who.ok) return who;
    if (states) addTo(this.unread, ofNoText(lost, []));
    for (const [i, item] of this.envelope.entries()) {
      if (item.item !== "comment" || item.author === null) continue;
      const author = who.authors.get(item.author);
      this.envelope[i] = { ...item, author: author?.name ?? null, initials: author?.initials ?? null };
    }
    // Where the authors' own part was not read whole or is not there, that is what is stated.
    // canon:8ghvb1 — Undetermined is a first-class answer
    if (this.deck.authorsAbsent || lost.length > 0) return null;
    for (const { side, by } of this.named) {
      let count = 0;
      for (const [id, n] of by) if (!who.authors.has(id)) count += n;
      const at = side.slides[0]?.place ?? null;
      // The comments are listed all the same, their author alone being unknown.
      if (count > 0) this.unread.push(unread("part-malformed", false, { part: side.part, at, count, misses: [] }));
    }
    return null;
  }

  /** The shape of a slide a relationship is first used at, or null. */
  shapeAt(slide: Slide, id: string | null): number | null {
    return (id === null ? undefined : (this.at.get(slide) ?? this.owned.get(slide))?.get(id)) ?? null;
  }

  /** The links of the deck's slides in order, then of its notes, masters, comments and other parts. A link made at
   * several places is one link at each; an address no markup uses is still its part's. `parts` are those asked for, null
   * for all. */
  // canon:2c79mb — Every link is put in one of four partitions
  linksMade(parts: ReadonlySet<string> | null): DocumentLink[] {
    const { deck } = this;
    const slides = new Map<string, Slide>(deck.slides.map((s) => [s.part, s]));
    const places = new Map<string, Extent>(deck.slides.map((s) => [s.part, s.place]));
    for (const side of deck.notes) places.set(side.part, notesPlace(side));
    for (const part of deck.masters) places.set(part, masterPlace(part));
    for (const side of deck.comments) {
      const slide = onlySlide(side);
      if (slide !== null) places.set(side.part, slide.place);
    }
    for (const [part, { slide, id }] of deck.owners) places.set(part, shapePlace(slide, this.shapeAt(slide, id)));

    const links: DocumentLink[] = [];
    for (const part of new Set<string>([...places.keys(), ...this.links.keys(), ...deck.byPart.keys()])) {
      if (parts?.has(part) === false) continue;
      const slide = slides.get(part);
      const fromAt = (shape: number | null): Extent | null =>
        slide === undefined ? (places.get(part) ?? null) : shapePlace(slide, shape);
      const relationships = this.related(part);
      const byId = new Map(relationships.map((r) => [r.id, r]));
      const linked = new Set<string>();
      for (const { id, shape } of this.links.get(part) ?? []) {
        const from = fromAt(shape);
        const r = byId.get(id);
        linked.add(id);
        if (r !== undefined)
          links.push(r.external ? outsideLink(r.target, from) : this.inside(part, r, slides, places, from));
        // Where the part's relationships were not read, that is what is stated, and not that this one is missing.
        else if (!deck.unrelated.has(part) && !this.unrelated.has(part))
          links.push({ partition: "undetermined", why: "target-absent", target: id, from });
      }
      for (const r of relationships)
        if (r.external && !(r.id !== null && linked.has(r.id)))
          links.push(outsideLink(r.target, fromAt(slide === undefined ? null : this.shapeAt(slide, r.id))));
    }
    return links;
  }

  /** A link to a part of the package. */
  private inside(
    part: string,
    r: Relationship,
    slides: ReadonlyMap<string, Slide>,
    places: ReadonlyMap<string, Extent>,
    from: Extent | null,
  ): DocumentLink {
    const toSlide = kindOf(r) === "slide";
    const target = this.deck.targetOf(part, r);
    if (target !== null && (!toSlide || slides.has(target)))
      return { partition: "anchor", name: r.target, to: places.get(target) ?? null, from };
    return { partition: "undetermined", why: toSlide ? "place-absent" : "target-absent", target: r.target, from };
  }
}

/** Reads what a deck holds beside its text: all of it at once where that can be held, else a stretch of its parts at a
 * time, and then what is told of the whole. `stretch` is null, or the number of the part the stretch begins with. */
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
// canon:vkfdk1 — What the envelope adds
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export async function readStructure(
  file: OfficeFile,
  deck: Deck,
  stated: Stated,
  inherited: Inherited,
  stretch: CursorState,
): Promise<StructureStretch | DocumentStructure | DocumentRefusal> {
  const { slides, notes, comments, masters, graphics } = deck;
  type Read = (beside: Beside) => Promise<Refused>;
  const parts: readonly { readonly part: PartName; readonly read: Read }[] = [
    ...slides.map((slide) => ({ part: slide.part, read: (b: Beside) => b.slide(slide) })),
    ...notes.map((side) => ({ part: side.part, read: (b: Beside) => b.notes(side) })),
    ...comments.map((side) => ({ part: side.part, read: (b: Beside) => b.comments(side) })),
    ...masters.map((part) => ({ part, read: (b: Beside) => b.master(part) })),
    ...graphics.map((part) => ({ part, read: (b: Beside) => b.graphic(part) })),
  ];
  const commented = slides.length + notes.length;
  /** Reads the parts from the `from`th on, while they can be held, and gives where the rest begin. */
  const readFrom = async (from: number) => {
    const beside = new Beside(file, deck, inherited, SHARE);
    let next = from;
    // The words of a part are no more than its bytes, so one that has room for them is read beside what is kept.
    const fits = ({ part }: { readonly part: PartName }): boolean =>
      beside.kept.filled + (SHARE * bytesUnpacked(file, part)) / readBounds.office.decoded_chars.standard <= 1;
    for (const part of parts.slice(from)) {
      if (next > from && !fits(part)) break;
      next++;
      const no = await part.read(beside);
      if (no !== null) return no;
    }
    const no = await beside.authors(from <= commented);
    return no ?? { ok: true as const, beside, next };
  };

  let whole: Beside | null = null;
  let told: ReadonlySet<string> | null = null;
  const from = stretch ?? 0;
  if (!isCount(from) || from > parts.length) return refused("cursor-differs");
  if (stretch === null || from < parts.length) {
    const read = await readFrom(from);
    if (!read.ok) return read;
    const { beside, next } = read;
    if (stretch === null && next === parts.length && beside.kept.refusal === null) whole = beside;
    else {
      const no = await beside.targets();
      if (no !== null) return no;
      const links = beside.linksMade(new Set(parts.slice(from, next).map((p) => p.part)));
      return { ok: true, lists: { links, envelope: beside.envelope, unread: beside.unread }, next };
    }
  }
  if (whole === null) {
    // The parts are told of by their stretches; what each slide is counted for is of the whole.
    whole = new Beside(file, deck, inherited, 1);
    for (const slide of slides) {
      const no = await whole.counted(slide);
      if (no !== null) return no;
    }
    const own = new Set<string>(parts.map((p) => p.part));
    told = new Set([...deck.owners.keys(), ...deck.byPart.keys()].filter((part) => !own.has(part)));
  }
  const beside = whole;
  // A layout, or another part whose text is not the deck's, may be the one of very many links.
  for (const part of deck.many.keys()) {
    if (parts.some((p) => p.part === part)) continue;
    const no = await beside.keepLinks(part, []);
    if (no !== null) return no;
  }

  const active = await activeParts(file, deck.relationships, "ppt/");
  if (!active.ok) return active;
  const embedded = active.active.flatMap((a) => (a.kind === "object" || a.kind === "embedded-file" ? [a.part] : []));
  const files = await embeddedLinks(file, embedded, (part) => {
    const owner = deck.owners.get(part as PartName);
    return owner === undefined ? null : shapePlace(owner.slide, beside.shapeAt(owner.slide, owner.id));
  });
  if (!files.ok) return files;

  const media = await containerImages(file.source, file.container, "ppt/media/", IMAGE_TYPES);
  if (media.why?.code === "media-part-unreadable" && media.why.cause === "source-unreadable") return sourceUnreadable;
  return {
    ok: true,
    facts: {
      container: "presentation",
      pages: null,
      pageBoxes: null,
      paragraphs: null,
      // canon:2j973e — A container's extents have three states, and are never zero
      slides: deck.length,
      shapes: beside.shapes,
      tables: null,
      sheets: null,
      // An image is a part by its hash, so a list without the images would refuse a true citation of one.
      parts: media.images === null ? null : [...partNames(file), ...media.images.map((image) => image.part)],
      pageImages: null,
    },
    tables: null,
    named: [],
    images: media.images,
    imagesWhy: media.why,
    links: [...beside.linksMade(told), ...files.links],
    properties: stated.properties,
    envelope: beside.envelope,
    active: active.active,
    unread: [
      ...deck.unread,
      ...linksUnread(deck.relationships),
      ...(stated.unread === null ? [] : [stated.unread]),
      ...beside.unread,
    ],
  };
}
