// An OpenDocument text or deck opened. Its whole text is in one part, `content.xml`, so the units and the structure come
// of one reading of it and of the master pages in `styles.xml`, made when first asked for and kept; a body too long to be
// held is read again for each window of its text.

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
import { type CursorState, isCount } from "../cursor.ts";
import { outsideLink } from "../office/links.ts";
import { bytesInFile, Gathered, hasPart, textOver } from "../office/parts.ts";
import { titleOf } from "../office/properties.ts";
import { stretchFrom } from "../office/stretch.ts";
import { BodyWindow } from "../office/window.ts";
import type { OfficeFile, OfficeReader } from "../reader.ts";
import type { StructureStretch } from "../structure.ts";
import {
  type Element,
  hiddenKept,
  isVisible,
  numbersUnread,
  type ParagraphElement,
  PartPlaces,
  paraPlace,
  refused,
  saying,
  symbolsUnread,
  unread,
  unreadOf,
} from "../units.ts";
import type { Asks, Change, Changes } from "./changes.ts";
import { readObject } from "./chart.ts";
import type { HidingStyles } from "./hidden.ts";
import type { Lists } from "./lists.ts";
import { type MasterPiece, Masters } from "./master.ts";
import {
  activeOf,
  embeddedOf,
  encrypted,
  type Manifest,
  META_PART,
  memberLinks,
  memberNamed,
  objectsOf,
  picturesOf,
  readManifest,
  readMeta,
  STYLES_PART,
  spelled,
  walkPart,
  walkSidePart,
} from "./package.ts";
import {
  Acts,
  type Drawn,
  leadsOut,
  type Made,
  type Missed,
  memberOf,
  type Piece,
  type Signed,
  type Walk,
} from "./walk.ts";

/** What of a body beside its text a walk keeps. A body may hold more than can be kept at once, so it is walked again for
 * each stretch of it: its paragraphs, or a deck's slides, from `from` up to `to` and without it, with all that is named by
 * one of them. A place a link may name is kept by its name wherever it stands; null for all of them. A text declares its
 * tracked changes before the text they are marked in, so the ids of those marked in a stretch are gathered in `marked`
 * by one walk, and are what the next one `asks` for; `unmarked` is of those that no mark places. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export type Reach = {
  readonly from: number;
  readonly to: number;
  readonly names: ReadonlySet<string> | null;
  readonly asks: Asks | null;
  readonly marked: Set<string> | null;
  readonly unmarked: boolean;
};
const ALL: Reach = {
  from: 0,
  to: Number.POSITIVE_INFINITY,
  names: null,
  asks: null,
  marked: null,
  unmarked: false,
};
/** What a change is counted for with its mark and the words between its two. */
export const CHANGE_OBJECTS = 8;
const NONE: Reach = { ...ALL, to: 0, names: new Set(), asks: () => false };

/** What a walk of a body is given: the window its text goes to, the styles its words may rest on besides its own, what it
 * is to keep, and what is told the address of each of its links, kept or not. */
export type Into<E extends Element | ParagraphElement = Element | ParagraphElement> = {
  readonly window: BodyWindow<E>;
  readonly styles: readonly HidingStyles[];
  readonly lists: readonly Lists[];
  readonly reach: Reach;
  linked(href: string): void;
};

/** A walk of `content.xml`, as both formats' readers give one. */
export interface Body extends Walk {
  readonly found: boolean;
  /** How many paragraphs or slides it has come to, by which a reach is counted; and how many changes it has declared. */
  readonly reached: number;
  readonly declared: number;
  readonly links: readonly Made[];
  readonly missed: readonly Missed[];
  readonly objects: ReadonlyMap<string, Drawn>;
}

