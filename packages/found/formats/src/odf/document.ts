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
import { type Element, isVisible, PartPlaces, unread } from "../units.ts";
import { type MasterPiece, Masters } from "./master.ts";
import {
  activeOf,
  embeddedOf,
  encrypted,
  META_PART,
  objectsOf,
  picturesOf,
  readManifest,
  readMeta,
  STYLES_PART,
  walkPart,
  walkSidePart,
} from "./package.ts";
import { leadsOut, type Made, type Missed, memberOf, type Piece, type Walk } from "./walk.ts";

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
  /** Gives a piece its place under `name`, where it shows something. */
  give(piece: Piece, name: string): void {
    if (isVisible(piece.text)) this.given.set(piece, this.names.place(piece.part, name));
  }
  /** A place under `name` for text that is no piece's. */
  name(part: string, name: string): Extent {
    return this.names.place(part, name);
  }
  of(piece: Piece): Extent | null {
    return this.given.get(piece) ?? null;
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
  read(body: B, masters: readonly MasterPiece[], places: Places): BodyRead;
};

type Loaded = {
  readonly ok: true;
  readonly read: BodyRead;
  readonly body: Body;
  readonly masters: Masters | null;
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
    const locked = encrypted(file, manifest);
    if (locked !== null) return locked;
    const meta = await readMeta(file, gathered);
    if ("code" in meta) return meta;

    let loading: Promise<Loaded | DocumentRefusal> | null = null;
    const loaded = async (): Promise<Loaded | DocumentRefusal> => {
      const mine = loading ?? load(file, kind);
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
        section(STYLES_PART, ({ read, unread: [, masters] }) => ({
          ok: true,
          elements: read.beside,
          unread: masters,
        })),
      ],
      unread: [],
      structure: async (): Promise<DocumentStructure | DocumentRefusal> => {
        const l = await loaded();
        if (!l.ok) return l;
        const { read, body, masters } = l;
        const objects = objectsOf(file, body.objects.keys());
        const drawn = placesOf(body);
        const fonts = new Set([...body.acts.fonts, ...(masters?.acts.fonts ?? [])]);
        const embedded = await embeddedOf(file, manifest, fonts, (part) => {
          const object = objects.of(part.startsWith("ObjectReplacements/") ? part.slice(19) : part);
          return object === null ? null : (drawn.get(object)?.() ?? null);
        });
        if (!embedded.ok) return embedded;
        const pictures = await picturesOf(file);
        if ("code" in pictures) return pictures;
        const acts = new Map([body, ...(masters === null ? [] : [masters])].map((w) => [w.part, w.acts]));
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
            ...[...body.links, ...(masters?.links ?? [])].map((made) => linkOf(made, read.named)),
            ...embedded.links,
          ],
          properties: meta.properties,
          envelope: read.envelope,
          active: activeOf(file, objects, acts, l.lost),
          unread: [...l.unread.flat(), ...manifest.unread, ...meta.unread],
        };
      },
    };
  };

// The place each object is drawn at, by its member's name. An address that leads out of the package names no member.
const placesOf = (body: Body): ReadonlyMap<string, () => Extent | null> =>
  new Map(
    [...body.objects].flatMap(([href, at]) => (leadsOut(href) ? [] : [[memberOf(href).replace(/\/+$/, ""), at]])),
  );

async function load<B extends Body>(file: OfficeFile, kind: Kind<B>): Promise<Loaded | DocumentRefusal> {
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
  if (hasPart(file, STYLES_PART)) {
    const walk = new Masters(STYLES_PART, gathered, kind.deck, placeOf);
    const answer = await walkSidePart(file, STYLES_PART, walk, gathered, besides);
    if (typeof answer !== "boolean") return answer;
    if (answer) masters = walk;
  }
  const read = kind.read(body, masters?.pieces ?? [], places);
  const drawn = placesOf(body);
  const objects = objectsOf(file, drawn.keys());
  const unopened = [...objects.parts].map(([name, part]) => {
    const at = drawn.get(name)?.() ?? null;
    return hasPart(file, part)
      ? unread("part-not-opened", { part, at })
      : unread("part-unreadable", { part, at, detail: "part-absent" });
  });
  return {
    ok: true,
    read,
    body,
    masters,
    lost: masters === null ? (besides[0] ?? null) : null,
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
}
