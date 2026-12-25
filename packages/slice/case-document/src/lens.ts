// The fingerprint a case states of the bias it prints.

import { canonicalJson, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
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