/** The place each piece outside the body is cited by, given in the order they are named. */
export class Places {
  private readonly names = new PartPlaces();
  private readonly others: Places | null;
  private readonly given = new Map<Piece, Extent>();
  private readonly wordless = new Map<Piece, Extent>();
  /** `others` are the places of the pieces of another part. */
  constructor(others: Places | null = null) {
    this.others = others;
  }
  /** Gives a piece its place under `name`, where it shows something. */
  give(piece: Piece, name: string): void {
    if (isVisible(piece.text)) this.given.set(piece, this.name(piece.part, name));
  }
  /** A place under `name` for text that is no piece's. */
  name(part: string, name: string): Extent {
    // A citation's address holds a name without the white space around it, so two names told apart by that alone are one.
    return this.names.place(part, name.trim());
  }
  /** Takes as given the first `count` pieces of a name, which an earlier stretch gave. */
  begins(part: string, name: string, count: number): void {
    this.names.begins(part, name, count);
  }
  /** How many pieces of a name were given, those taken as given among them. */
  count(part: string, name: string): number {
    return this.names.given(part, name);
  }
  of(piece: Piece): Extent | null {
    return this.given.get(piece) ?? this.others?.of(piece) ?? null;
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
    return place === undefined ? [] : [{ kind: piece.kind, place, ...saying(piece.said), ...more }];
  }
}

/** What a format's reader makes of its walked body beside its own text, which the walk gave its window. */
export type BodyRead = {
  /** The pieces outside the body, the master pages' among them, in the order they are given. */
  readonly beside: readonly Element[];
  readonly paragraphs?: number;
  readonly facts: Pick<DocumentFacts, "container" | "paragraphs" | "slides" | "shapes" | "tables">;
  readonly tables: readonly TableRead[] | null;
  /** How many of the changes asked for it holds. */
  readonly changes: number;
  /** The paragraphs of the body that hide some of their words, as they are stated, and the pieces beside it that do. */
  readonly kept: { readonly body: readonly Unread[]; readonly beside: readonly Element["place"][] };
  /** Whether an object so drawn is not shown. */
  hides(object: Drawn): boolean;
  /** What of it and of the stretches before hangs at no paragraph. */
  readonly after: Before;
  readonly envelope: readonly EnvelopeRead[];
  /** The place a name within the document stands for, `null` for one of a kind no place is known for, `undefined` where
   * the document holds nothing of the name. */
  named(fragment: string): Extent | null | undefined;
};

/** A format's own half of the reading. */
export type Kind<B extends Body> = {
  /** Whether its master pages are a deck's. */
  readonly deck: boolean;
  walk(part: string, gathered: Gathered, placeOf: (piece: Piece) => Extent | null, into: Into): B;
  /** `held` says whether the pieces of the master pages are among those beside the body. `before` is what the stretches
   * before gave of what hangs at no paragraph. */
  read(body: B, masters: Masters | null, places: Places, held: boolean, before: Before): BodyRead;
};
/** How many were given of what hangs at no paragraph: changes and comments, and pieces of each of the names such a one
 * is given (`Kind.read` says which). What hangs at one is all in one stretch. */
export type Before = {
  readonly changes: number;
  readonly comments: number;
  readonly named: readonly [number, number];
};
const NOTHING_BEFORE: Before = { changes: 0, comments: 0, named: [0, 0] };

/** The master pages as they are read: null where there are none or they could not be, and then why; what of them was not
 * read; and the places of their pieces. */
type Mastered = {
  readonly ok: true;
  readonly masters: Masters | null;
  readonly lost: Unread | null;
  readonly besides: readonly Unread[];
  readonly places: Places;
};

