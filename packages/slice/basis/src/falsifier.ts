// The falsifier's form: stated, or its absence stated by a named member on a date, and nothing between.

import type { Outcome } from "@civicsmith/kernel-grammar";
import type { Falsifier, FalsifierUnaccounted, FalsifierUnattributed } from "../contract.ts";
import { accept, asInstant, asRow, asText, field, refuse } from "./values.ts";

// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
// canon:wkn4yw — An override missing its member or its date is refused
export function readFalsifier(value: unknown): Outcome<Falsifier, FalsifierUnaccounted | FalsifierUnattributed> {
  const row = asRow(value);
  if (row === null) return refuse("falsifier_unaccounted");
  const none = field(row, "none");
  const stated = field(row, "stated");
  if (none === true && stated === null) {
    const acceptedBy = asText(field(row, "acceptedBy"));
    const acceptedAt = asInstant(field(row, "acceptedAt"));
    if (acceptedBy === null || acceptedAt === null) return refuse("falsifier_unattributed");
    return accept({ none: true, acceptedBy, acceptedAt });
  }
  // Stated and said to be absent at once is neither.
  const text = asText(stated);
  return none === null && text !== null ? accept({ stated: text }) : refuse("falsifier_unaccounted");
}
