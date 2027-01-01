// What a case lists, and the facts of its chain as the grading method reads them, each taken from the one place the
// document states it.

import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ChainFacts, CreditLevel, LegFacts, WithheldAs } from "@civicsmith/slice-basis";
import type { CaseLeg, Material, RegisterExtract } from "@civicsmith/slice-case-facts";
import type { CaseDocument, CaseLists, CaseRule } from "../contract.ts";

// How much each level says of who the member is, the least first.
// canon:31kwke — Attribution level
const LEVELS: readonly CreditLevel[] = ["team", "project", "cover", "name"];

// Of what a leg is taken from, that which costs it a letter counts first.
const LOST_FIRST: readonly WithheldAs[] = ["document", "shown_genuine", "account"];

const byKey = <K, T>(all: readonly T[], keyOf: (one: T) => K): ReadonlyMap<K, T> => {
  const map = new Map<K, T>();
  for (const one of all) if (!map.has(keyOf(one))) map.set(keyOf(one), one);
  return map;
};

export function listsOf(document: CaseDocument): CaseLists {
  return {
    materials: byKey(document.materials, (one) => one.sha256),
    calculations: byKey(document.calculations, (one) => one.calculation),
    answering: byKey(document.chain, (one) => one.inquiry),
  };
}

export function capturesOf(lists: CaseLists, leg: CaseLeg): readonly Sha256Hex[] {
  if ("version" in leg)
    return leg.version === "undetermined"
      ? [...new Set(leg.passages.map((passage) => passage.capture))]
      : [leg.version.capture];
  if ("standard" in leg) return leg.standard.heldIn;
  if ("occurrence" in leg) return leg.occurrence.heldIn;
  if ("connection" in leg) return leg.connection.heldIn;
  if (leg.target.kind === "calculation") {
    const inputs = lists.calculations.get(leg.target.calculation)?.inputs ?? [];
    return [...new Set(inputs.flatMap(({ readFrom }) => readFrom))];
  }
  return [];
}

/** A rule gives each of its documents under the one name, wherever in it that stands. */
export function documentsOfRule(rule: CaseRule): ReadonlySet<Sha256Hex> {
  const found = new Set<Sha256Hex>();
  const gather = (value: unknown): void => {
    if (typeof value !== "object" || value === null) return;
    for (const [name, one] of Object.entries(value))
      if (name === "document" && typeof one === "string") found.add(one as Sha256Hex);
      else gather(one);
  };
  if (!("none" in rule)) gather([rule.heldIn, rule.answers, rule.by]);
  return found;
}

export const rowsOf = ({ travels }: Material): readonly RegisterExtract[] =>
  travels.as === "register_extract" ? travels.rows : [];

/** Whether a document or an account came from somebody the case does not name. */
export const isUnnamed = (material: Material): material is Extract<Material, { readonly earlierTimestamp: unknown }> =>
  material.source !== null && "withheld" in material.source;

/** What a document or account is where its source is withheld, or `null` where it is not. */
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
export function withheldAs({ is, source }: Material): WithheldAs | null {
  if (source === null || !("withheld" in source)) return null;
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  return is === "observation"
    ? "account"
    : "genuine" in source && source.genuine !== null
      ? "shown_genuine"
      : "document";
}

/** The level of the member who vouches for a document or observation: of several, the one that says most. For one from
 *  an unnamed source only a member who knows them does, and with none the team's word is all there is; but a document
 *  shown to be genuine has what shows it for a voucher, and needs none who is not named. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
function creditOf(material: Material): CreditLevel | null {
  const levels = material.attestations.flatMap((one) =>
    one.by === "member" && !("knowsSource" in one && !one.knowsSource) ? [one.credit.level] : [],
  );
  const most = LEVELS.findLast((level) => levels.includes(level)) ?? null;
  if (withheldAs(material) === "shown_genuine") return most === "team" || most === "project" ? null : most;
  return most ?? (withheldAs(material) === null ? null : "team");
}

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export function chainFacts(document: CaseDocument): ChainFacts {
  const lists = listsOf(document);

  const inherits = (leg: CaseLeg): LegFacts["inherits"] => {
    if ("published" in leg) return { from: "edition", strength: leg.published.strength };
    if ("accepted" in leg) return { from: "edition", strength: leg.accepted.strength };
    if (leg.target.kind !== "inquiry") return null;
    const finding = lists.answering.get(leg.target.inquiry);
    return finding === undefined ? { from: "unread" } : { from: "finding", finding: finding.key };
  };

  /** What the material that a leg is taken from says of it. */
  type Taken = Pick<LegFacts, "testimony" | "credit" | "sourceWithheld"> & { readonly unlisted: boolean };
  const takenFrom = (leg: CaseLeg): Taken => {
    const captures = capturesOf(lists, leg);
    const materials = captures.flatMap((capture) => lists.materials.get(capture) ?? []);
    // Where a leg is taken from several, it is no better placed than the one that says least of its voucher.
    const credit = materials
      .map(creditOf)
      .filter((level) => level !== null)
      .reduce<CreditLevel | null>(
        (least, level) => (least === null || LEVELS.indexOf(level) < LEVELS.indexOf(least) ? level : least),
        null,
      );
    // A calculation may be read from no document at all, and every other leg on evidence names one.
    const least = "version" in leg || "standard" in leg || "occurrence" in leg || "connection" in leg ? 1 : 0;
    const unlisted = materials.length < Math.max(least, captures.length);
    return {
      unlisted,
      // canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
      testimony: !unlisted && "version" in leg && materials.some((one) => one.is === "observation"),
      credit,
      // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
      sourceWithheld: LOST_FIRST.find((as) => materials.some((one) => withheldAs(one) === as)) ?? null,
    };
  };
  // Any number of legs may rest on one calculation, and it may be read from any number of documents.
  const ofCalculations = new Map<string, Taken>();
  const taken = (leg: CaseLeg): Taken => {
    if (leg.target.kind !== "calculation") return takenFrom(leg);
    const known = ofCalculations.get(leg.target.calculation) ?? takenFrom(leg);
    ofCalculations.set(leg.target.calculation, known);
    return known;
  };

  const factsOf = (leg: CaseLeg): LegFacts => {
    const { unlisted, testimony, credit, sourceWithheld } = taken(leg);
    return {
      kind: leg.target.kind,
      role: leg.role,
      ground: leg.ground,
      hunch: leg.facts.hunch,
      own: unlisted ? { capture: [], connection: [] } : leg.facts.own,
      testimony,
      inherits: inherits(leg),
      credit,
      sourceWithheld,
      independentOf: leg.facts.independentOf,
      applied: leg.facts.applied,
    };
  };
  const facts = new Map<string, readonly LegFacts[]>();
  for (const { key, legs } of document.chain) if (!facts.has(key)) facts.set(key, legs.map(factsOf));
  return facts;
}
