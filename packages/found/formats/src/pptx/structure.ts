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
import { activeParts } from "../office/active.ts";
import { readGraphic } from "../office/graphics.ts";
import { embeddedLinks, outsideLink } from "../office/links.ts";
import { linksUnread, partNames } from "../office/parts.ts";
import type { OfficeFile } from "../reader.ts";
import { IMAGE_TYPES } from "../registry.ts";
import { sourceUnreadable } from "../source.ts";
import { isVisible, unread } from "../units.ts";
import { readAuthors, readComments } from "./comments.ts";
import { type Deck, kindOf, onlySlide, type SidePart, type Slide, shapePlace } from "./deck.ts";
import type { Inherited } from "./inherited.ts";
import { anchorOf, commentPlace, masterPlace, notesPlace } from "./side.ts";
import { isNotShown, type LinkMade, readDrawn } from "./slide.ts";

/** What the file states of itself, as the opening read it, and why it could not where it could not. */
export type Stated = { readonly properties: DocumentProperties | null; readonly unread: Unread | null };

// The most links, and the most items of the envelope, kept of one deck: each counts for two paragraphs.
const KEPT = Math.floor(readBounds.office.retained_objects.standard / 2);

type Refused = DocumentRefusal | null;

const nothing = { author: null, date: null, initials: null } as const;

/** Reads the parts of a deck that hold what is beside its text: the links made in each, and the envelope. Each part is
 * held to the limits by itself, as the deck's units are, so the two are refused alike; what is kept of all of them
 * together is counted, and a part whose links or items would go over is stated in their place. */
class Beside {
  readonly unread: Unread[] = [];
  readonly envelope: EnvelopeRead[] = [];
  /** The shapes of each slide, by its number, where they were counted. */
  readonly shapes = new Map<number, number>();
  private readonly links = new Map<string, readonly LinkMade[]>();
  private linksKept = 0;
  private readonly at = new Map<Slide, ReadonlyMap<string, number | null>>();
  private readonly file: OfficeFile;
  private readonly deck: Deck;
  private readonly inherited: Inherited;
  constructor(file: OfficeFile, deck: Deck, inherited: Inherited) {
    this.inherited = inherited;
    this.file = file;
    this.deck = deck;
  }

  private keepLinks(part: string, at: Extent | null, made: readonly LinkMade[]): void {
    if (made.length === 0) return;
    if (this.linksKept + made.length > KEPT) {
      this.unread.push(unread("links-unread", { part, at, detail: "over-limit" }));
      return;
    }
    this.linksKept += made.length;
    this.links.set(part, made);
  }

  private keepItems(part: string, at: Extent | null, items: readonly EnvelopeRead[]): void {
    if (this.envelope.length + items.length > KEPT)
      this.unread.push(unread("part-unreadable", { part, at, detail: "over-limit" }));
    else for (const item of items) this.envelope.push(item);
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
    this.keepItems(part, place, items);
    if (drawn === null) return null;
    this.at.set(slide, drawn.at);
    if (number !== null && drawn.shapes !== null) this.shapes.set(number, drawn.shapes);
    this.keepLinks(part, place, drawn.links);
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
    this.keepLinks(side.part, at, links);
    if (!isVisible(text)) return null;
    const { ref } = notesPlace(side);
    const item = "speaker-note";
    const place = { kind: "envelope", ref, item, part: side.part, at: anchorOf(side), name: null, n: 0 } as const;
    this.keepItems(side.part, at, [{ item, place, at: onlySlide(side)?.place ?? null, ...nothing, text }]);
    return null;
  }

