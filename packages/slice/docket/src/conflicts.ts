// The findings of a case's newest edition on which a conflict may have been found since it was signed: kept as the
// feed of conflicts is read, and, for what is not read yet, worked out from it at once, so that nothing owed waits for a
// consumer.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { ChainFinding } from "@civicsmith/slice-case-facts";
import {
  type ContradictionChanged,
  type ContradictionPosition,
  contradictionsChangedAfter,
  type Side,
} from "@civicsmith/slice-contradiction";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { everyCase, newestToStand, signedFacts } from "./cases.ts";
import type { DocketState } from "./state.ts";
import { CONFLICT } from "./tables.ts";

export const CONFLICTS = "conflicts";

/** A finding of an edition that a conflict may bear on, and when that conflict last changed. */
export type Marked = EditionRef & { readonly finding: Id<"INQ">; readonly candidate: string; readonly at: Instant };

/** The things a side names, by which a finding is known to hold it: none of an amount, which is held by what it was read
 *  from. */
function namedBy(side: Side): readonly string[] {
  if ("claim" in side) return [side.claim.question];
  if ("conclusion" in side) return [side.conclusion.question];
  if ("passage" in side) return [side.passage.document];
  return "rule" in side ? [side.rule.norm] : [];
}
/** The things a finding holds a side by: its own question, and what each leg of it names. */
function heldBy({ inquiry, legs }: ChainFinding): ReadonlySet<string> {
  const held = new Set<string>([inquiry]);
  for (const { target } of legs) {
    if (target.kind === "content") held.add(target.document);
    if (target.kind === "inquiry") held.add(target.inquiry);
    if (target.kind === "standard") held.add(target.norm);
  }
  return held;
}

/** The findings of a case, each member of it, with what its chain says of it. */
export const findingsOf = (document: CaseDocument): readonly ChainFinding[] =>
  document.findings.flatMap(({ key }) => document.chain.filter((one) => one.key === key));

type Standing = EditionRef & {
  readonly publishedAt: Instant;
  readonly findings: readonly (readonly [Id<"INQ">, ReadonlySet<string>])[];
};
function standingFindings(state: DocketState): readonly Standing[] {
  return [...everyCase(state)].flatMap((one): readonly Standing[] => {
    const edition = newestToStand(state, one);
    const document = edition === null ? null : signedFacts(state, edition);
    if (edition === null || document === null) return [];
    const findings = findingsOf(document).map((finding) => [finding.inquiry, heldBy(finding)] as const);
    return [{ case: one.id, edition: edition.edition, publishedAt: edition.publishedAt, findings }];
  });
}

/** What changes of conflicts mark. One that changed before an edition was published was that edition's to disclose. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
export function markedBy(state: DocketState, changes: readonly ContradictionChanged[]): readonly Marked[] {
  if (changes.length === 0) return [];
  const standing = standingFindings(state);
  return changes.flatMap(({ candidate, a, b, readFrom, at }) => {
    const named: readonly string[] = [...namedBy(a), ...namedBy(b), ...readFrom.a, ...readFrom.b];
    return standing
      .filter(({ publishedAt }) => at > publishedAt)
      .flatMap(({ case: of, edition, findings }) =>
        findings
          .filter(([, held]) => named.some((one) => held.has(one)))
          .map(([finding]) => ({ case: of, edition, finding, candidate, at })),
      );
  });
}
const CHANGES_AT_ONCE = 200;
export const conflictsAfter = (state: DocketState, after: string | null, limit = CHANGES_AT_ONCE) =>
  contradictionsChangedAfter(
    state.given.contradictions,
    after === null ? null : (Number(after) as ContradictionPosition),
    limit,
  );

/** Every finding marked now, the changes no consumer has read yet among them. */
export function markedNow(state: DocketState): readonly Marked[] {
  const kept = state.rows(sql`SELECT * FROM ${CONFLICT}`).map(
    (row): Marked => ({
      case: String(row.case_id) as Id<"CASE">,
      edition: Number(row.edition),
      finding: String(row.finding) as Id<"INQ">,
      candidate: String(row.candidate),
      at: String(row.at) as Instant,
    }),
  );
  const unread: ContradictionChanged[] = [];
  for (let after = state.reached(CONFLICTS); ; ) {
    const { changes, next } = conflictsAfter(state, after);
    unread.push(...changes);
    if (next === null || String(next) === after) break;
    after = String(next);
  }
  return [...kept, ...markedBy(state, unread)];
}