type Loaded = {
  readonly ok: true;
  readonly window: BodyWindow<Element | ParagraphElement>;
  readonly read: BodyRead;
  readonly body: Body;
  readonly masters: Masters | null;
  /** The words of the charts drawn in it. */
  readonly charts: readonly Element[];
  /** The place each object is drawn at, by its member's name. */
  readonly drawn: ReadonlyMap<string, Drawn>;
  /** Why the master pages were not read, or null. */
  readonly lost: Unread | null;
  /** What was not read: of the body's part as a whole, which every walk of it tells; of what is kept of it here; and of
   * the master pages. */
  readonly unread: {
    readonly whole: readonly Unread[];
    readonly here: readonly Unread[];
    readonly masters: readonly Unread[];
  };
  /** What is said of their text besides: the numbers not given, and the hidden words given with the rest. */
  readonly said: readonly [readonly Unread[], readonly Unread[]];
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

    // Whether the body holds more beside its text than is held at once, once that is known; and the master pages, which
    // each stretch of such a body rests on.
    let many = false;
    let mastered: Mastered | null = null;
    // The files of the package that links of the body name.
    const named = new Set<string>();
    const linked = (href: string): void => {
      const member = memberNamed(file, href);
      if (member !== null) named.add(member);
    };
    const read = async (from: number): Promise<Loaded | DocumentRefusal> => {
      if (!many) {
        const gathered = new Gathered();
        const answer = await load(file, kind, manifest, { from, reach: ALL, linked, gathered });
        if (answer.ok || gathered.refusal === null) return answer;
        many = true;
      }
      const masters = await mastersOf();
      if (!masters.ok) return masters;
      return load(file, kind, manifest, { from, reach: NONE, linked, gathered: new Gathered(), masters });
    };
    const mastersOf = async (): Promise<Mastered | DocumentRefusal> => {
      if (mastered !== null) return mastered;
      const answer = await loadMasters(file, kind, manifest, new Gathered());
      if (answer.ok) mastered = answer;
      return answer;
    };

    let loading: Promise<Loaded | DocumentRefusal> | null = null;
    const loaded = async (from = 0): Promise<Loaded | DocumentRefusal> => {
      const mine = loading ?? read(from);
      loading = mine;
      const answer = await mine;
      // A source that did not give its bytes may give them when asked again.
      if (!answer.ok && answer.code === "source-unreadable" && loading === mine) loading = null;
      return answer;
    };
    const holds = async (element: number): Promise<boolean> => {
      const l = await loaded(element);
      return !l.ok || l.window.holds(element);
    };
    /** The reading whose window holds this element of the body. */
    const loadedAt = async (element: number): Promise<Loaded | DocumentRefusal> => {
      // One reading is held at a time, so what the last one kept has no name here while the next is made.
      while (!(await holds(element))) loading = null;
      return loaded(element);
    };

    /** What a stretch of a body of very many things holds: those its paragraphs or its slides name, then the changes that
     * no mark places, then what is told once of the whole; and where the next begins, null after the last. */
    const stretchAt = async (at: At): Promise<StretchRead | DocumentRefusal> => {
      const masters = await mastersOf();
      if (!masters.ok) return masters;
      const { is, from, size, changes, before } = at;
      const beside = { from: Number.POSITIVE_INFINITY, linked, masters, before };
      if (is === "whole") {
        const l = await load(file, kind, manifest, { ...beside, reach: NONE, gathered: new Gathered(), held: true });
        return l.ok ? { ok: true, l, next: null } : l;
      }
      const known = await loaded();
      if (!known.ok) return known;
      const all = known.body.declared;
      const read = await stretchFrom<Loaded>(
        from,
        async (to, gathered) => {
          const total = is === "unmarked" ? all : known.body.reached;
          const told = (l: Loaded | DocumentRefusal, walked: { readonly body: Body | null }) => ({
            read: l,
            reached: Math.max(0, ((is === "unmarked" ? walked.body?.declared : walked.body?.reached) ?? 0) - 1),
            total,
          });
          const walked: { body: Body | null } = { body: null };
          const by = (reach: Reach) => load(file, kind, manifest, { ...beside, reach, gathered, walked });
          if (is === "unmarked")
            return told(await by({ ...NONE, asks: (_, k) => k >= from && k < to, unmarked: true }), walked);
          const marked = new Set<string>();
          if (all > 0) {
            const found = await by({ ...NONE, from, to, marked });
            if (!found.ok) return told(found, walked);
            // Each was counted for all its change takes, which the next walk counts.
            for (const id of marked) gathered.release(CHANGE_OBJECTS, id.length);
          }
          return told(await by({ ...NONE, from, to, asks: (id) => id !== null && marked.has(id) }), walked);
        },
        size === 0 ? undefined : from + size,
      );
      if (!read.ok) return read;
      const { read: l, next } = read;
      const given = { changes: changes + l.read.changes, before: l.read.after };
      if (next !== null) return { ok: true, l, next: { is, from: next, size: read.size, ...given } };
      const after = is === "body" && given.changes < all ? "unmarked" : "whole";
      return { ok: true, l, next: { is: after, from: 0, size: 0, ...given } };
    };

    /** The places the names within the document that links go to stand for. */
    const placesNamed = async (made: readonly Made[]): Promise<BodyRead["named"] | DocumentRefusal> => {
      const masters = await mastersOf();
      if (!masters.ok) return masters;
      const names = new Set(
        made.flatMap(({ href }) => {
          const name = within(href);
          return name === null ? [] : [name, spelled(name)].flatMap((n) => [n, n.replace(/\|[a-z]+$/, "")]);
        }),
      );
      if (names.size === 0) return () => undefined;
      const l = await load(file, kind, manifest, {
        from: Number.POSITIVE_INFINITY,
        reach: { ...NONE, names },
        linked,
        gathered: new Gathered(),
        masters,
      });
      return l.ok ? l.read.named : l;
    };

    // The files links name, each made a link once, however many stretches name it.
    const files = new Map<string, DocumentLink>();
    const linksFrom = async (
      made: readonly Made[],
      named: BodyRead["named"],
      known: ReadonlyMap<string, DocumentLink>,
    ): Promise<readonly DocumentLink[] | DocumentRefusal> => {
      const members = made.map((m) => memberNamed(file, m.href));
      const missing = new Set(members.flatMap((n) => (n === null || known.has(n) || files.has(n) ? [] : [n])));
      const others = await memberLinks(file, manifest, [...missing], () => null);
      if (!others.ok) return others;
      for (const [n, link] of others.links) files.set(n, link);
      return made.map((m, i) => {
        const n = members[i] ?? null;
        const link = n === null ? undefined : (known.get(n) ?? files.get(n));
        return link === undefined ? linkOf(m, named) : { ...link, from: m.from() };
      });
    };

    const structureAt = async (
      stretch: CursorState,
    ): Promise<StructureStretch | DocumentStructure | DocumentRefusal> => {
      const first = await loaded();
      if (!first.ok) return first;
      let l = first;
      if (many) {
        const at = atOf(stretch);
        if (at === null) return refused("cursor-differs");
        const read = await stretchAt(at);
        if (!read.ok) return read;
        if (read.next !== null) {
          const { body, read: held, unread } = read.l;
          const to = await placesNamed(body.links);
          if (typeof to !== "function") return to;
          const links = await linksFrom(body.links, to, new Map());
          if ("ok" in links) return links;
          return {
            ok: true,
            lists: {
              tables: held.tables ?? [],
              links,
              envelope: held.envelope,
              active: body.acts.external.map((link) => ({ kind: "external", link })),
              unread: unread.here,
            },
            next: stateOf(read.next),
          };
        }
        l = read.l;
      }
      const { read, body, masters, drawn } = l;
      const objects = objectsOf(file, drawn.keys());
      const fonts = new Set([...body.acts.fonts, ...(masters?.acts.fonts ?? [])]);
      const embedded = await embeddedOf(file, manifest, fonts, (part) => {
        const object = objects.of(part.startsWith("ObjectReplacements/") ? part.slice(19) : part);
        return object === null ? null : (drawn.get(object)?.at() ?? null);
      });
      if (!embedded.ok) return embedded;
      const pictures = await picturesOf(file);
      if ("code" in pictures) return pictures;
      const made = [...body.links, ...(masters?.links ?? [])];
      const to = many ? await placesNamed(made) : read.named;
      if (typeof to !== "function") return to;
      const links = await linksFrom(made, to, embedded.links);
      if ("ok" in links) return links;
      // A link to a file of the package is that file, by its hash; one that is embedded besides is listed once.
      for (const m of masters?.links ?? []) linked(m.href);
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
          ...links,
          ...[...embedded.links].flatMap(([n, link]) => (link.from === null && named.has(n) ? [] : [link])),
        ],
        properties: meta.properties,
        envelope: [...read.envelope, ...(masters === null ? [] : envelopeOf(masters))],
        active: activeOf(
          file,
          objects,
          [body.acts, ...(masters === null ? [] : [masters.acts]), ...(meta.acts instanceof Acts ? [meta.acts] : [])],
          [l.lost, meta.acts].flatMap((u) => (u === null || u instanceof Acts ? [] : [u])),
        ),
        unread: [...everyUnread(l), ...manifest.unread, ...meta.unread],
      };
    };

    return {
      ok: true,
      title: titleOf(meta.properties?.title ?? null),
      sections: [
        {
          bytes: bytesInFile(file, file.mainPart),
          read: async (element) => {
            const l = await loadedAt(element);
            if (!l.ok) return l;
            const { paragraphs } = l.read;
            const { from, count, elements } = l.window;
            return {
              ok: true,
              elements,
              window: { from, count },
              // What was not read of a body of very many things is stated with the stretch it is in.
              unread: many ? l.said[0] : [...l.unread.whole, ...l.unread.here, ...l.said[0]],
              ...(paragraphs === undefined ? {} : { paragraphs }),
            };
          },
        },
        {
          bytes: bytesInFile(file, STYLES_PART),
          read: async (_, stretch) => {
            const l = await loaded();
            if (!l.ok) return l;
            if (!many)
              return {
                ok: true,
                elements: [...l.read.beside, ...l.charts],
                unread: [...l.unread.masters, ...l.said[1]],
              };
            const at = atOf(stretch);
            if (at === null) return refused("cursor-differs");
            const read = await stretchAt(at);
            if (!read.ok) return read;
            const { next } = read;
            const { read: held, charts, unread, said } = read.l;
            if (next === null)
              return { ok: true, elements: [...held.beside, ...charts], unread: [...everyUnread(read.l), ...said[1]] };
            return {
              ok: true,
              elements: held.beside,
              unread: [...unread.here, ...said[1]],
              next: stateOf(next),
            };
          },
        },
      ],
      unread: [],
      structure: structureAt,
    };
  };

