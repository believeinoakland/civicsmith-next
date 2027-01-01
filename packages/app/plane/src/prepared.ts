// What the root makes of a project's prepared cases for the packages beneath and above them: what members did to prepare
// one, as whoever counts the weeks of work reads it; the held cases that a determination may rest on; and what cases state
// of a rule, by which an action may say that it was not followed.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CasesStating } from "@civicsmith/slice-action-keeping";
import { acknowledgedAfter, type Checking } from "@civicsmith/slice-case-checks";
import { type Evidencing, evidenceMovedAfter } from "@civicsmith/slice-case-evidence";
import {
  heldFindings,
  heldMovedAfter,
  heldNow,
  heldStateOf,
  type Preparing,
  preparationsWorkedAfter,
  rulesInCases,
} from "@civicsmith/slice-case-preparation";
import type { HeldCases } from "@civicsmith/slice-determinations";
import type { PreparationsWorked, RowsWorked } from "@civicsmith/slice-network";

type Positioned = { readonly position: number; readonly at: ReturnType<RowsWorked>[number]["at"] };
/** A feed of one project whose every entry is a member's own act, as rows worked on. */
const rowsOf =
  <T extends Positioned>(
    project: Id<string>,
    read: (after: number | null, limit: number) => readonly T[],
    row: (one: T) => string,
  ): RowsWorked =>
  (after, limit) =>
    read(after, limit).map((one) => ({
      position: one.position,
      row: row(one),
      project,
      at: one.at,
      byMember: true,
    }));

/** What members did to prepare a project's cases, by the package that keeps each part of it. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export const preparationsWorked = (
  family: { readonly evidencing: Evidencing; readonly checking: Checking; readonly preparing: Preparing },
  project: Id<string>,
): PreparationsWorked => ({
  evidence: rowsOf(
    project,
    (after, limit) =>
      evidenceMovedAfter(family.evidencing, project, after as Parameters<typeof evidenceMovedAfter>[2], limit).moved,
    ({ draft }) => draft,
  ),
  checks: rowsOf(
    project,
    (after, limit) =>
      acknowledgedAfter(family.checking, project, after as Parameters<typeof acknowledgedAfter>[2], limit).worked,
    ({ draft }) => draft,
  ),
  prepared: rowsOf(
    project,
    (after, limit) =>
      preparationsWorkedAfter(family.preparing, project, after as Parameters<typeof preparationsWorkedAfter>[2], limit)
        .worked,
    ({ preparation }) => preparation,
  ),
});

/** The held cases, as `slice/determinations` asks for them. */
// canon:zx7qjw — A determination rests on published, held or accepted findings
export const heldCasesOf = (preparing: Preparing): HeldCases => ({
  findings: (ctx, project, question) => heldFindings(preparing, ctx, project, question),
  stands: (project, preparation) => heldStateOf(preparing, project, preparation),
  now: (project, pinned) => heldNow(preparing, project, pinned),
  movedAfter: (project, after, limit) =>
    heldMovedAfter(preparing, project, after as Parameters<typeof heldMovedAfter>[2], limit),
});

/** Which outcomes of a rule the cases state, as `slice/action-keeping` asks for them. The ids are those that the record
 *  gave the case. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
export const casesStating =
  (preparing: Preparing): CasesStating =>
  (project, norm) =>
    rulesInCases(preparing, project, norm) as ReturnType<CasesStating>;
