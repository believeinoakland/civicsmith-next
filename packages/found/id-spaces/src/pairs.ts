// Whether one identifier found in two documents is a shared identifier that counts.
import type { IdSpace } from "@civicsmith/found-jurisdictions";
import type {
  EndNotInSpace,
  Jurisdiction,
  PairEnd,
  PairJudgment,
  PairVerdict,
  Recognized,
  ReferentReading,
} from "../contract.ts";
import { arr, field, formsOf, matchForm, objs, str } from "./view.ts";

/** A fund's name compared as written apart from case, punctuation, spacing and the word "fund". */
const normName = (n: string | null | undefined): string =>
  String(n ?? "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N} ]+/gu, " ")
    .replace(/\bfund\b/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

/** A value with every run of leading zeros removed: equal for two values that differ only in padding. */
const unpadAll = (s: string): string => s.replace(/(^|\D)0+(?=\d)/g, "$1");

/** The crosswalks the profiles hold between the two ends' forms: their sources, and the values in the second end's
 *  form they pair the first end's value with. Null when none joins the two forms. */
// canon:rdc09k — An identifier matches across forms only through a captured crosswalk with provenance
function throughCrosswalk(
  j: Jurisdiction,
  space: IdSpace,
  a: Recognized,
  b: Recognized,
): { sources: string[]; partners: string[] } | null {
  const walks = objs(field(j.view, "crosswalks")).filter((c) => {
    const forms = arr(field(c, "forms"));
    return (
      field(c, "space") === space &&
      forms.length === 2 &&
      ((forms[0] === a.form && forms[1] === b.form) || (forms[0] === b.form && forms[1] === a.form))
    );
  });
  if (!walks.length) return null;
  const formByName = new Map(formsOf(j, space).map((f) => [field(f, "form"), f]));
  const norm = (form: string, value: unknown): string | null => {
    const f = formByName.get(form);
    return f && typeof value === "string" ? matchForm(f, value) : null;
  };
  const partners = new Set<string>();
  for (const c of walks) {
    // The pair's values are read in the crosswalk's own order of forms, whichever end comes first.
    const aFirst = arr(field(c, "forms"))[0] === a.form;
    for (const p of arr(field(c, "pairs"))) {
      if (!Array.isArray(p) || p.length < 2) continue;
      const [mine, theirs] = aFirst
        ? [norm(a.form, p[0]), norm(b.form, p[1])]
        : [norm(a.form, p[1]), norm(b.form, p[0])];
      if (mine !== null && mine === a.normal && theirs !== null) partners.add(theirs);
    }
  }
  return { sources: walks.map((c) => str(field(c, "source")) ?? ""), partners: [...partners] };
}

type Judged = { readonly ok: true } & PairJudgment;

const verdict = (v: PairVerdict, extra: Omit<PairJudgment, "verdict" | "counts"> = {}): Judged => ({
  ok: true,
  verdict: v,
  counts: v === "shared",
  ...extra,
});

// canon:cnh003 — A match counts only when the referent agrees in two independent systems
// canon:s08k24 — The judgment runs in a fixed order: form, value, independence of the systems, referent
// canon:wwwc20 — A "no" always says which kind it is
export function judgePair(
  j: Jurisdiction,
  space: IdSpace,
  first: PairEnd,
  second: PairEnd,
  reading: ReferentReading | null,
): Judged | EndNotInSpace {
  const a = first.recognized;
  const b = second.recognized;
  if (a.space !== space) return { ok: false, code: "end_not_in_space", end: "first" };
  if (b.space !== space) return { ok: false, code: "end_not_in_space", end: "second" };

  let crosswalks: { crosswalks: readonly string[] } | Record<string, never> = {};
  if (a.form !== b.form) {
    const cw = throughCrosswalk(j, space, a, b);
    if (!cw) return verdict("forms_unjoined");
    if (!cw.partners.length) return verdict("forms_unjoined", { crosswalks: cw.sources });
    if (!cw.partners.includes(b.normal)) return verdict("values_differ", { crosswalks: cw.sources, nearMiss: false });
    crosswalks = { crosswalks: cw.sources };
  } else if (a.normal !== b.normal) {
    // A difference only in leading zeros is named, and never counted: a digit is never folded.
    return verdict("values_differ", { nearMiss: unpadAll(a.normal) === unpadAll(b.normal) });
  }

  // canon:zp2dm6 — Two publications of one source are one system
  if (first.system.origin === null) return verdict("system_undetermined", { ...crosswalks, end: "first" });
  if (second.system.origin === null) return verdict("system_undetermined", { ...crosswalks, end: "second" });
  if (first.system.origin === second.system.origin) return verdict("same_system", crosswalks);

  // canon:qpehrt — Each space carries its own check that the referent agrees
  if (space === "fund") {
    const na = normName(first.fundName);
    const nb = normName(second.fundName);
    if (!na || !nb) return verdict("fund_name_absent", crosswalks);
    if (na === nb) return verdict("shared", { ...crosswalks, referent: { by: "fund_name", agrees: true } });
  }

  // canon:c6f96m — No machine reads a referent; a caller's referent reading is labeled the caller's
  if (reading === "agrees")
    return verdict("shared", { ...crosswalks, referent: { by: "caller_reading", agrees: true } });
  if (reading === "disagrees")
    return verdict("referent_disagrees", { ...crosswalks, referent: { by: "caller_reading", agrees: false } });
  return verdict("referent_unread", crosswalks);
}
