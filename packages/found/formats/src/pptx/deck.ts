// What a deck is made of, from its directory, its relationships and its declared order, before any slide is read: its
// slides numbered as the deck orders them, the parts beside them, and which slide each hangs on. A slide's file name
// records when it was made and never where it stands, so nothing is numbered by it.

import { normalizePartName, type PartName, type Relationship, relsPartFor } from "@civicsmith/found-formats-container";
import type { Extent, SlideShapeExtent } from "@civicsmith/found-passages";
import type { DocumentRefusal, Unread } from "../../contract.ts";
import { graphicParts } from "../office/graphics.ts";
import {
  Gathered,
  hasPart,
  partNames,
  type Relationships,
  readRelationships,
  resolveTarget,
  sameName,
  scanSidePart,
  sourceOfRels,
} from "../office/parts.ts";
import { oneBranch, type PartReader } from "../office/scan.ts";
import type { OfficeFile } from "../reader.ts";
import { ofNoText, slidePlace, unread } from "../units.ts";

/** A slide: its part, its number in the deck (`null` for one the deck's order does not reach), its place, and whether
 * the deck does not show it: its list says so, or was read whole and leaves the slide out. The slide's own part may say
 * so too. */
export type Slide = {
  readonly part: PartName;
  readonly number: number | null;
  readonly place: Extent;
  readonly unshown: boolean;
};

/** A part that hangs on slides: speaker notes, or a slide's comments. `slides` is empty where none names it. */
export type SidePart = { readonly part: PartName; readonly slides: readonly Slide[] };

/** What a slide leads to through its relationships: the slide, and the relationship of it that leads there. */
export type Owner = { readonly slide: Slide; readonly id: string | null };

export type Deck = {
  /** As the package's parts name them, for what reads the whole package. */
  readonly relationships: Relationships;
  /** The numbered slides in order, then the slides of the package that the order does not reach. */
  readonly slides: readonly Slide[];
  /** The slides the deck declares, those that could not be found included; `null` where it is not known. */
  readonly length: number | null;
  readonly notes: readonly SidePart[];
  readonly comments: readonly SidePart[];
  readonly authors: readonly PartName[];
  /** Whether a list of authors the deck names is not in the package. */
  readonly authorsAbsent: boolean;
  readonly masters: readonly PartName[];
  /** The charts and the diagrams, which are drawn from parts of their own. */
  readonly graphics: readonly PartName[];
  /** What each slide leads to that is none of the parts above, a chart's own workbook included. */
  readonly owners: ReadonlyMap<PartName, Owner>;
  readonly unread: readonly Unread[];
  /** The relationships of each part, by the part's own name; the empty name is the package's. */
  readonly byPart: ReadonlyMap<string, readonly Relationship[]>;
  /** The part that states the relationships of each that has more links than are held at once (`Relationships.many`).
   * */
  readonly many: ReadonlyMap<string, string>;
  /** The parts whose relationships could not be read. */
  readonly unrelated: ReadonlySet<string>;
  /** The part of the package a relationship leads to, or null for one outside it or not there. */
  targetOf(from: string, relationship: Relationship): PartName | null;
};

/** What a relationship is, by its type's last word, which both forms of the standard and Microsoft's later types keep. */
export const kindOf = (r: Relationship): string => r.type?.slice(r.type.lastIndexOf("/") + 1) ?? "";

/** The two ways XML writes false, in an attribute that says whether a slide is shown. */
export const isFalse = (value: string | null): boolean => value === "0" || value === "false";
/** The two ways it writes true. */
export const isTrue = (value: string | null): boolean => value === "1" || value === "true";

/** A shape on a slide, or the slide alone where no shape is named or the slide has no number. */
export const shapePlace = (slide: Slide, shape: number | null): Extent =>
  slide.number === null ? slide.place : slidePlace(slide.number, shape);

/** The one slide a part hangs on, or null where none or several name it. */
export const onlySlide = (side: SidePart): Slide | null => (side.slides.length === 1 ? (side.slides[0] ?? null) : null);

