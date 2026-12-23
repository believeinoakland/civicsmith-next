// Whether a starter template still carries the label that it needs competent review before filing.
import { isObj, isPosInt, type Raw } from "./checks.ts";

/** Whether the label stands: no lawyer has reviewed the version the template now has and found no concerns in it. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export function needsLawyerReview(template: Raw): boolean {
  if (!isObj(template) || !isPosInt(template.version) || !Array.isArray(template.reviews)) return true;
  return !template.reviews.some(
    (r: Raw) => isObj(r) && r.kind === "lawyer" && r.version === template.version && r.outcome === "no_concerns",
  );
}
