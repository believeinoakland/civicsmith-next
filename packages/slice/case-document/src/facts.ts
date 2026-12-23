// The facts of a case's chain as the grading method reads them, each taken from the one place the document states it.

import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ChainFacts, CreditLevel, LegFacts, WithheldAs } from "@civicsmith/slice-basis";
import type { CaseCalculation, CaseDocument, CaseLeg, ChainFinding, Material } from "../contract.ts";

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

/** What a document lists, found by key. */
export type Lists = {
  readonly materials: ReadonlyMap<Sha256Hex, Material>;
  readonly calculations: ReadonlyMap<string, CaseCalculation>;
  readonly answering: ReadonlyMap<string, ChainFinding>;
};

export function listsOf(document: CaseDocument): Lists {
  return {
    materials: byKey(document.materials, (one) => one.sha256),
    calculations: byKey(document.calculations, (one) => one.calculation),
    answering: byKey(document.chain, (one) => one.inquiry),
  };
}

/** The captures a leg says it rests on, whether the case lists them or not. For content that is the version cited or,
 *  where that is undetermined, its passages'; for a calculation, those its inputs say they were read from. */
export function capturesOf(lists: Lists, leg: CaseLeg): readonly Sha256Hex[] {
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

/** The documents and observations of the case that a leg's evidence is taken from. */
export const materialsOf = (lists: Lists, leg: CaseLeg): readonly Material[] =>
  capturesOf(lists, leg).flatMap((capture) => lists.materials.get(capture) ?? []);

/** The digests that no file may be carried under, each with the document or observation it is of, `null` for a
 *  workbook's: the original of each thing that does not travel whole, and its text; and each workbook as it was
 *  supplied, whatever else it is listed as, but for one that held nothing to clean. What something carried whole is, or has as its text, is otherwise that
 *  thing's own. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
// canon:cc06b1 — A workbook is a calculation whose engine is a held capture of a member's spreadsheet, keyed by that file
export function withheldDigests({ materials, calculations }: CaseDocument): ReadonlyMap<Sha256Hex, Material | null> {
  // A covered copy's text is its own, and is carried with it.
  const digestsOf = ({ sha256, text, travels }: Material): readonly Sha256Hex[] =>
    text === null || travels.as === "covered_copy" ? [sha256] : [sha256, text];
  const withheld = new Map<Sha256Hex, Material | null>();
  for (const one of materials)
    if (one.travels.as !== "whole") for (const digest of digestsOf(one)) withheld.set(digest, one);
  // A file that held nothing to clean is its own cleaned copy.
  for (const one of materials)
    if (one.travels.as === "cleaned_copy" && one.travels.nothingToClean) withheld.delete(one.sha256);
  for (const one of materials)
    if (one.travels.as === "whole") for (const digest of digestsOf(one)) withheld.delete(digest);
  for (const { workbook } of calculations)
    if (workbook !== null && !workbook.nothingToClean && !withheld.has(workbook.original))
      withheld.set(workbook.original, null);
  return withheld;
}

/** Which of the things outside the team that would vouch for its copy of a document the case lacks: that the copy
 *  existed by a time; and that an archive holds one of its own, which nobody could take of what came from no address.
 *  With none lacking the document is co-attested. */
// canon:jnt858 — A co-attested Grade B is sufficient to publish
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export const lackingOf = ({ attestations, origin }: Material): readonly ("timestamp" | "archive")[] =>
  (origin === null ? (["timestamp"] as const) : (["timestamp", "archive"] as const)).filter(
    (wanted) => !attestations.some(({ by }) => by === wanted),
  );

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

  const factsOf = (leg: CaseLeg): LegFacts => {
    const materials = materialsOf(lists, leg);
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
    const unlisted = materials.length < Math.max(least, capturesOf(lists, leg).length);
    return {
      kind: leg.target.kind,
      role: leg.role,
      ground: leg.ground,
      hunch: leg.facts.hunch,
      own: unlisted ? { capture: [], connection: [] } : leg.facts.own,
      // canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
      testimony: !unlisted && "version" in leg && materials.some((one) => one.is === "observation"),
      inherits: inherits(leg),
      credit,
      // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
      sourceWithheld: LOST_FIRST.find((as) => materials.some((one) => withheldAs(one) === as)) ?? null,
      independentOf: leg.facts.independentOf,
      applied: leg.facts.applied,
    };
  };
  const facts = new Map<string, readonly LegFacts[]>();
  for (const { key, legs } of document.chain) if (!facts.has(key)) facts.set(key, legs.map(factsOf));
  return facts;
}
