// A photo's carried copy, judged by its picture: decoded upright, as whoever stated its digest did, and digested.

import { uprightRows } from "@civicsmith/found-images";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { type PixelsDigest, startPixelsDigest } from "@civicsmith/slice-case-document";
import type { Judged } from "./progress.ts";

/** What says that the bytes hold no whole picture. Anything else a decoder refuses is a picture it does not decode. */
const NO_PICTURE: readonly string[] = ["not-a-picture", "truncated-image-data", "decode-failed", "image-unreadable"];

// canon:fdjans — A published rendering that is an image is verified by its pixels
export async function judgePicture(bytes: Uint8Array, pixels: Sha256Hex): Promise<Extract<Judged, { is: "picture" }>> {
  let digest: PixelsDigest | null = null;
  const read = await uprightRows(bytes, (rows, { width, height }) => {
    digest = (digest ?? startPixelsDigest(width, height)).update(rows);
  });
  if (!read.ok) return { is: "picture", found: NO_PICTURE.includes(read.code) ? "not_a_picture" : "not_decoded" };
  const found = (digest ?? startPixelsDigest(read.width, read.height)).digest();
  return { is: "picture", found: found === pixels ? "same" : "other_pixels" };
}
