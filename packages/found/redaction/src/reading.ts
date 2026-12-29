// A document read whole through `found/formats`, its units joined into the elements they are cut from, and the elements
// an extent names.

import {
  type DocumentFormat,
  openDocument,
  type StructureCursor,
  type StructurePiece,
  type Unit,
  type UnitsCursor,
} from "@civicsmith/found-formats";
import { type CanonicalExtent, canonicalExtent, type Extent, extentCovers } from "@civicsmith/found-passages";
import { HELD_MOST, Room, unreadable } from "./refusal.ts";
import { MARK } from "./words.ts";
import { bare, weightOf } from "./xml.ts";

/** One element of a document: a paragraph, a note, a slide's words, a block of rows. `runs` are the units it was read
 *  as, each with where its text begins in the whole. */
export interface Piece {
  readonly kind: Unit["kind"];
  readonly hidden: boolean;
  readonly text: string;
  readonly place: Extent;
  readonly anchor: Extent | null;
  readonly cell: Unit["cell"];
  /** The cells of tables among its text, as `Unit` has them. */
  readonly cells: NonNullable<Unit["cells"]>;
  readonly runs: readonly { readonly place: Extent; readonly from: number; readonly to: number }[];
}

type Picture = Pick<StructurePiece["lists"]["images"][number], "ref" | "part">;

/** A document's elements in order, and what this package uses of what stands beside its text. */
export interface Reading {
  readonly pieces: readonly Piece[];
  /** Every image the container holds, or `null` where the reader did not establish them. */
  readonly images: readonly Picture[] | null;
  /** Whether a file stands in it that its text does not say. */
  readonly holdsFiles: boolean;
}

/** What stands beside a document's text, of what this package uses. */
export interface Beside extends Pick<Reading, "images" | "holdsFiles"> {
  /** The texts of the envelope's items that were asked for, each by its place. */
  readonly envelope: ReadonlyMap<CanonicalExtent, string>;
}

/** The caller's pause, one that fails being its own affair. */
export async function pause(yieldNow: (() => unknown) | undefined): Promise<void> {
  try {
    await yieldNow?.();
  } catch {
    // No answer depends on it.
  }
}

/** What an element weighs in memory beside its text, in bytes about, and each more of its runs, and an image. */
const [PIECE_WEIGHT, RUN_WEIGHT, IMAGE_WEIGHT] = [320, 170, 200];

/** What stands in a document that is a file of its own, or may be one. */
const HOLDING: ReadonlySet<string> = new Set(["embedded-file", "object", "macros", "unread"]);

/** Reads `bytes` to its end as `format`, and tells `each` of its elements in their order, none of them held here past
 *  that; or refuses as a file that could not be read. Answers what stands beside its text, with the envelope's items at
 *  `places`. */
export async function readPieces(
  bytes: Uint8Array,
  format: DocumentFormat,
  charset: string | null,
  yieldNow: (() => unknown) | undefined,
  room: Room,
  each: (piece: Piece) => void | Promise<void>,
  places: ReadonlySet<CanonicalExtent> = new Set(),
): Promise<Beside> {
  const opened = await openDocument(bytes, format, yieldNow ? { charset, yieldNow } : { charset });
  if (!opened.ok) throw refusalOf(opened);
  type Run = Piece["runs"][number];
  let last:
    | (Omit<Piece, "text" | "cells" | "runs"> & { text: string; cells: Piece["cells"][number][]; runs: Run[] })
    | null = null;
  let seq = -1;
  let cursor: UnitsCursor | null = null;
  do {
    const read = await opened.units(cursor);
    if (!read.ok) throw refusalOf(read);
    for (const u of read.units) {
      if (last && u.seq === seq && u.kind === last.kind) {
        const from = last.text.length;
        last.text += u.text;
        last.runs.push({ place: u.place, from, to: from + u.text.length });
        for (const c of u.cells ?? []) last.cells.push({ ...c, from: c.from + from, to: c.to + from });
      } else {
        if (last) await each(last);
        const { kind, hidden, text, place, anchor, cell } = u;
        last = {
          kind,
          hidden,
          text,
          place,
          anchor,
          cell,
          cells: [...(u.cells ?? [])],
          runs: [{ place, from: 0, to: text.length }],
        };
      }
      seq = u.seq;
    }
    cursor = read.next;
  } while (cursor !== null);
  if (last) await each(last);
  // Of what stands beside the text only this is kept.
  // canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
  const images: Picture[] = [];
  const envelope = new Map<CanonicalExtent, string>();
  let established = true;
  let holdsFiles = false;
  let beside: StructureCursor | null = null;
  do {
    const read = await opened.structurePiece(beside);
    if (!read.ok) throw refusalOf(read);
    for (const { ref, part } of read.lists.images) {
      room.take(IMAGE_WEIGHT);
      images.push({ ref, part });
    }
    holdsFiles ||= read.lists.active.some(({ kind }) => HOLDING.has(kind));
    if (places.size > 0)
      for (const { place, text } of read.lists.envelope) {
        const at = place && canonicalExtent(place);
        if (at !== null && places.has(at)) envelope.set(at, text ?? "");
      }
    if (read.end?.unestablished.includes("images")) established = false;
    beside = read.next;
  } while (beside !== null);
  return { images: established ? images : null, envelope, holdsFiles };
}

