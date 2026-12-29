// The findings of an edition as they are held beside its signed text, which stays in the file store: what a leg names,
// what the edition published of each, and what came of recreating it.
import type { ActNamed } from "@civicsmith/found-rule-questions";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { FrozenStrength } from "@civicsmith/slice-basis";
import type { CaseDocument, FindingRole } from "@civicsmith/slice-case-document";
import type { Material } from "@civicsmith/slice-case-facts";
import { caseFilePath, type Manifest } from "@civicsmith/slice-case-judging";
import { isPublished, type Publication } from "@civicsmith/slice-publication";
import type { FindingMark, ImportedFindingId, MarkCounts, OutcomeInHand } from "../contract.ts";
import type { Beneath, OursLeg } from "./gaps.ts";
import { type HeldState, runIn } from "./state.ts";
import { CALCULATION, CHECKED, FINDING, FINDING_CHECKED, MATERIAL } from "./tables.ts";
import { keepPieces } from "./texts.ts";
import { json, jsonOrNull, written } from "./values.ts";

export type FindingHeld = Beneath & {
  readonly n: number;
  readonly finding: ImportedFindingId;
  readonly key: string;
  readonly role: FindingRole | "beneath";
  readonly claim: string;
  readonly published: FrozenStrength | null;
  readonly legs: number;
  /** What it and those beneath it rest on, by the places of the case's documents and observations. */
  readonly rests: readonly number[];
};
export const findingRead = (row: Row): FindingHeld => ({
  n: Number(row.n),
  finding: String(row.finding) as ImportedFindingId,
  key: String(row.key),
  role: String(row.role) as FindingHeld["role"],
  claim: String(row.claim),
  published: jsonOrNull(row.published),
  legs: Number(row.legs),
  beneath: json(row.beneath),
  ours: json(row.ours),
  rests: json(row.rests),
});
/** A finding of an edition by the name a leg gives it, never by its key in the document. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export function findingHeld(state: HeldState, edition: string, finding: string): FindingHeld | null {
  const row = state.row(sql`SELECT * FROM ${FINDING} WHERE edition = ${edition} AND finding = ${finding}`);
  return row === null ? null : findingRead(row);
}
export const findingsHeld = (state: HeldState, edition: string): readonly FindingHeld[] =>
  state.rows(sql`SELECT * FROM ${FINDING} WHERE edition = ${edition} ORDER BY n`).map(findingRead);

export function markOf(state: HeldState, edition: string, finding: string): FindingMark {
  const row = state.row(sql`SELECT result FROM ${FINDING_CHECKED} WHERE edition = ${edition} AND finding = ${finding}`);
  return row === null ? "not_yet_checked" : (String(row.result) as FindingMark);
}
/** How an edition's findings came out, all `null` until it is checked. */
// canon:5ph26k — A case has no strength of its own
export function marksOf(state: HeldState, edition: string): MarkCounts {
  const findings = Number(state.row(sql`SELECT count(*) AS n FROM ${FINDING} WHERE edition = ${edition}`)?.n ?? 0);
  if (!state.has(sql`SELECT 1 AS checked FROM ${CHECKED} WHERE edition = ${edition}`))
    return { findings, recreated: null, recreated_in_part: null, did_not_recreate: null };
  const counts = new Map(
    state
      .rows(sql`SELECT result, count(*) AS n FROM ${FINDING_CHECKED} WHERE edition = ${edition} GROUP BY result`)
      .map((row) => [String(row.result), Number(row.n)]),
  );
  const of = (result: string): number => counts.get(result) ?? 0;
  return {
    findings,
    recreated: of("recreated"),
    recreated_in_part: of("recreated_in_part"),
    did_not_recreate: of("did_not_recreate"),
  };
}

// ---- what is taken from the signed text ----

/** The legs of a finding that rest on an edition this team published. */
// canon:a51ta6 — Each team keeps its own accepted body of work
const oursIn = (publication: Publication, ours: string | null, chain: CaseDocument["chain"][number]): OursLeg[] =>
  chain.legs.flatMap((leg, at) => {
    if (leg.target.kind !== "imported_finding" || !("accepted" in leg) || leg.accepted.team !== ours) return [];
    const ref = { case: leg.accepted.case as OursLeg["case"], edition: leg.accepted.edition };
    return isPublished(publication, ref) ? [{ leg: at, ...ref, finding: leg.target.finding }] : [];
  });

