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
import { unreadable } from "./refusal.ts";
import { MARK } from "./words.ts";

/** One element of a document: a paragraph, a note, a slide's words, a block of rows. `runs` are the units it was read
 *  as, each with where its text begins in the whole. */
export interface Piece {
  readonly kind: Unit["kind"];
  readonly text: string;
  readonly place: Extent;
  readonly anchor: Extent | null;
  readonly cell: Unit["cell"];
  /** The cells of tables among its text, and those of a web page's row that are over several, as `Unit` has them. */
  readonly cells: NonNullable<Unit["cells"]>;
  readonly over: NonNullable<Unit["over"]>;
  readonly runs: readonly { readonly place: Extent; readonly from: number; readonly to: number }[];
}

type Picture = Pick<StructurePiece["lists"]["images"][number], "ref" | "part">;

/** A document's elements in order, and what this package uses of what stands beside its text. */
export interface Reading {
  readonly pieces: readonly Piece[];
  /** Every image the container holds, or `null` where the reader did not establish them. */
  readonly images: readonly Picture[] | null;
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

/** Reads `bytes` whole as `format`, with the envelope's items at `places`, or refuses as a file that could not be read. */
export async function readWhole(
  bytes: Uint8Array,
  format: DocumentFormat,
  charset: string | null,
  yieldNow: (() => unknown) | undefined,
  places: ReadonlySet<CanonicalExtent> = new Set(),
): Promise<Reading> {
  const opened = await openDocument(bytes, format, yieldNow ? { charset, yieldNow } : { charset });
  if (!opened.ok) throw refusalOf(opened);
  const pieces: Piece[] = [];
  let seq = -1;
  let cursor: UnitsCursor | null = null;
  do {
    const read = await opened.units(cursor);
    if (!read.ok) throw refusalOf(read);
    for (const u of read.units) {
      const last = pieces.at(-1);
      if (last && u.seq === seq && u.kind === last.kind) {
        const from = last.text.length;
        const runs = [...last.runs, { place: u.place, from, to: from + u.text.length }];
        const cells = [...last.cells, ...(u.cells ?? []).map((c) => ({ ...c, from: c.from + from, to: c.to + from }))];
        const over = [...last.over, ...(u.over ?? [])];
        pieces[pieces.length - 1] = { ...last, text: last.text + u.text, cells, over, runs };
      } else
        pieces.push({
          kind: u.kind,
          text: u.text,
          place: u.place,
          anchor: u.anchor,
          cell: u.cell,
          cells: u.cells ?? [],
          over: u.over ?? [],
          runs: [{ place: u.place, from: 0, to: u.text.length }],
        });
      seq = u.seq;
    }
    cursor = read.next;
  } while (cursor !== null);
  // Of what stands beside the text only this is kept.
  // canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
  const images: Picture[] = [];
  const envelope = new Map<CanonicalExtent, string>();
  let established = true;
  let beside: StructureCursor | null = null;
  do {
    const read = await opened.structurePiece(beside);
    if (!read.ok) throw refusalOf(read);
    for (const { ref, part } of read.lists.images) images.push({ ref, part });
    if (places.size > 0)
      for (const { place, text } of read.lists.envelope) {
        const at = place && canonicalExtent(place);
        if (at !== null && places.has(at)) envelope.set(at, text ?? "");
      }
    if (read.end?.unestablished.includes("images")) established = false;
    beside = read.next;
  } while (beside !== null);
  return { pieces, images: established ? images : null, envelope };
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

/** The stretches of text `extent` names: each run it covers; for a table's cell, its paragraphs; for a slide, all that
 *  hangs on it. */
export function stretchesOf(reading: Reading, extent: Extent): Stretch[] {
  const slide = extent.kind === "slide-shape" && extent.shape === undefined && extent.run === undefined;
  const out: Stretch[] = [];
  reading.pieces.forEach((p, piece) => {
    if (
      (extent.kind === "doc-table" && p.cell && extentCovers(extent, p.cell)) ||
      (slide && p.anchor && extentCovers(extent, p.anchor))
    ) {
      out.push({ piece, from: 0, to: p.text.length });
      return;
    }
    // An element of one run is named by its place with that run or without it.
    const whole = extentCovers(extent, wholePlace(p));
    for (const r of p.runs) if (whole || extentCovers(extent, r.place)) out.push({ piece, from: r.from, to: r.to });
  });
  return joined(out);
}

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
  const bare = (s: string): string => s.replace(/\s/g, "").replaceAll(MARK, "");
  return now.includes(MARK) && bare(now) === bare(left);
}