/** A slide's place by its number, or null for none. */
export const numberedPlace = (slide: Slide | null): SlideShapeExtent | null =>
  slide === null || slide.number === null ? null : slidePlace(slide.number);

// A slide with no number is placed by its part, since a number would say where in the deck it stands. The part's text
// boxes are named by the part alone, so the slide's own text is named apart from them.
const slideOf = (part: PartName, number: number | null, unshown: boolean): Slide => ({
  part,
  number,
  place: number === null ? { kind: "doc-part", ref: part, part, element: "slide" } : slidePlace(number),
  unshown,
});

/** Scans a part a deck stands without, as `scanSidePart`, each thing not read stated at the place the part hangs on. */
export async function scanAt(
  file: OfficeFile,
  part: string,
  reader: PartReader,
  at: Extent | null,
  into: Unread[],
  gathered: Gathered,
): Promise<boolean | DocumentRefusal> {
  const found: Unread[] = [];
  const scan = await scanSidePart(file, part, reader, found, gathered);
  for (const u of found) into.push({ ...u, at });
  return scan;
}

type Slot = { readonly id: string | null; readonly hidden: boolean };

/** The deck's list of slides, or null with why where it could not be read whole. A list cut short would number the
 * slides it holds and call the rest no part of the deck, and one that lost an entry would number the later slides
 * wrongly, so neither is taken. */
async function readOrder(
  file: OfficeFile,
): Promise<
  { readonly ok: true; readonly slots: readonly Slot[] | null; readonly unread: readonly Unread[] } | DocumentRefusal
> {
  const slots: Slot[] = [];
  const gathered = new Gathered();
  const list: { is: "none" | "open" | "read" } = { is: "none" };
  // A deck's sections, among its extensions, hold lists of slides under the same names.
  let extensions = 0;
  // A list holds entries and no words: words in it are markup that could not be read as such.
  let words = false;
  const reader = oneBranch({
    open(name, attrs, empty) {
      if (name === "extLst" && !empty) extensions++;
      if (extensions > 0) return;
      if (name === "sldIdLst") list.is = empty ? "read" : "open";
      else if (name === "sldId" && list.is === "open") {
        gathered.object();
        slots.push({ id: attrs.prefixed("id"), hidden: isFalse(attrs.get("show")) });
      }
    },
    close(name) {
      if (name === "extLst" && extensions > 0) extensions--;
      else if (name === "sldIdLst" && extensions === 0 && list.is === "open") list.is = "read";
    },
    text(text) {
      if (list.is === "open" && extensions === 0 && /\S/.test(text)) words = true;
    },
  });
  const found: Unread[] = [];
  const scan = await scanSidePart(file, file.mainPart, reader, found, gathered);
  if (typeof scan !== "boolean") return scan;
  if (!scan)
    return {
      ok: true,
      slots: null,
      unread: ofNoText(found, ["envelope"]).map((u) => ({ ...u, code: "slide-order-unread" })),
    };
  // A tag read as no markup may have been an entry, or what tells the list from a section's.
  const lost = words || found.some((u) => u.code === "tag-over-limit");
  const cut = found.some((u) => u.code === "markup-unterminated");
  if (!lost && (list.is === "read" || (list.is === "none" && !cut)))
    return { ok: true, slots, unread: ofNoText(found, ["envelope"]) };
  return {
    ok: true,
    slots: null,
    unread: [...ofNoText(found, ["envelope"]), unread("slide-order-unread", false, { part: file.mainPart })],
  };
}

const SLIDES = /^ppt\/slides\/[^/]+\.xml$/i;
const NOTES = /^ppt\/notesslides\/[^/]+\.xml$/i;
const COMMENTS = /^ppt\/comments\/[^/]+\.xml$/i;
const AUTHORS = /^ppt\/(?:commentauthors|authors)\.xml$/i;
const MASTERS = /^ppt\/(?:slidemasters|slidelayouts|notesmasters|handoutmasters)\/[^/]+\.xml$/i;
const UNOPENED = /^ppt\/embeddings\/.+$/i;
const MASTER_KINDS = ["slideMaster", "slideLayout", "notesMaster", "handoutMaster"];
const AUTHOR_KINDS = ["commentAuthors", "authors"];
const GRAPHIC_KINDS = ["chart", "chartEx", "chartUserShapes", "diagramData"];
const UNOPENED_KINDS = ["oleObject", "package"];