  async master(part: PartName): Promise<Refused> {
    const read = await readDrawn(this.file, part, { inherited: this.inherited, at: null, apart: false }, this.unread);
    if (!read.ok) return read;
    this.keepLinks(part, null, read.drawn?.links ?? []);
    return null;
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

  /** Reads every comment, then who made them. */
  async comments(sides: readonly SidePart[]): Promise<Refused> {
    const from = this.envelope.length;
    const asked = new Set<string>();
    // How many comments of each part name each author.
    const named: { readonly side: SidePart; readonly by: ReadonlyMap<string, number> }[] = [];
    for (const side of sides) {
      const at = side.slides[0]?.place ?? null;
      const read = await readComments(this.file, side, this.unread);
      if (!read.ok) return read;
      this.keepLinks(side.part, at, read.links);
      const before = this.envelope.length;
      const on = { at: onlySlide(side)?.place ?? null, initials: null };
      const items = read.comments.map(({ author, date, text }, n): EnvelopeRead => {
        const { ref } = commentPlace(side, n);
        const item = "comment";
        const place = { kind: "envelope", ref, item, part: side.part, at: anchorOf(side), name: null, n } as const;
        return { item, place, ...on, author, date, text };
      });
      this.keepItems(side.part, at, items);
      const by = new Map<string, number>();
      for (const { author } of this.envelope.slice(before))
        if (author !== null) {
          asked.add(author);
          by.set(author, (by.get(author) ?? 0) + 1);
        }
      named.push({ side, by });
    }
    if (asked.size === 0) return null;
    const stated = this.unread.length;
    const who = await readAuthors(this.file, this.deck.authors, asked, this.unread);
    if (!who.ok) return who;
    for (let i = from; i < this.envelope.length; i++) {
      const item = this.envelope[i];
      if (item === undefined || item.author === null) continue;
      const author = who.authors.get(item.author);
      this.envelope[i] = { ...item, author: author?.name ?? null, initials: author?.initials ?? null };
    }
    // Where the authors' own part was not read whole or is not there, that is what is stated.
    // canon:8ghvb1 — Undetermined is a first-class answer
    if (this.deck.authorsAbsent || this.unread.length > stated) return null;
    for (const { side, by } of named) {
      let count = 0;
      for (const [id, n] of by) if (!who.authors.has(id)) count += n;
      const at = side.slides[0]?.place ?? null;
      if (count > 0) this.unread.push(unread("part-malformed", { part: side.part, at, count }));
    }
    return null;
  }

  /** The shape of a slide a relationship is first used at, or null. */
  shapeAt(slide: Slide, id: string | null): number | null {
    return (id === null ? undefined : this.at.get(slide)?.get(id)) ?? null;
  }

  /** The links of the deck's slides in order, then of its notes, masters, comments and other parts. A link made at
   * several places is one link at each; an address no markup uses is still its part's. */
  // canon:2c79mb — Every link is put in one of four partitions
  linksMade(): DocumentLink[] {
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
      const slide = slides.get(part);
      const fromAt = (shape: number | null): Extent | null =>
        slide === undefined ? (places.get(part) ?? null) : shapePlace(slide, shape);
      const relationships = deck.byPart.get(part) ?? [];
      const byId = new Map(relationships.map((r) => [r.id, r]));
      const linked = new Set<string>();
      for (const { id, shape } of this.links.get(part) ?? []) {
        const from = fromAt(shape);
        const r = byId.get(id);
        linked.add(id);
        if (r !== undefined)
          links.push(r.external ? outsideLink(r.target, from) : this.inside(part, r, slides, places, from));
        // Where the part's relationships were not read, that is what is stated, and not that this one is missing.
        else if (!deck.unrelated.has(part))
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

/** Reads what a deck holds beside its text. */
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
// canon:vkfdk1 — What the envelope adds
export async function readStructure(
  file: OfficeFile,
  deck: Deck,
  stated: Stated,
  inherited: Inherited,
): Promise<DocumentStructure | DocumentRefusal> {
  const beside = new Beside(file, deck, inherited);
  for (const u of linksUnread(deck.relationships)) beside.unread.push(u);
  if (stated.unread !== null) beside.unread.push(stated.unread);
  let no: Refused = null;
  for (const slide of deck.slides) if (no === null) no = await beside.slide(slide);
  for (const side of deck.notes) if (no === null) no = await beside.notes(side);
  if (no === null) no = await beside.comments(deck.comments);
  for (const part of deck.masters) if (no === null) no = await beside.master(part);
  for (const part of deck.graphics) if (no === null) no = await beside.graphic(part);
  if (no !== null) return no;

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
    links: [...beside.linksMade(), ...files.links],
    properties: stated.properties,
    envelope: beside.envelope,
    active: active.active,
    unread: [...deck.unread, ...beside.unread],
  };
}
