// A derived relationship's deterministic id: made from its kind, its two ends, its as-of date and its method, so a leg
// can cite it and the checker can derive it again.

import type { Id } from "@civicsmith/kernel-grammar";
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import type { Derivation, RelationshipId, RelationshipKindName } from "../contract.ts";

// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export function derivedRelationshipId(
  kind: RelationshipKindName,
  from: Id<string>,
  to: Id<string>,
  derivation: Derivation,
): RelationshipId {
  // The old record's form (the digest of the canonical JSON of the five fields, `as_of` so named), so a leg written
  // under it still names the same relationship.
  return sha256(
    canonicalJson({ kind, from, to, as_of: derivation.asOf, method: derivation.method }),
  ) as string as RelationshipId;
}
