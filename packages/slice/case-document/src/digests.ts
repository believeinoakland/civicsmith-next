// The digests a case states of things that are no file it carries.

import { canonicalJson, type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import type { LensStatement, OriginalSecret, PixelsDigest } from "../contract.ts";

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

export const COVERED_MARK = "█████";

const ORIGINAL = "civicsmith-original/1";

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export function sealedOriginal(original: Sha256Hex, secret: OriginalSecret): string {
  // One of another form would be easier to try than the 256 bits it stands for.
  if (!/^[0-9a-f]{64}$/.test(secret)) throw new TypeError("a secret is 64 hexadecimal characters");
  return `${ORIGINAL}\n${secret}\n${original}\n`;
}
export const sealedFingerprint = (original: Sha256Hex, secret: OriginalSecret): Sha256Hex =>
  sha256(sealedOriginal(original, secret));

const PIXELS = "civicsmith-pixels/1";

// The size stands in what is hashed: the same samples in another shape are another picture.
// canon:fdjans — A published rendering that is an image is verified by its pixels
export function startPixelsDigest(width: number, height: number): PixelsDigest {
  const wrong = () => new RangeError("the samples are not of the size stated");
  const sized = (side: number): boolean => Number.isSafeInteger(side) && side > 0;
  if (!sized(width) || !sized(height)) throw wrong();
  const head = Uint8Array.from(`${PIXELS}\n${width}x${height}\n`, (letter) => letter.charCodeAt(0));
  const hash = startSha256().update(head);
  let left = width * height * 3;
  const digest: PixelsDigest = {
    update(samples) {
      left -= samples.length;
      if (left < 0) throw wrong();
      hash.update(samples);
      return digest;
    },
    digest() {
      if (left !== 0) throw wrong();
      return hash.digest();
    },
  };
  return digest;
}

export const pixelsDigest = (width: number, height: number, samples: Uint8Array): Sha256Hex =>
  startPixelsDigest(width, height).update(samples).digest();