/** What an element weighs in memory, in bytes about. */
export const pieceWeight = (p: Piece): number =>
  PIECE_WEIGHT + RUN_WEIGHT * (p.runs.length + p.cells.length - 1) + weightOf(p.text);

/** Reads `bytes` whole as `format` and holds all of its elements, whose weight has a bound; or refuses as a file that
 *  could not be read. */
export async function readWhole(
  bytes: Uint8Array,
  format: DocumentFormat,
  charset: string | null,
  yieldNow: (() => unknown) | undefined,
  room: Room = new Room(HELD_MOST),
): Promise<Reading> {
  const pieces: Piece[] = [];
  const { images, holdsFiles } = await readPieces(bytes, format, charset, yieldNow, room, (piece) => {
    room.take(pieceWeight(piece));
    pieces.push(piece);
  });
  return { pieces, images, holdsFiles };
}

const refusalOf = (r: { readonly code: string; readonly detail?: string | null }) =>
  unreadable(
    r.code === "over-limit"
      ? "too_large"
      : r.code === "source-unreadable"
        ? "source"
        : r.detail === "member-encrypted"
          ? "encrypted"
          : "damaged",
  );

/** A stretch of an element's text. */
export interface Stretch {
  readonly piece: number;
  readonly from: number;
  readonly to: number;
}

/** The stretches of the text of one element, the `piece`th, that `extent` names: each run it covers; for a table's cell,
 *  its paragraphs; for a slide, all that hangs on it. */
export function stretchesIn(p: Piece, piece: number, extent: Extent): Stretch[] {
  const slide = extent.kind === "slide-shape" && extent.shape === undefined && extent.run === undefined;
  if (
    (extent.kind === "doc-table" && p.cell && extentCovers(extent, p.cell)) ||
    (slide && p.anchor && extentCovers(extent, p.anchor))
  )
    return [{ piece, from: 0, to: p.text.length }];
  // An element of one run is named by its place with that run or without it.
  const whole = extentCovers(extent, wholePlace(p));
  return joined(
    p.runs.filter((r) => whole || extentCovers(extent, r.place)).map((r) => ({ piece, from: r.from, to: r.to })),
  );
}

/** The places `stretchesIn` sets an extent against: those of the element, and of the cell or the slide it is in. */
export const placesOf = (p: Piece): readonly Extent[] => [
  ...(p.cell ? [p.cell] : []),
  ...(p.anchor?.kind === "slide-shape" ? [p.anchor] : []),
  wholePlace(p),
  ...p.runs.map((r) => r.place),
];

// An element's own place, which its runs' places add to: by a field, or outside the body by their name.
function wholePlace(p: Piece): Extent {
  const place = p.place;
  if (place.kind === "doc-part" && p.runs.length > 1) {
    const cut = (name: string): string => name.replace(/, part \d+$/, "");
    return { ...place, ref: cut(place.ref), element: cut(place.element) };
  }
  if (!("run" in place) || place.run === undefined) return place;
  const { run: _, ...rest } = place;
  return rest as Extent;
}

function joined(all: readonly Stretch[]): Stretch[] {
  const out: Stretch[] = [];
  for (const s of all) {
    const last = out.at(-1);
    if (last && last.piece === s.piece && last.to >= s.from)
      out[out.length - 1] = { ...last, to: Math.max(last.to, s.to) };
    else out.push(s);
  }
  return out;
}

/** Whether `now` says what `was` said without the stretches, a mark standing for them, spacing apart. */
export function isWithout(was: string, cut: readonly Stretch[], now: string): boolean {
  let left = "";
  let at = 0;
  for (const s of [...cut].sort((a, b) => a.from - b.from)) {
    left += was.slice(at, Math.max(at, s.from));
    at = Math.max(at, s.to);
  }
  left += was.slice(at);
  const shown = (s: string): string => bare(s).replaceAll(MARK, "");
  return now.includes(MARK) && shown(now) === shown(left);
}
