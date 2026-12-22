// A photo's carried copy, judged by its picture: decoded upright, as whoever stated its digest did, and digested.

import { type DecodedSamples, decodePng, picturePixels } from "@civicsmith/found-images";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { pixelsDigest } from "@civicsmith/slice-case-document";
import type { Judged } from "./progress.ts";

// No picture this long decodes, so none is made smaller.
const WHOLE = 0x7fffffff;

/** What says that the bytes hold no whole picture. Anything else a decoder refuses is a picture it does not decode. */
const NO_PICTURE: readonly string[] = ["not-a-picture", "truncated-image-data", "decode-failed", "image-unreadable"];

function rgbOf({ width, height, comps, samples }: DecodedSamples): Uint8Array {
  if (comps === 3) return samples;
  const rgb = new Uint8Array(width * height * 3);
  for (let pixel = 0; pixel < width * height; pixel++) rgb.fill(samples[pixel * comps] ?? 0, pixel * 3, pixel * 3 + 3);
  return rgb;
}

// canon:fdjans — A published rendering that is an image is verified by its pixels
export async function judgePicture(bytes: Uint8Array, pixels: Sha256Hex): Promise<Extract<Judged, { is: "picture" }>> {
  const upright = await picturePixels(bytes, 0, { maxEdge: WHOLE });
  if (!upright.ok) return { is: "picture", found: NO_PICTURE.includes(upright.code) ? "not_a_picture" : "not_decoded" };
  const read = await decodePng(upright.bytes);
  if (!read.ok) return { is: "picture", found: "not_decoded" };
  return {
    is: "picture",
    found: pixelsDigest(read.width, read.height, rgbOf(read)) === pixels ? "same" : "other_pixels",
  };
}