/** Writes beside an edition what its signed text says that is read without it. */
export function keepFacts(
  state: HeldState,
  tx: Transaction,
  edition: string,
  document: CaseDocument,
  manifest: Manifest,
): void {
  const { publication, team } = state.given;
  const own = new Map(document.findings.map((finding) => [finding.key, finding]));
  const restsOn = restingIn(document);
  for (const [n, chain] of document.chain.entries()) {
    const finding = own.get(chain.key);
    const beneath = chain.legs.flatMap(({ target }) => {
      const on = target.kind === "inquiry" ? target.inquiry : null;
      const found = on === null ? undefined : document.chain.find(({ inquiry }) => inquiry === on);
      return found === undefined ? [] : [found.key];
    });
    const ours = oursIn(publication, team(), chain);
    const published = finding === undefined ? null : written(finding.strength);
    runIn(
      tx,
      sql`INSERT INTO ${FINDING} (edition, n, finding, key, role, claim, published, legs, beneath, ours, rests) VALUES (${edition}, ${n + 1}, ${chain.inquiry}, ${chain.key}, ${finding?.role ?? "beneath"}, ${chain.claim}, ${published}, ${chain.legs.length}, ${written(beneath)}, ${written(ours)}, ${written(restsOn(chain))})`,
    );
  }
  for (const [n, calculation] of document.calculations.entries()) {
    runIn(
      tx,
      sql`INSERT INTO ${CALCULATION} (edition, n, calculation) VALUES (${edition}, ${n + 1}, ${calculation.calculation})`,
    );
    keepPieces(tx, edition, `states:${n + 1}`, written(calculation));
  }
  const listed = new Set(manifest.files.map(({ path }) => path));
  for (const [n, material] of document.materials.entries()) {
    const path = carriedAt(material);
    const text = caseFilePath({ is: "extracted_text", material: material.sha256 });
    runIn(
      tx,
      sql`INSERT INTO ${MATERIAL} (edition, n, sha, title, letter, path, text_path) VALUES (${edition}, ${n + 1}, ${material.sha256}, ${material.title}, ${material.is === "observation" ? null : material.captureGrade}, ${path !== null && listed.has(path) ? path : null}, ${listed.has(text) ? text : null})`,
    );
  }
  keepPieces(tx, edition, "lens", written(document.lens));
  keepPieces(tx, edition, "outcomes", written(outcomesIn(document)));
}
/** An act as a case that carries no numbers of it tells it: nothing settles that another is the same. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
const actUnsettled = (office: string): ActNamed => ({
  ...{ kind: null, days: null, office: { name: office, numbers: [] }, concerned: [], parties: [] },
  ...{ within: null, rows: [], settles: false },
});
/** Each outcome that the text states of an act by a rule. */
function outcomesIn({ determinations, chain }: CaseDocument): readonly OutcomeInHand[] {
  const ids = new Map(chain.map(({ key, inquiry }) => [key, inquiry as unknown as ImportedFindingId]));
  return determinations.flatMap(({ act, rests, rules = [] }, determination) => {
    const findings = rests.flatMap((on) => (on.from === "this_case" ? (ids.get(on.finding) ?? []) : []));
    return rules.flatMap((rule, norm): readonly OutcomeInHand[] =>
      "none" in rule
        ? []
        : [
            {
              ...{ at: { determination, norm }, act: actUnsettled(act.office), portion: rule.portion },
              ...{ list: rule.list, part: rule.part, reads: rule.worked.states.is, findings },
              restsElsewhere: findings.length < rests.length,
            },
          ],
    );
  });
}
/** Which documents and observations a finding rests on, itself or by what is beneath it, each by its place in the case,
 *  from one. Whatever its legs and their calculations name by an id or a fingerprint of the case's own is taken, however
 *  a leg of its kind says it. */
function restingIn(document: CaseDocument): (chain: CaseDocument["chain"][number]) => readonly number[] {
  const places = new Map<string, number>();
  for (const [n, { sha256, document: id }] of document.materials.entries())
    for (const name of [sha256, id]) places.set(name, n + 1);
  const within = new Map<string, unknown>([
    ...document.chain.map(({ inquiry, legs }) => [inquiry, legs] as const),
    ...document.calculations.map((one) => [one.calculation, one] as const),
  ]);
  const named = new Map([...within].map(([id, of]) => [id, textsIn(of)]));
  return ({ inquiry }) => {
    const all = new Set<string>([inquiry]);
    const found = new Set<number>();
    for (const id of all)
      for (const text of named.get(id) ?? []) {
        const place = places.get(text);
        if (place !== undefined) found.add(place);
        if (within.has(text)) all.add(text);
      }
    return [...found].sort((a, b) => a - b);
  };
}
/** Every text in a value, each once. */
function textsIn(value: unknown, into = new Set<string>()): ReadonlySet<string> {
  if (typeof value === "string") into.add(value);
  else if (typeof value === "object" && value !== null) for (const one of Object.values(value)) textsIn(one, into);
  return into;
}
/** Where the file of a document or observation is carried: its original, or the copy that stands in its place; `null`
 *  where the case names it alone. */
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
function carriedAt({ sha256: material, travels }: Material): string | null {
  const at = (is: "original" | "copy") => caseFilePath({ is, material });
  if (travels.as === "whole") return at("original");
  return travels.as === "photo_copy" || travels.as === "cleaned_copy" || travels.as === "covered_copy"
    ? at("copy")
    : null;
}
/** The words by which an edition says what changed in it. */
export const whatChanged = (document: CaseDocument): readonly string[] =>
  document.statements.what_changed.map(({ text }) => text);
