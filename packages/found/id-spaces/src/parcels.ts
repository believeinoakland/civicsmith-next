// A parcel key's standing, read from the assessor's own evidence alone.
import type { ParcelEvidence, ParcelStanding } from "../contract.ts";

// canon:4mapyd — A parcel absent from a roll is "retired" only on the assessor's lineage, otherwise "undetermined"
export function parcelStanding(key: string, evidence: ParcelEvidence): ParcelStanding {
  const vintagesSearched = [...evidence.vintages];
  if (evidence.current.includes(key)) return { standing: "current", vintagesSearched };
  const records = (evidence.lineage.get(key) ?? []).filter((r) => Number.isSafeInteger(r.rollYear));
  if (records.length) {
    // A key retired more than once is answered at its earliest recorded retirement, with every key it became.
    const rollYear = Math.min(...records.map((r) => r.rollYear));
    const children = [...new Set(records.flatMap((r) => r.children))].sort();
    return { standing: "retired", rollYear, children, vintagesSearched };
  }
  return { standing: "undetermined", between: ["retired_before_lineage", "never_a_parcel"], vintagesSearched };
}
