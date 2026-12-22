// The copy of a picture that is a file of its own: its areas covered in a fresh file by `found/images`, which carries
// nothing of the original but its pixels and its orientation; and read back, each area black.

import { coverAreas, decodePng, picturePixels, stripMetadata } from "@civicsmith/found-images";
import { isBlack } from "./black.ts";
import type { Asked } from "./places.ts";
import { noPlace, Refused, unproven, unreadable } from "./refusal.ts";
import type { LeftOuts, Passages } from "./words.ts";

/** Past any picture's edge, so that an area drawn to it covers the whole. */
const ALL = 65_536;

/** A redacted copy of a JPEG or a PNG, proved. */
export async function redactPicture(
  bytes: Uint8Array,
  asked: readonly Asked[],
  passages: Passages,
  leftOut: LeftOuts,
): Promise<Uint8Array> {
  const areas: [number, number, number, number][] = [];
  const details = stripMetadata(bytes);
  for (const { place, index } of asked) {
    if (place.at === "metadata") {
      if (details.ok && !details.changed) throw noPlace("place_absent", index);
      continue;
    }
    passages.unread(index);
    if (place.at === "area") {
      if (place.page !== 0) throw noPlace("place_absent", index);
      const [x0, y0, x1, y1] = place.box;
      const area: [number, number, number, number] = [Math.floor(x0), Math.floor(y0), Math.ceil(x1), Math.ceil(y1)];
      const alone = await coverAreas(bytes, [area]);
      if (!alone.ok && alone.code === "area-outside") throw noPlace("place_absent", index);
      areas.push(area);
      continue;
    }
    const page = place.at === "page" ? place.page : pageOf(place.extent);
    if (page === null || (place.at === "extent" && place.chars)) throw noPlace("place_kind", index);
    if (page !== 0) throw noPlace("place_absent", index);
    areas.push([0, 0, ALL, ALL]);
  }
  if (!details.ok || details.changed) leftOut.add("file_details");
  if (!areas.length) {
    if (!details.ok) throw codingOf(details.code);
    if (stripMetadata(details.bytes).ok) return details.bytes;
    throw unproven("copy_differs");
  }
  const covered = await coverAreas(bytes, areas);
  if (!covered.ok) throw codingOf(covered.code);
  const clean = stripMetadata(covered.bytes);
  if (!clean.ok || clean.changed) throw unproven("copy_differs");
  await proveBlack(covered.bytes, covered.width, covered.height, areas, covered.format === "jpeg");
  return covered.bytes;
}

type PageExtent = { readonly kind: string; readonly page?: number; readonly rect?: unknown };
// The page an extent names whole. A picture's one page has no region an extent can give: it has no space of its own.
const pageOf = (extent: PageExtent): number | null =>
  extent.kind === "pdf-page" && extent.rect === undefined ? extent.page! : null;

function codingOf(code: string): Refused {
  if (/too-large|too-many/.test(code)) return unreadable("too_large");
  if (/truncated|corrupt/.test(code)) return unreadable("damaged");
  return new Refused("kind_not_redacted", "picture_coding");
}

async function proveBlack(
  bytes: Uint8Array,
  width: number,
  height: number,
  areas: readonly (readonly [number, number, number, number])[],
  lossy: boolean,
): Promise<void> {
  const read = await picturePixels(bytes, 0, { maxEdge: Math.max(width, height) });
  if (!read.ok) throw unproven("copy_differs");
  if (read.width !== width || read.height !== height) throw unproven("copy_differs");
  const pixels = await decodePng(read.bytes);
  if (!pixels.ok) throw unproven("copy_differs");
  const within = (n: number, most: number): number => Math.min(most, Math.max(0, n));
  for (const [x0, y0, x1, y1] of areas) {
    const box = [within(x0, width), within(y0, height), within(x1, width), within(y1, height)] as const;
    if (!isBlack(pixels.samples, width, pixels.comps, box, lossy)) throw unproven("still_shown");
  }
}
