// The marks drawn for what is done here.
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { Randomness } from "@civicsmith/kernel-store";

/** A mark no count can be read from, in the form of a digest. */
// canon:dcw5xt — An id carries no count and is never issued again
export function drawn(randomness: Randomness): Sha256Hex {
  const bytes = new Uint8Array(32);
  randomness.fill(bytes);
  return sha256(bytes);
}
