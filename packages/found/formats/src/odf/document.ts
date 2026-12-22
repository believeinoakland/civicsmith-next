// An OpenDocument text or deck opened. Its whole text is in one part, `content.xml`, so the units and the structure come
// of one reading of it and of the master pages in `styles.xml`, made when first asked for and kept.

import type {
  DocParaExtent,
  DocumentFacts,
  EnvelopeExtent,
  Extent,
  SlideShapeExtent,
} from "@civicsmith/found-passages";
import type {
  DocumentLink,
  DocumentRefusal,
  DocumentStructure,
  EnvelopeRead,
  TableRead,
  Unread,
} from "../../contract.ts";
import { outsideLink } from "../office/links.ts";
import { bytesInFile, Gathered, hasPart, textOver } from "../office/parts.ts";
import { titleOf } from "../office/properties.ts";
import type { OfficeFile, OfficeReader, Section } from "../reader.ts";
import { type Element, isVisible, PartPlaces, paraPlace, unread, unreadOf } from "../units.ts";
import type { Changes } from "./changes.ts";
import { readChart } from "./chart.ts";
import { type MasterPiece, Masters } from "./master.ts";
import {
  activeOf,
  embeddedOf,
  encrypted,
  type Manifest,
  META_PART,
  memberLinks,
  objectsOf,
  picturesOf,
  readManifest,
  readMeta,
  STYLES_PART,
  walkPart,
  walkSidePart,
} from "./package.ts";
import { Acts, leadsOut, type Made, type Missed, memberOf, type Piece, type Signed, type Walk } from "./walk.ts";

/** A walk of `content.xml`, as both formats' readers give one. */
export interface Body extends Walk {
  readonly found: boolean;
  readonly links: readonly Made[];
  readonly missed: readonly Missed[];
  readonly objects: ReadonlyMap<string, () => Extent | null>;
}

/** The place each piece outside the body is cited by, given in the order they are named. */
export class Places {
  private readonly names = new PartPlaces();
  private readonly given = new Map<Piece, Extent>();
  private readonly wordless = new Map<Piece, Extent>();
  /** Gives a piece its place under `name`, where it shows something. */
  give(piece: Piece, name: string): void {
    if (isVisible(piece.text)) this.given.set(piece, this.name(piece.part, name));
  }
  /** A place under `name` for text that is no piece's. */
  name(part: string, name: string): Extent {
    // A citation's address holds a name without the white space around it, so two names told apart by that alone are one.
    return this.names.place(part, name.trim());
  }
  of(piece: Piece): Extent | null {
    return this.given.get(piece) ?? null;
  }
  /** Where a piece stands: its place, and for one that shows no words, and so is no unit, one of its name. Asked once
   * every piece has been given its place. */
  at(piece: MasterPiece): Extent {
    const place = this.of(piece) ?? this.wordless.get(piece) ?? this.name(piece.part, piece.name);
    if (!this.given.has(piece)) this.wordless.set(piece, place);
    return place;
  }
  /** A piece as an element, none for one with no place. */
  element(piece: Piece, more: Pick<Element, "anchor" | "hidden"> = {}): readonly Element[] {
    const place = this.given.get(piece);
    return place === undefined ? [] : [{ kind: piece.kind, place, text: piece.text, ...more }];
  }
}

/** What a format's reader makes of its walked body: its text, body first, and what it holds beside it. */
export type BodyRead = {
  readonly body: readonly Element[];
  /** The pieces outside the body, the master pages' among them, in the order they are given. */
  readonly beside: readonly Element[];
  readonly paragraphs?: number;
  readonly facts: Pick<DocumentFacts, "container" | "paragraphs" | "slides" | "shapes" | "tables">;
  readonly tables: readonly TableRead[] | null;
  /** Whether what stands at this place is not shown. */
  hides(at: Extent | null): boolean;
  readonly envelope: readonly EnvelopeRead[];
  /** The place a name within the document stands for, `null` for one of a kind no place is known for, `undefined` where
   * the document holds nothing of the name. */
  named(fragment: string): Extent | null | undefined;
};

