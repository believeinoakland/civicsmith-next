// What a deck holds beside its text: its slides and their shapes, its images, its links, what it states of itself, its
// envelope and what of it can act.

import { containerImages, type PartName } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import type {
  DocumentLink,
  DocumentProperties,
  DocumentRefusal,
  DocumentStructure,
  EnvelopeRead,
  Unread,
} from "../../contract.ts";
import { activeParts } from "../office/active.ts";
import { embeddedLinks, outsideLink } from "../office/links.ts";
import { Gathered, linksUnread, partNames } from "../office/parts.ts";
import type { OfficeFile } from "../reader.ts";
import { IMAGE_TYPES } from "../registry.ts";
import { sourceUnreadable } from "../source.ts";
import { isVisible } from "../units.ts";
import { readAuthors, readComments } from "./comments.ts";
import { type Deck, kindOf, onlySlide, type Slide, shapePlace } from "./deck.ts";
import { anchorOf, commentPlace, masterPlace, notesPlace } from "./side.ts";
import { readSlideUses, readWholeText, type SlideUses } from "./slide.ts";

/** What the file states of itself, as the opening read it, and why it could not where it could not. */
export type Stated = { readonly properties: DocumentProperties | null; readonly unread: Unread | null };

type Uses = ReadonlyMap<Slide, SlideUses>;

/** The links made on slides, in the deck's order, then those of its other parts. A link used at several shapes is one
 * link at each; an address no shape uses is still the slide's. */
// canon:2c79mb — Every link is put in one of four partitions
function linksOf(deck: Deck, uses: Uses, gathered: Gathered): DocumentLink[] {
  const links: DocumentLink[] = [];
  const add = (link: DocumentLink): void => {
    gathered.object();
    links.push(link);
  };
  const places = new Map<string, Extent>(deck.slides.map((s) => [s.part, s.place]));
  const slides = new Set<string>(places.keys());
  for (const side of deck.notes) places.set(side.part, notesPlace(side));
  for (const part of deck.masters) places.set(part, masterPlace(part));
  for (const side of deck.comments) {
    const slide = onlySlide(side);
    if (slide !== null) places.set(side.part, slide.place);
  }
  for (const [part, { slide, id }] of deck.owners) places.set(part, shapePlace(slide, shapeAt(uses, slide, id)));

  for (const slide of deck.slides) {
    const relationships = deck.byPart.get(slide.part) ?? [];
    const byId = new Map(relationships.map((r) => [r.id, r]));
    const read = uses.get(slide);
    const linked = new Set<string>();
    for (const { id, shape } of read?.links ?? []) {
      if (gathered.refusal !== null) return links;
      const from = shapePlace(slide, shape);
      const r = byId.get(id);
      if (r === undefined) {
        // Where the slide's relationships were not read, that is what is stated, and not that this one is missing.
        if (!deck.unrelated.has(slide.part)) add({ partition: "undetermined", why: "target-absent", target: id, from });
        continue;
      }
      linked.add(id);
      if (r.external) {
        add(outsideLink(r.target, from));
        continue;
      }
      const target = deck.targetOf(slide.part, r);
      if (target !== null && (slides.has(target) || kindOf(r) !== "slide"))
        add({ partition: "anchor", name: r.target, to: places.get(target) ?? null, from });
      else {
        const why = kindOf(r) === "slide" ? "place-absent" : "target-absent";
        add({ partition: "undetermined", why, target: r.target, from });
      }
    }
    for (const r of relationships)
      if (r.external && !(r.id !== null && linked.has(r.id)))
        add(outsideLink(r.target, shapePlace(slide, shapeAt(uses, slide, r.id))));
  }
  for (const [from, list] of deck.byPart) {
    if (slides.has(from)) continue;
    for (const r of list) if (r.external) add(outsideLink(r.target, places.get(from) ?? null));
  }
  return links;
}

