// When a time rule falls due for re-reading: read from its basis and the date a researcher set to confirm by. It reads
// no clock: the caller compares the answer with its own today.
import type { RereadDue } from "../contract.ts";
import { basisParts, isDate, isObj, isReading, own, type Raw, rulingRef } from "./checks.ts";

// The date twelve months after `date`, the last day of the month when that month is shorter.
function yearAfter(date: string): string {
  const [y = 0, m = 1, d = 1] = date.split("-").map(Number);
  const leap = (y + 1) % 4 === 0 && ((y + 1) % 100 !== 0 || (y + 1) % 400 === 0);
  const last = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1] ?? 31;
  return `${y + 1}-${String(m).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}

// One giver's horizon: twelve months after the earliest of its readings, or its confirm-by date when earlier. A basis
// resting only on rulings has no reading to age, so only a confirm-by date makes it due; any other basis has no
// reading date and is due at once.
function one(basis: unknown, confirmBy: unknown): RereadDue {
  const by = isDate(confirmBy) ? confirmBy : null;
  const parts = typeof basis === "string" ? basisParts(basis) : [];
  if (parts.length && parts.every((p) => isReading(p) || rulingRef.test(p))) {
    const read = parts
      .filter(isReading)
      .map((p) => yearAfter(p.slice(0, 10)))
      .sort();
    const date = [...read, ...(by ? [by] : [])].sort()[0];
    return date ? { due: "on", date } : { due: "none" };
  }
  return { due: "now" };
}

// The earlier of two horizons: due now before any date, and any date before none.
function earlier(a: RereadDue, b: RereadDue): RereadDue {
  if (a.due === "now" || b.due === "none") return a;
  if (b.due === "now" || a.due === "none") return b;
  return a.date <= b.date ? a : b;
}

/** A time rule's horizon: a profile's fact, or a view's, whose every giver's basis is read and the earliest kept. */
// canon:rvfa3c — A time rule is due for re-reading 12 months after its source was last read, or earlier on a researcher's date
export function rereadDue(fact: unknown): RereadDue {
  try {
    if (!isObj(fact)) return { due: "now" };
    const givers: Raw[] = Array.isArray(fact.bases) && fact.bases.length ? fact.bases : [fact];
    return givers
      .map((g: Raw) => (isObj(g) ? one(g.basis, own(g, "confirm_by") ? g.confirm_by : null) : one(null, null)))
      .reduce(earlier);
  } catch {
    return { due: "now" };
  }
}