/** Reads what a deck is made of. Every part is found by the relationship that names it, and by the folder its program
 * keeps such parts in where none does, so text no slide leads to is still read. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export async function readDeck(file: OfficeFile): Promise<({ readonly ok: true } & Deck) | DocumentRefusal> {
  const relationships = await readRelationships(file);
  if ("ok" in relationships) return relationships;
  const order = await readOrder(file);
  if (!order.ok) return order;
  const stated: Unread[] = [...order.unread];

  const names = partNames(file);
  const byName = new Map<string, PartName>();
  for (const name of names) if (!byName.has(sameName(name))) byName.set(sameName(name), name);
  const find = (name: string): PartName | null =>
    hasPart(file, name) ? normalizePartName(name) : (byName.get(sameName(name)) ?? null);
  const byPart = new Map(Array.from(relationships.of, ([from, list]) => [find(from) ?? from, list]));
  const many = new Map(Array.from(relationships.many, ([from, statedIn]) => [find(from) ?? from, statedIn]));
  const unrelated = new Set<string>(
    relationships.unread.map((u) => find(sourceOfRels(u.part)) ?? sourceOfRels(u.part)),
  );
  const relationshipsOf = (part: string): readonly Relationship[] => byPart.get(part) ?? [];
  const targetOf = (from: string, r: Relationship): PartName | null =>
    r.external ? null : find(resolveTarget(from, r.target));

  const named = new Map<string, Set<PartName>>();
  for (const [from, list] of byPart)
    for (const r of list) {
      const target = targetOf(from, r);
      if (target === null) continue;
      const known = named.get(kindOf(r));
      if (known === undefined) named.set(kindOf(r), new Set([target]));
      else known.add(target);
    }
  // A part is one thing alone, whatever else names it, so no text is given twice.
  const taken = new Set<PartName>([file.mainPart]);
  /** The parts of these kinds no other list took, in the package's order. */
  const rest = (kinds: readonly string[], folder: RegExp): PartName[] => {
    const parts = names.filter((n) => !taken.has(n) && (folder.test(n) || kinds.some((k) => named.get(k)?.has(n))));
    for (const part of parts) taken.add(part);
    return parts;
  };

  const slides: Slide[] = [];
  let slots = order.slots;
  const mainRelationships = relationshipsOf(file.mainPart);
  if (slots !== null && slots.length > 0 && mainRelationships.length === 0) {
    const part = relsPartFor(file.mainPart);
    const why = relationships.unread.find((u) => sameName(u.part) === sameName(part))?.code;
    const detail = why ?? (find(part) === null ? "part-absent" : null);
    stated.push(unread("slide-order-unread", false, { part, detail }));
    slots = null;
  }
  const byId = new Map(mainRelationships.map((r) => [r.id, r]));
  slots?.forEach((slot, k) => {
    // A slot counts whether or not its slide is found, so the slides after it keep their numbers.
    const number = k + 1;
    const r = slot.id === null ? undefined : byId.get(slot.id);
    const part = r === undefined ? null : targetOf(file.mainPart, r);
    if (part !== null && !taken.has(part)) {
      taken.add(part);
      slides.push(slideOf(part, number, slot.hidden));
      return;
    }
    const at = slidePlace(number);
    stated.push(
      r === undefined || r.external || part !== null
        ? // A slide the deck lists twice was given the first time, with all that it holds.
          part === null
          ? unread("part-malformed", true, { part: file.mainPart, at, apart: true })
          : unread("part-malformed", false, { part: file.mainPart, at, misses: [] })
        : unread("part-unreadable", true, { part: resolveTarget(file.mainPart, r.target), at, detail: "part-absent" }),
    );
  });
  const unlisted = rest(["slide"], SLIDES);
  // canon:vkfdk1 — What the envelope adds
  const orderRead = slots !== null && slots.length > 0;
  for (const part of unlisted) slides.push(slideOf(part, null, orderRead));
  if (slots?.length === 0 && unlisted.length > 0)
    stated.push(unread("slide-order-unread", false, { part: file.mainPart }));

  /** The parts of one kind that slides name, in the deck's order, then those that none names. */
  const sideParts = (kind: string, folder: RegExp): SidePart[] => {
    const by = new Map<PartName, Slide[]>();
    for (const slide of slides)
      for (const r of relationshipsOf(slide.part)) {
        if (kindOf(r) !== kind || r.external) continue;
        const part = targetOf(slide.part, r);
        if (part === null)
          stated.push(
            unread("part-unreadable", true, {
              part: resolveTarget(slide.part, r.target),
              at: slide.place,
              detail: "part-absent",
            }),
          );
        else if (!taken.has(part)) {
          const known = by.get(part);
          if (known === undefined) by.set(part, [slide]);
          else if (known.at(-1) !== slide) known.push(slide);
        }
      }
    for (const part of by.keys()) taken.add(part);
    return [
      ...Array.from(by, ([part, on]) => ({ part, slides: on })),
      ...rest([kind], folder).map((part) => ({ part, slides: [] })),
    ];
  };
  const notes = sideParts("notesSlide", NOTES);
  const comments = sideParts("comments", COMMENTS);
  const authors = rest(AUTHOR_KINDS, AUTHORS);
  const masters = rest(MASTER_KINDS, MASTERS);

  const owners = new Map<PartName, Owner>();
  const own = (from: string, by: (r: Relationship) => Owner): void => {
    for (const r of relationshipsOf(from)) {
      const part = targetOf(from, r);
      if (part !== null && !taken.has(part) && !owners.has(part)) owners.set(part, by(r));
    }
  };
  for (const slide of slides) own(slide.part, (r) => ({ slide, id: r.id }));
  // What a slide's chart leads to, its workbook, hangs where the chart does.
  for (const [part, owner] of [...owners]) own(part, () => owner);

  const drawn = new Set(graphicParts(file, relationships));
  const graphics = names.filter((n) => drawn.has(n) && !taken.has(n));
  for (const part of graphics) taken.add(part);
  // canon:8ghvb1 — Undetermined is a first-class answer
  for (const part of rest(UNOPENED_KINDS, UNOPENED))
    stated.push(unread("part-not-opened", true, { part, at: owners.get(part)?.slide.place ?? null }));

  // Notes, comments and slides that are not there are stated as their own relationships are followed, above.
  const placeOf = new Map<string, Extent>(slides.map((s) => [s.part, s.place]));
  const absent = new Set<PartName>();
  let authorsAbsent = false;
  for (const [from, list] of byPart)
    for (const r of list) {
      const kind = kindOf(r);
      const isAuthors = AUTHOR_KINDS.includes(kind);
      if (r.external || !(isAuthors || [...MASTER_KINDS, ...GRAPHIC_KINDS, ...UNOPENED_KINDS].includes(kind))) continue;
      if (targetOf(from, r) !== null) continue;
      if (isAuthors) authorsAbsent = true;
      const part = resolveTarget(from, r.target);
      if (absent.has(part)) continue;
      absent.add(part);
      stated.push(
        unread("part-unreadable", !isAuthors, {
          part,
          at: placeOf.get(from) ?? null,
          detail: "part-absent",
          // The comments are listed all the same, their authors alone being unknown.
          ...(isAuthors ? { misses: [] } : {}),
        }),
      );
    }

  return {
    ok: true,
    relationships,
    slides,
    length: slots === null || !orderRead ? null : slots.length,
    notes,
    comments,
    authors,
    authorsAbsent,
    masters,
    graphics,
    owners,
    unread: stated,
    byPart,
    many,
    unrelated,
    targetOf,
  };
}