/** Where a stretch of a body of very many things begins: which of them it is of, the number of the paragraph, the slide or
 * the change it is from, how many changes the stretches before it gave, and what of them hangs at no paragraph. */
type At = {
  readonly is: "body" | "unmarked" | "whole";
  readonly from: number;
  /** How many it is asked to hold at the most, by how full the one before it was; 0 for the first. */
  readonly size: number;
  readonly changes: number;
  readonly before: Before;
};
type StretchRead = { readonly ok: true; readonly l: Loaded; readonly next: At | null };

const stateOf = ({ is, from, size, changes, before }: At): CursorState => [
  is,
  from,
  size,
  changes,
  before.changes,
  before.comments,
  ...before.named,
];

function atOf(state: CursorState): At | null {
  if (state === null) return { is: "body", from: 0, size: 0, changes: 0, before: NOTHING_BEFORE };
  const [is, ...counts] = Array.isArray(state) ? (state as readonly CursorState[]) : [];
  if (is !== "body" && is !== "unmarked" && is !== "whole") return null;
  if (counts.length !== 7 || !counts.every(isCount)) return null;
  const [from = 0, size = 0, changes = 0, unmarked = 0, comments = 0, first = 0, second = 0] = counts;
  return { is, from, size, changes, before: { changes: unmarked, comments, named: [first, second] } };
}