/** A format's own half of the reading. */
export type Kind<B extends Body> = {
  /** Whether its master pages are a deck's. */
  readonly deck: boolean;
  walk(part: string, gathered: Gathered, placeOf: (piece: Piece) => Extent | null): B;
  read(body: B, masters: Masters | null, places: Places): BodyRead;
};

type Loaded = {
  readonly ok: true;
  readonly read: BodyRead;
  readonly body: Body;
  readonly masters: Masters | null;
  /** The words of the charts drawn in it. */
  readonly charts: readonly Element[];
  /** The place each object is drawn at, by its member's name. */
  readonly drawn: ReadonlyMap<string, () => Extent | null>;
  /** Why the master pages were not read, or null. */
  readonly lost: Unread | null;
  /** What of the body, and of the master pages, was not read. */
  readonly unread: readonly [readonly Unread[], readonly Unread[]];
};

/** The reader of an OpenDocument format. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:cbrvsx — Office and OpenDocument containers
export const opensOdf =
  <B extends Body>(kind: Kind<B>): OfficeReader =>
  async (file) => {
    const over = textOver(file, (n) => n === file.mainPart || n === STYLES_PART || n === META_PART);
    if (over !== null) return over;
    const gathered = new Gathered();
    const manifest = await readManifest(file, gathered);
    if ("code" in manifest) return manifest;
    const locked = encrypted(manifest, file.mainPart);
    if (locked !== null) return locked;
    const meta = await readMeta(file, manifest, gathered);
    if ("code" in meta) return meta;

    let loading: Promise<Loaded | DocumentRefusal> | null = null;
    const loaded = async (): Promise<Loaded | DocumentRefusal> => {
      const mine = loading ?? load(file, kind, manifest);
      loading = mine;
      const answer = await mine;
      // A source that did not give its bytes may give them when asked again.
      if (!answer.ok && answer.code === "source-unreadable" && loading === mine) loading = null;
      return answer;
    };
    const section = (part: string, of: (l: Loaded) => Awaited<ReturnType<Section["read"]>>): Section => ({
      bytes: bytesInFile(file, part),
      read: async () => {
        const l = await loaded();
        return l.ok ? of(l) : l;
      },
    });
    return {
      ok: true,
      title: titleOf(meta.properties?.title ?? null),
      sections: [
        section(file.mainPart, ({ read, unread: [body] }) => ({
          ok: true,
          elements: read.body,
          unread: body,
          ...(read.paragraphs === undefined ? {} : { paragraphs: read.paragraphs }),
        })),
        section(STYLES_PART, ({ read, charts, unread: [, masters] }) => ({
          ok: true,
          elements: [...read.beside, ...charts],
          unread: masters,
        })),
      ],
      unread: [],
      structure: async (): Promise<DocumentStructure | DocumentRefusal> => {
        const l = await loaded();
        if (!l.ok) return l;
        const { read, body, masters, drawn } = l;
        const objects = objectsOf(file, drawn.keys());
        const fonts = new Set([...body.acts.fonts, ...(masters?.acts.fonts ?? [])]);
        const embedded = await embeddedOf(file, manifest, fonts, (part) => {
          const object = objects.of(part.startsWith("ObjectReplacements/") ? part.slice(19) : part);
          return object === null ? null : (drawn.get(object)?.() ?? null);
        });
        if (!embedded.ok) return embedded;
        const pictures = await picturesOf(file);
        if ("code" in pictures) return pictures;
        const made = [...body.links, ...(masters?.links ?? [])];
        // A link to a file of the package is that file, by its hash; one that is embedded besides is listed once.
        const named = made.map((m) => memberNamed(file, m.href));
        const members = new Set(named.flatMap((n) => (n === null ? [] : [n])));
        const others = await memberLinks(
          file,
          manifest,
          [...members].filter((n) => !embedded.links.has(n)),
          () => null,
        );
        if (!others.ok) return others;
        const memberLink = (n: string | null | undefined): DocumentLink | undefined =>
          typeof n === "string" ? (embedded.links.get(n) ?? others.links.get(n)) : undefined;
        return {
          ok: true,
          facts: {
            ...read.facts,
            pages: null,
            pageBoxes: null,
            sheets: null,
            parts: pictures.parts,
            pageImages: null,
          },
          tables: read.tables,
          named: [],
          images: pictures.images,
          imagesWhy: pictures.imagesWhy,
          links: [
            ...made.map((m, i) => {
              const file = memberLink(named[i]);
              return file === undefined ? linkOf(m, read.named) : { ...file, from: m.from() };
            }),
            ...[...embedded.links].flatMap(([n, link]) => (link.from === null && members.has(n) ? [] : [link])),
          ],
          properties: meta.properties,
          envelope: [...read.envelope, ...(masters === null ? [] : envelopeOf(masters))],
          active: activeOf(
            file,
            objects,
            [body.acts, ...(masters === null ? [] : [masters.acts]), ...(meta.acts instanceof Acts ? [meta.acts] : [])],
            [l.lost, meta.acts].flatMap((u) => (u === null || u instanceof Acts ? [] : [u])),
          ),
          unread: [...l.unread.flat(), ...manifest.unread, ...meta.unread],
        };
      },
    };
  };

// The place each object is first drawn at, by its member's name, however each drawing spells it. An address that leads
// out of the package names no member.
function placesOf(body: Body, masters: Masters | null, places: Places): ReadonlyMap<string, () => Extent | null> {
  const drawn = new Map<string, () => Extent | null>();
  const draws = (href: string, at: () => Extent | null): void => {
    const name = memberOf(href).replace(/\/+$/, "");
    if (!leadsOut(href) && !drawn.has(name)) drawn.set(name, at);
  };
  for (const [href, at] of body.objects) draws(href, at);
  for (const [href, piece] of masters?.objects ?? []) draws(href, () => places.at(piece));
  return drawn;
}

async function load<B extends Body>(
  file: OfficeFile,
  kind: Kind<B>,
  manifest: Manifest,
): Promise<Loaded | DocumentRefusal> {
  const gathered = new Gathered();
  const places = new Places();
  const placeOf = (piece: Piece): Extent | null => places.of(piece);
  const body = kind.walk(file.mainPart, gathered, placeOf);
  const walked = await walkPart(file, file.mainPart, body, gathered);
  if (!walked.ok) return walked;
  // A part that holds no text body is not what the format allows, and never a document that is empty.
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  if (!body.found) return { ok: false, code: "part-malformed", part: file.mainPart, detail: null };

  const besides: Unread[] = [];
  let masters: Masters | null = null;
  let lost: Unread | null = null;
  const locked = encrypted(manifest, STYLES_PART);
  if (hasPart(file, STYLES_PART) && locked !== null) {
    lost = unreadOf(locked, STYLES_PART);
    besides.push(lost);
  } else if (hasPart(file, STYLES_PART)) {
    const walk = new Masters(STYLES_PART, gathered, kind.deck, placeOf);
    const answer = await walkSidePart(file, STYLES_PART, walk, gathered, besides);
    if (typeof answer !== "boolean") return answer;
    if (answer && !walk.found) besides.push(unread("part-malformed", { part: STYLES_PART }));
    if (answer && walk.found) masters = walk;
    else lost = besides.at(-1) ?? null;
  }
  const read = kind.read(body, masters, places);
  for (const missed of masters?.missed ?? [])
    besides.push(unread(missed.code, { part: STYLES_PART, at: places.at(missed.in) }));
  const drawn = placesOf(body, masters, places);
  const objects = objectsOf(file, drawn.keys());
  const unopened: Unread[] = [];
  const charts: Element[] = [];
  for (const [name, part] of objects.parts) {
    const at = drawn.get(name)?.() ?? null;
    const lost: Unread[] = [];
    const locked = encrypted(manifest, part);
    if (locked !== null) lost.push(unreadOf(locked, part));
    else if (!hasPart(file, part)) lost.push(unread("part-unreadable", { part, detail: "part-absent" }));
    // An object kept as one member is another program's own.
    else if (part === name) lost.push(unread("part-not-opened", { part }));
    else {
      const chart = await readChart(file, part, lost);
      if (!chart.ok) return chart;
      if (chart.text !== null)
        charts.push({
          kind: "graphic-text",
          place: new PartPlaces().place(part, null),
          text: chart.text,
          anchor: at,
          hidden: read.hides(at),
        });
    }
    for (const u of lost) unopened.push({ ...u, at });
  }
  return {
    ok: true,
    read,
    body,
    masters,
    charts,
    drawn,
    lost,
    unread: [
      [...walked.unread, ...body.missed.map((m) => unread(m.code, { part: body.part, at: m.at() })), ...unopened],
      besides,
    ],
  };
}

// ---- links ----

/** A link by its partition: one within the document names a place it holds, and one naming none it holds is not
 * resolved. */
