// The contract's covering and stripping: the photo's size judged before a byte of it is read, then the format's own
// walk. Pure: nothing kept between calls.

import type { Covered, CoverRefusal, Stripped, StripRefusal } from "../../contract.ts";
import { compress, concat, decompressCapped, latin1 } from "../bytes.ts";
import { catching, catchingAsync, refused } from "../refusal.ts";
import { COVER_MAX_BYTES, COVER_MAX_PIXELS, checkAreas, checkCount } from "./geometry.ts";
import { coverJpeg, jpegToCover } from "./jpeg.ts";
import { coverPng, pngToCover } from "./png.ts";
import { bareProfile } from "./profile.ts";
import { pngChunk, stripImage } from "./strip.ts";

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

/** The contract's `whyNotCovered`. */
// canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
export function whyNotCovered(bytes: Uint8Array): CoverRefusal | null {
  const judged = catching<{ readonly ok: true }, CoverRefusal>(() => {
    if (!(bytes instanceof Uint8Array)) throw refused("not-a-coverable-format", { detail: "not-bytes" });
    if (bytes.length > COVER_MAX_BYTES) throw overBytes("photo-too-large", bytes.length);
    if (isJpeg(bytes)) jpegToCover(bytes, COVER_MAX_PIXELS);
    else if (isPng(bytes)) pngToCover(bytes, COVER_MAX_PIXELS);
    else throw refused("not-a-coverable-format", { detail: "neither-jpeg-nor-png" });
    return { ok: true };
  });
  return judged.ok ? null : judged;
}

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

function checkSize(bytes: Uint8Array): void {
  if (!(bytes instanceof Uint8Array)) throw refused("not-a-strippable-format", { detail: "not-bytes" });
  if (bytes.length > COVER_MAX_BYTES) throw overBytes("photo-too-large", bytes.length);
}

/** The contract's `stripMetadata`. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export function stripMetadata(bytes: Uint8Array): Stripped | StripRefusal {
  return catching<Stripped, StripRefusal>(() => {
    checkSize(bytes);
    return { ok: true, ...stripImage(bytes, null) };
  });
}

/** The chunk of a PNG's colour profile, without what else that tells; null of one that has none, or none to be read. */
async function profileChunk(d: Uint8Array): Promise<Uint8Array | null> {
  const view = new DataView(d.buffer, d.byteOffset, d.byteLength);
  for (let p = 8, count = 0; p + 12 <= d.length; count++) {
    checkCount(count, "chunks");
    const [end, type] = [p + 8 + view.getUint32(p), latin1(d, p + 4, 4)];
    if (type === "IDAT" || end + 4 > d.length) return null;
    if (type === "iCCP") {
      const named = d.indexOf(0, p + 8);
      if (named < 0 || named + 2 > end) return null;
      const profile = await decompressCapped(d.subarray(named + 2, end), "deflate", COVER_MAX_BYTES);
      const bare = profile === null ? null : bareProfile(profile);
      if (bare === null) return null;
      // A name of one letter, and the one way of deflating there is.
      return pngChunk("iCCP", concat([Uint8Array.of(0x63, 0, 0), await compress(bare, "deflate")]));
    }
    p = end + 4;
  }
  return null;
}

/** The contract's `withoutDetails`. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export function withoutDetails(bytes: Uint8Array): Promise<Stripped | StripRefusal> {
  return catchingAsync<Stripped, StripRefusal>(async () => {
    checkSize(bytes);
    return { ok: true, ...stripImage(bytes, { iccp: isPng(bytes) ? await profileChunk(bytes) : null }) };
  });
}
