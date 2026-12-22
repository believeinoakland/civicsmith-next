// The facts of a case's chain as the grading method reads them, each taken from the one place the document states it.

import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ChainFacts, CreditLevel, LegFacts } from "@civicsmith/slice-basis";
import type { CaseCalculation, CaseDocument, CaseLeg, ChainFinding, Material, MemberAttestation } from "../contract.ts";

// How much each level says of who the member is, the least first.
// canon:31kwke — Attribution level
const LEVELS: readonly CreditLevel[] = ["team", "project", "cover", "name"];

const byKey = <K, T>(all: readonly T[], keyOf: (one: T) => K): ReadonlyMap<K, T> => {
  const map = new Map<K, T>();
  for (const one of all) if (!map.has(keyOf(one))) map.set(keyOf(one), one);
  return map;
};

/** What a document lists, found by key. `byDigest` finds a document or observation by its own digest or its text's. */
export type Lists = {
  readonly materials: ReadonlyMap<Sha256Hex, Material>;
  readonly byDigest: ReadonlyMap<Sha256Hex, readonly Material[]>;
  readonly calculations: ReadonlyMap<string, CaseCalculation>;
  readonly answering: ReadonlyMap<string, ChainFinding>;
};

export function listsOf(document: CaseDocument): Lists {
  const byDigest = new Map<Sha256Hex, Material[]>();
  for (const material of document.materials)
    for (const digest of new Set([material.sha256, material.text ?? material.sha256])) {
      const held = byDigest.get(digest);
      if (held === undefined) byDigest.set(digest, [material]);
      else held.push(material);
    }
  return {
    materials: byKey(document.materials, (one) => one.sha256),
    byDigest,
    calculations: byKey(document.calculations, (one) => one.calculation),
    answering: byKey(document.chain, (one) => one.inquiry),
  };
}

/** The captures a leg says it rests on, whether the case lists them or not. For content that is the version cited or,
 *  where that is undetermined, its passages'. */
export function capturesOf(leg: CaseLeg): readonly Sha256Hex[] {
  if ("version" in leg)
    return leg.version === "undetermined"
      ? [...new Set(leg.passages.map((passage) => passage.capture))]
      : [leg.version.capture];
  if ("standard" in leg) return leg.standard.heldIn;
  if ("occurrence" in leg) return leg.occurrence.heldIn;
  if ("connection" in leg) return leg.connection.heldIn;
  return [];
}

/** The documents and observations of the case that a leg's evidence is taken from. A calculation's are those one of
 *  its inputs was read from, known by the document's digest or its text's, or named as what keeps the input back. */
export function materialsOf(lists: Lists, leg: CaseLeg): readonly Material[] {
  if (leg.target.kind === "calculation") {
    const inputs = lists.calculations.get(leg.target.calculation)?.inputs ?? [];
    const read = inputs.flatMap(({ sha256, carried }) => [
      ...(lists.byDigest.get(sha256) ?? []),
      ...(carried === true ? [] : (lists.byDigest.get(carried.notCarried) ?? [])),
    ]);
    return [...new Set(read)];
  }
  return capturesOf(leg).flatMap((capture) => lists.materials.get(capture) ?? []);
}

/** The digests that no file may be carried under: the original of each thing that travels as a copy or as its
 *  fingerprint, and its text. What something carried whole is, or has as its text, is that thing's own. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
export function withheldDigests({ materials }: CaseDocument): ReadonlyMap<Sha256Hex, Material> {
  const digestsOf = ({ sha256, text }: Material): readonly Sha256Hex[] => (text === null ? [sha256] : [sha256, text]);
  const withheld = new Map<Sha256Hex, Material>();
  for (const one of materials)
    if (one.travels.as !== "whole") for (const digest of digestsOf(one)) withheld.set(digest, one);
  for (const one of materials)
    if (one.travels.as === "whole") for (const digest of digestsOf(one)) withheld.delete(digest);
  return withheld;
}

/** The level of the member who vouches for a document or observation: of several, the one that says most. */
const creditOf = (material: Material): CreditLevel | null =>
  material.attestations
    .filter((one): one is MemberAttestation => one.by === "member")
    .map((one) => one.credit.level)
    .reduce<CreditLevel | null>(
      (most, level) => (most === null || LEVELS.indexOf(level) > LEVELS.indexOf(most) ? level : most),
      null,
    );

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
    const held = "version" in leg || "standard" in leg || "occurrence" in leg || "connection" in leg;
    const unlisted = held && materials.length < Math.max(1, capturesOf(leg).length);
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
      sourceWithheld: materials.some((one) => one.source !== null && "withheld" in one.source),
      independentOf: leg.facts.independentOf,
      applied: leg.facts.applied,
    };
  };
  const facts = new Map<string, readonly LegFacts[]>();
  for (const { key, legs } of document.chain) if (!facts.has(key)) facts.set(key, legs.map(factsOf));
  return facts;
}