const shapeAt = (uses: Uses, slide: Slide, id: string | null): number | null =>
  (id === null ? undefined : uses.get(slide)?.at.get(id)) ?? null;

/** The deck's envelope: its hidden slides, then its speaker notes and its comments, each beside what it hangs on. */
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
// canon:vkfdk1 — What the envelope adds
async function envelopeOf(
  file: OfficeFile,
  deck: Deck,
  uses: Uses,
  into: Unread[],
  gathered: Gathered,
): Promise<{ readonly ok: true; readonly envelope: readonly EnvelopeRead[] } | DocumentRefusal> {
  const envelope: EnvelopeRead[] = [];
  const nothing = { author: null, date: null, initials: null } as const;
  for (const slide of deck.slides)
    if (slide.listedHidden || uses.get(slide)?.notShown === true)
      envelope.push({ item: "hidden-slide", place: null, at: slide.place, ...nothing, text: null });
  for (const side of deck.notes) {
    const read = await readWholeText(file, side.part, side.slides[0] ?? null, into, gathered);
    if (!read.ok) return read;
    if (!isVisible(read.text)) continue;
    const { ref } = notesPlace(side);
    envelope.push({
      item: "speaker-note",
      place: { kind: "envelope", ref, item: "speaker-note", part: side.part, at: anchorOf(side), name: null, n: 0 },
      at: onlySlide(side)?.place ?? null,
      ...nothing,
      text: read.text,
    });
  }
  if (deck.comments.length === 0) return { ok: true, envelope };
  const who = await readAuthors(file, deck.authors, into, gathered);
  if (!who.ok) return who;
  for (const side of deck.comments) {
    const read = await readComments(file, side, into, gathered);
    if (!read.ok) return read;
    read.comments.forEach((comment, n) => {
      const author = comment.author === null ? undefined : who.authors.get(comment.author);
      const { ref } = commentPlace(side, n);
      envelope.push({
        item: "comment",
        place: { kind: "envelope", ref, item: "comment", part: side.part, at: anchorOf(side), name: null, n },
        at: onlySlide(side)?.place ?? null,
        author: author?.name ?? null,
        date: comment.date,
        initials: author?.initials ?? null,
        text: comment.text,
      });
    });
  }
  return { ok: true, envelope };
}

/** Reads what a deck holds beside its text. */
export async function readStructure(
  file: OfficeFile,
  deck: Deck,
  stated: Stated,
): Promise<DocumentStructure | DocumentRefusal> {
  const gathered = new Gathered();
  const unread: Unread[] = [...linksUnread(deck.relationships)];
  if (stated.unread !== null) unread.push(stated.unread);

  const uses = new Map<Slide, SlideUses>();
  const shapes = new Map<number, number>();
  for (const slide of deck.slides) {
    const read = await readSlideUses(file, deck, slide, unread, gathered);
    if (!read.ok) return read;
    if (read.slide === null) continue;
    uses.set(slide, read.slide);
    if (slide.number !== null && read.slide.shapes !== null) shapes.set(slide.number, read.slide.shapes);
  }
  const links = linksOf(deck, uses, gathered);
  if (gathered.refusal !== null) return gathered.refusal;
  const envelope = await envelopeOf(file, deck, uses, unread, gathered);
  if (!envelope.ok) return envelope;

  const active = await activeParts(file, deck.relationships, "ppt/");
  if (!active.ok) return active;
  const embedded = active.active.flatMap((a) => (a.kind === "object" || a.kind === "embedded-file" ? [a.part] : []));
  const files = await embeddedLinks(file, embedded, (part) => {
    const owner = deck.owners.get(part as PartName);
    return owner === undefined ? null : shapePlace(owner.slide, shapeAt(uses, owner.slide, owner.id));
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
      shapes,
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
    links: [...links, ...files.links],
    properties: stated.properties,
    envelope: envelope.envelope,
    active: active.active,
    unread,
  };
}
