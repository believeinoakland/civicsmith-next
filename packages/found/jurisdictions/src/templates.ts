// Whether a starter template still carries the label that it needs competent review before filing.
import { isDate, isObj, isPosInt, type Raw } from "./checks.ts";

/** Whether the label stands: the last word lawyers have given on the version the template now has is not that one of
 *  them reviewed the whole of it and found no concerns. A concern raised the same day, or on no stated day, stands. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export function needsLawyerReview(template: Raw): boolean {
  if (!isObj(template) || !isPosInt(template.version) || !Array.isArray(template.reviews)) return true;
  const lawyers = template.reviews.filter(
    (r: Raw) => isObj(r) && r.kind === "lawyer" && r.version === template.version,
  );
  const cleared = lawyers
    .filter((r: Raw) => r.outcome === "no_concerns" && r.whole === true && isDate(r.at))
    .map((r: Raw) => r.at)
    .sort()
    .pop();
  return (
    cleared === undefined || lawyers.some((r: Raw) => r.outcome !== "no_concerns" && !(isDate(r.at) && r.at < cleared))
  );
}
