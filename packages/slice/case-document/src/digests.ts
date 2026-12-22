// The two digests a case states of things that are no file.

import { canonicalJson, type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import type { LensStatement } from "../contract.ts";

const inOrder = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

// canon:py1hj7 — A published case carries its manifest, stamped in before it is signed
export function lensFingerprint(
  statements: readonly Pick<LensStatement, "id" | "kind" | "subject" | "text">[],
): Sha256Hex {
  const effective = statements
    .map(({ id, kind, subject, text }) => ({ id, kind, subject, text }))
    .sort((a, b) => inOrder(a.id, b.id) || inOrder(canonicalJson(a), canonicalJson(b)));
  return sha256(canonicalJson(effective));
}

const PIXELS = "civicsmith-pixels/1";

// The size stands in what is hashed: the same samples in another shape are another picture.
// canon:fdjans — A published rendering that is an image is verified by its pixels
export function pixelsDigest(width: number, height: number, samples: Uint8Array): Sha256Hex {
  const sized = (side: number): boolean => Number.isSafeInteger(side) && side > 0;
  if (!sized(width) || !sized(height) || samples.length !== width * height * 3)
    throw new RangeError("the samples are not of the size stated");
  const head = Uint8Array.from(`${PIXELS}\n${width}x${height}\n`, (letter) => letter.charCodeAt(0));
  return startSha256().update(head).update(samples).digest();
}
