// Verdicts as values: whether two come from different engines.

import type { Verdict } from "../contract.ts";

/** A family's names as they are compared: trimmed and lower-cased, and `clamav` added when a name says ClamAV, so a
 *  generic tool that runs ClamAV is never taken for a second engine. */
export function normalFamily(names: readonly string[]): string[] {
  const out = [...new Set(names.map((n) => n.trim().toLowerCase()).filter((n) => n !== ""))];
  return out.some((n) => n.includes("clam")) && !out.includes("clamav") ? [...out, "clamav"] : out;
}

export function differentEngines(a: Pick<Verdict, "engineFamily">, b: Pick<Verdict, "engineFamily">): boolean {
  const first = normalFamily(a.engineFamily);
  const second = normalFamily(b.engineFamily);
  return first.length > 0 && second.length > 0 && !first.some((n) => second.includes(n));
}