const everyUnread = ({ unread }: Loaded): readonly Unread[] => [...unread.whole, ...unread.here, ...unread.masters];

// The place each object is first drawn at, by its member's name, however each drawing spells it. An address that leads
// out of the package names no member.
function placesOf(body: Body, masters: Masters | null, places: Places): ReadonlyMap<string, Drawn> {
  const drawn = new Map<string, Drawn>();
  const draws = (href: string, at: Drawn): void => {
    const name = memberOf(href).replace(/\/+$/, "");
    if (!leadsOut(href) && !drawn.has(name)) drawn.set(name, at);
  };
  for (const [href, at] of body.objects) draws(href, at);
  for (const [href, piece] of masters?.objects ?? []) draws(href, { at: () => places.at(piece), cover: null });
  return drawn;
}

/** Reads the master pages. */
async function loadMasters<B extends Body>(
  file: OfficeFile,
  kind: Kind<B>,
  manifest: Manifest,
  gathered: Gathered,
): Promise<Mastered | DocumentRefusal> {
  const besides: Unread[] = [];
  const places = new Places();
  const without = (masters: Masters | null, lost: Unread | null): Mastered => ({
    ok: true,
    masters,
    lost,
    besides,
    places,
  });
  if (!hasPart(file, STYLES_PART)) return without(null, null);
  const locked = encrypted(manifest, STYLES_PART);
  if (locked !== null) {
    besides.push(unreadOf(locked, STYLES_PART));
    return without(null, besides.at(-1) ?? null);
  }
  const walk = new Masters(STYLES_PART, gathered, kind.deck, (piece) => places.of(piece));
  const answer = await walkSidePart(file, STYLES_PART, walk, gathered, besides);
  if (typeof answer !== "boolean") return answer;
  if (answer && !walk.found) besides.push(unread("part-malformed", true, { part: STYLES_PART, apart: true }));
  if (!answer || !walk.found) return without(null, besides.at(-1) ?? null);
  for (const piece of walk.pieces) places.give(piece, piece.name);
  return without(walk, null);
}

