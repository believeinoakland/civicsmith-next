// The contract's covering and stripping: the photo's size judged before a byte of it is read, then the format's own
// walk. Pure: nothing kept between calls.

import type { Covered, CoverRefusal, Stripped, StripRefusal } from "../../contract.ts";
import { catching, catchingAsync, refused } from "../refusal.ts";
import { COVER_MAX_BYTES, COVER_MAX_PIXELS, checkAreas } from "./geometry.ts";
import { coverJpeg } from "./jpeg.ts";
import { coverPng } from "./png.ts";
import { stripImage } from "./strip.ts";

const isJpeg = (d: Uint8Array): boolean => d.length >= 3 && d[0] === 0xff && d[1] === 0xd8 && d[2] === 0xff;
const isPng = (d: Uint8Array): boolean =>
  d.length >= 8 &&
  d[0] === 0x89 &&
  d[1] === 0x50 &&
  d[2] === 0x4e &&
  d[3] === 0x47 &&
  d[4] === 0x0d &&
  d[5] === 0x0a &&
  d[6] === 0x1a &&
  d[7] === 0x0a;

const overBytes = (code: string, size: number) =>
  refused(code, { detail: "bytes", key: "limit.image.cover_bytes", size, bound: COVER_MAX_BYTES });

/** The contract's `coverAreas`. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export function coverAreas(bytes: Uint8Array, areas: unknown): Promise<Covered | CoverRefusal> {
  return catchingAsync<Covered, CoverRefusal>(async () => {
    if (!(bytes instanceof Uint8Array)) throw refused("not-a-coverable-format", { detail: "not-bytes" });
    if (bytes.length > COVER_MAX_BYTES) throw overBytes("photo-too-large", bytes.length);
    checkAreas(areas);
    if (isJpeg(bytes)) return { ok: true, ...coverJpeg(bytes, areas, COVER_MAX_PIXELS) };
    if (isPng(bytes)) return { ok: true, ...(await coverPng(bytes, areas, COVER_MAX_PIXELS)) };
    throw refused("not-a-coverable-format", { detail: "neither-jpeg-nor-png" });
  });
}

/** The contract's `stripMetadata`. A walk that fails other than by a refusal is a structure that cannot be walked. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export function stripMetadata(bytes: Uint8Array): Stripped | StripRefusal {
  try {
    return catching<Stripped, StripRefusal>(() => {
      if (!(bytes instanceof Uint8Array)) throw refused("not-a-strippable-format", { detail: "not-bytes" });
      if (bytes.length > COVER_MAX_BYTES) throw overBytes("photo-too-large", bytes.length);
      return { ok: true, ...stripImage(bytes) };
    });
  } catch {
    return { ok: false, code: "image-data-corrupt", detail: "structure-unwalkable" };
  }
}