// canon:2c79mb — Every link is put in one of four partitions
function linkOf(made: Made, named: BodyRead["named"]): DocumentLink {
  const { href } = made;
  const from = made.from();
  if (!href.trimStart().startsWith("#")) return outsideLink(href, from);
  const name = href.trimStart().slice(1);
  let to = named(name);
  if (to === undefined && name.includes("%")) to = named(spelled(name));
  return to === undefined
    ? { partition: "undetermined", why: "place-absent", target: href, from }
    : { partition: "anchor", name, to, from };
}

/** The file of the package an address names, or null: one with no scheme, as written or with its characters spelled out,
 * and without what names a place in the file. */
function memberNamed(file: OfficeFile, href: string): string | null {
  if (leadsOut(href) || href.trimStart().startsWith("#")) return null;
  const whole = [href, spelled(href)];
  const names = [...whole, ...whole.map((h) => h.replace(/#[\s\S]*$/, ""))].map(memberOf);
  return names.find((n) => n !== "" && !n.endsWith("/") && hasPart(file, n)) ?? null;
}

const spelled = (name: string): string => {
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
};

// ---- the envelope ----

/** Numbers the envelope's items: each by its kind, its part and what it is anchored at, from zero among those alike. */
// canon:vkfdk1 — What the envelope adds
export class Envelope {
  readonly items: EnvelopeRead[] = [];
  private readonly alike = new Map<string, number>();
  private readonly part: string;
  constructor(part: string) {
    this.part = part;
  }
  place(item: EnvelopeExtent["item"], at: DocParaExtent | SlideShapeExtent | null): EnvelopeExtent {
    const key = `${item} ${at === null ? "" : at.ref}`;
    const n = this.alike.get(key) ?? 0;
    this.alike.set(key, n + 1);
    const words = item.replace("-", " ");
    return {
      kind: "envelope",
      ref: at === null ? `envelope: ${words}` : `envelope: ${words} at ${at.ref}`,
      item,
      part: this.part,
      at,
      name: null,
      n,
    };
  }
  /** Adds the changes a part tracks and then its comments, each at the paragraph it hangs at. */
  reviews(changes: Changes, comments: readonly Piece[]): void {
    const at = ({ para }: Piece): DocParaExtent | null => (para === null ? null : paraPlace(para));
    for (const { id, change, deleted } of changes.all)
      this.items.push({
        item: "tracked-change",
        change,
        place: this.place("tracked-change", at(deleted)),
        at: at(deleted),
        ...(deleted.signed ?? nameless),
        text: change === "deletion" ? deleted.text : changes.insertedText(id),
      });
    const written = changes.all.flatMap(({ comment }) =>
      comment === null || !isVisible(comment.text) ? [] : [comment],
    );
    for (const comment of [...comments, ...written])
      this.items.push({
        item: "comment",
        place: this.place("comment", at(comment)),
        at: at(comment),
        ...(comment.signed ?? nameless),
        text: comment.text,
      });
  }
}

const nameless: Signed = { author: null, date: null, initials: null };

/** What the master pages' own headers, footers and text hold of the envelope. */
function envelopeOf({ part, pieces, changes }: Masters): readonly EnvelopeRead[] {
  const envelope = new Envelope(part);
  const written = new Set<Piece>(changes.all.flatMap((c) => (c.comment === null ? [] : [c.comment])));
  envelope.reviews(
    changes,
    pieces.filter((p) => p.kind === "comment" && !written.has(p)),
  );
  return envelope.items;
}