/** What a reading of a document is asked for: a window of its text from an element on; what beside it; the master pages
 * where they are known, and whether their pieces are asked for; and `walked` is told of the body's walk as it begins. */
type Asked = {
  readonly from: number;
  readonly reach: Reach;
  linked(href: string): void;
  readonly gathered: Gathered;
  readonly masters?: Mastered;
  readonly held?: boolean;
  readonly before?: Before;
  readonly walked?: { body: Body | null };
};

/** Reads the document, but for its body's text, of which it keeps a window, and as far as it is asked for the rest. */
async function load<B extends Body>(
  file: OfficeFile,
  kind: Kind<B>,
  manifest: Manifest,
  { from, reach, linked, gathered, masters: known, held = known === undefined, before, walked: told }: Asked,
): Promise<Loaded | DocumentRefusal> {
  // The master pages are read first, since the styles that hide the body's words may stand beside them.
  const mastered = known ?? (await loadMasters(file, kind, manifest, gathered));
  if (!mastered.ok) return mastered;
  const { masters, lost } = mastered;
  const besides = [...mastered.besides];
  const places = new Places(mastered.places);
  const window = new BodyWindow<Element | ParagraphElement>(from, gathered);
  const body = kind.walk(file.mainPart, gathered, (piece) => places.of(piece), {
    window,
    styles: masters === null ? [] : [masters.styles],
    lists: masters === null ? [] : [masters.lists],
    reach,
    linked,
  });
  if (told !== undefined) told.body = body;
  const walked = await walkPart(file, file.mainPart, body, gathered);
  if (!walked.ok) return walked;
  // A part that holds no text body is not what the format allows, and never a document that is empty.
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  if (!body.found) return { ok: false, code: "part-malformed", part: file.mainPart, detail: null };

  const read = kind.read(body, masters, places, held, before ?? NOTHING_BEFORE);
  for (const missed of held ? (masters?.missed ?? []) : [])
    besides.push(
      unread(missed.code, true, { part: STYLES_PART, at: missed.in === null ? null : places.at(missed.in) }),
    );
  if (masters !== null) besides.push(...symbolsUnread(STYLES_PART, masters.symbols));
  const drawn = placesOf(body, masters, places);
  const objects = objectsOf(file, held ? drawn.keys() : []);
  const unopened: Unread[] = [];
  const charts: Element[] = [];
  for (const [name, part] of objects.parts) {
    const object = drawn.get(name);
    const at = object?.at() ?? null;
    const lost: Unread[] = [];
    const chart = await readObject(file, manifest, name, part, lost);
    if (!chart.ok) return chart;
    if (chart.text !== null)
      charts.push({
        kind: "graphic-text",
        place: new PartPlaces().place(part, null),
        text: chart.text,
        anchor: at,
        hidden: object !== undefined && read.hides(object),
      });
    for (const u of lost) unopened.push({ ...u, at });
  }
  const { kept } = read;
  return {
    ok: true,
    window,
    read,
    body,
    masters,
    charts,
    drawn,
    lost,
    unread: {
      whole: [...walked.unread, ...symbolsUnread(body.part, body.symbols)],
      here: [
        ...body.missed
          .filter(({ asked }) => asked?.() !== false)
          .map((m) => unread(m.code, true, { part: body.part, at: m.at() })),
        ...unopened,
      ],
      masters: besides,
    },
    said: [
      [...numbersUnread(body.part, body.lists.untold), ...kept.body],
      [
        ...(masters === null || !held ? [] : numbersUnread(STYLES_PART, masters.lists.untold)),
        ...hiddenKept(null, kept.beside.length, (k) => kept.beside[k] ?? null),
      ],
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
  const name = within(href);
  if (name === null) return outsideLink(href, from);
  let to = named(name);
  if (to === undefined && name.includes("%")) to = named(spelled(name));
  return to === undefined
    ? { partition: "undetermined", why: "place-absent", target: href, from }
    : { partition: "anchor", name, to, from };
}

/** The name of a place in the document that an address is, null for any other address. */
const within = (href: string): string | null => {
  const address = href.trimStart();
  return address.startsWith("#") ? address.slice(1) : null;
};

// ---- the envelope ----

/** Numbers the envelope's items: each by its kind, its part and what it is anchored at, from zero among those alike;
 * the changes and the comments anchored nowhere on from how many of them were given `before`. */
// canon:vkfdk1 — What the envelope adds
export class Envelope {
  readonly items: EnvelopeRead[] = [];
  private readonly alike = new Map<string, number>();
  private readonly part: string;
  constructor(part: string, before: Pick<Before, "changes" | "comments"> = NOTHING_BEFORE) {
    this.part = part;
    this.alike.set("tracked-change ", before.changes);
    this.alike.set("comment ", before.comments);
  }
  /** How many changes and comments anchored nowhere there are, those before among them. */
  get unanchored(): Pick<Before, "changes" | "comments"> {
    return { changes: this.alike.get("tracked-change ") ?? 0, comments: this.alike.get("comment ") ?? 0 };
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
  reviews(changes: Changes, all: readonly Change[], comments: readonly Piece[]): void {
    const at = ({ para }: Piece): DocParaExtent | null => (para === null ? null : paraPlace(para));
    for (const { id, change, deleted } of all)
      this.items.push({
        item: "tracked-change",
        change,
        place: this.place("tracked-change", at(deleted)),
        at: at(deleted),
        ...(deleted.signed ?? nameless),
        text: change === "deletion" ? deleted.text : changes.insertedText(id),
      });
    const written = all.flatMap(({ comment }) => (comment === null || !isVisible(comment.text) ? [] : [comment]));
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
    changes.all,
    pieces.filter((p) => p.kind === "comment" && !written.has(p)),
  );
  return envelope.items;
}
