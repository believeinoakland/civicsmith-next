// The falsifier's form: stated, or its absence stated by a named member on a date, and nothing between.

import type { Outcome } from "@civicsmith/kernel-grammar";
import type { Falsifier, FalsifierMalformed, FalsifierUnaccounted, FalsifierUnattributed } from "../contract.ts";
import { accept, asInstant, asRow, asText, field, hasLineBreak, type Row, refuse } from "./values.ts";

const holdsOnly = (row: Row, names: readonly string[]): boolean =>
  Object.keys(row).every((name) => names.includes(name) || field(row, name) === null);

// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
// canon:wkn4yw — An override missing its member or its date is refused
export function readFalsifier(
  value: unknown,
): Outcome<Falsifier, FalsifierUnaccounted | FalsifierUnattributed | FalsifierMalformed> {
  const row = asRow(value);
  if (row === null) return refuse("falsifier_unaccounted");
  const none = field(row, "none");
  const stated = field(row, "stated");
  if (none === true && stated === null) {
    const acceptedBy = asText(field(row, "acceptedBy"));
    const acceptedAt = asInstant(field(row, "acceptedAt"));
    if (acceptedBy === null || acceptedAt === null) return refuse("falsifier_unattributed");
    if (!holdsOnly(row, ["none", "acceptedBy", "acceptedAt"])) return refuse("falsifier_malformed");
    return accept({ none: true, acceptedBy, acceptedAt });
  }
  // Stated and said to be absent at once is neither.
  if (none !== null || typeof stated !== "string" || stated.trim() === "") return refuse("falsifier_unaccounted");
  if (hasLineBreak(stated) || !holdsOnly(row, ["stated"])) return refuse("falsifier_malformed");
  return accept({ stated });
}
