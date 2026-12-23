// The kind of id a candidate has, and the marks drawn for what is done on one.
import { declareIdKind, type IdKind, parseId, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { Randomness } from "@civicsmith/kernel-store";
import type { CandidateId } from "../contract.ts";
import { must } from "./outcome.ts";

// canon:a7ncz0 — The id grammar
// canon:dcw5xt — An id carries no count and is never issued again
export const CANDIDATE_ID: IdKind<"CTD"> = must(
  declareIdKind("CTD", "opaque", null, false),
  "the id kind of a candidate",
);

export const candidateId = (value: unknown): CandidateId | null => {
  const read = parseId(CANDIDATE_ID, value);
  return read.ok ? read.value : null;
};

/** A mark no count can be read from, in the form of a digest. */
// canon:dcw5xt — An id carries no count and is never issued again
export function drawn(randomness: Randomness): Sha256Hex {
  const bytes = new Uint8Array(32);
  randomness.fill(bytes);
  return sha256(bytes);
}
