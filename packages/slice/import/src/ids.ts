// The kinds of id this package gives, and the marks drawn for what is done here.
import { declareIdKind, type IdKind, parseId, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { Randomness } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

// canon:a7ncz0 — The id grammar
// canon:dcw5xt — An id carries no count and is never issued again
const opaque = <P extends string>(prefix: P): IdKind<P> =>
  must(declareIdKind(prefix, "opaque", null, false), `the id kind ${prefix}`) as IdKind<P>;

export const IMPORT_ID = opaque("IMPT");
export const IMPORTED_EDITION_ID = opaque("IMPE");
export const BRINGING_ID = opaque("BRING");
export const DOCKET_WATCH_ID = opaque("DWATCH");
export const RERUN_ID = opaque("RERUN");

export const isOf = (kind: IdKind<string>, value: unknown): boolean => parseId(kind, value).ok;

/** A mark no count can be read from, in the form of a digest. */
// canon:dcw5xt — An id carries no count and is never issued again
export function drawn(randomness: Randomness): Sha256Hex {
  const bytes = new Uint8Array(32);
  randomness.fill(bytes);
  return sha256(bytes);
}
