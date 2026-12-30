// What the root makes of a project's prepared cases for the packages beneath and above them: what members did to prepare
// one, as whoever counts the weeks of work reads it; the held cases that a determination may rest on; and what cases state
// of a rule, by which an action may say that it was not followed.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CasesAccepted, CasesStating } from "@civicsmith/slice-action-keeping";
import { acknowledgedAfter, type Checking } from "@civicsmith/slice-case-checks";
import { type Evidencing, evidenceMovedAfter } from "@civicsmith/slice-case-evidence";
import {
  heldFindings,
  heldMovedAfter,
  heldStateOf,
  type Preparing,
  preparationsWorkedAfter,
  rulesInCases,
} from "@civicsmith/slice-case-preparation";
import type { HeldCases } from "@civicsmith/slice-determinations";
import { acceptedFindings, type Importing } from "@civicsmith/slice-import";
import {
  casesInHand,
  editionPage,
  type ImportsHeld,
  outcomesInHand,
  type PublisherSays,
} from "@civicsmith/slice-import-keeping";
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
/** The stake that a publisher declares in the matter of its case, as last read; one expunged here since is as unread. */
const stakeOf = (says: PublisherSays | null) => {
  const stake = says?.matterStake ?? "stake_untold";
  if (stake === "stake_none") return "none_declared";
  return stake !== "stake_untold" && "says" in stake ? { says: stake.says } : "not_read";
};
/** Which outcomes the accepted cases of other teams state, as `slice/action-keeping` asks for them: of the newest edition
 *  that this team knows of, not withdrawn, those whose every finding is accepted and rests on no other edition's. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export const casesAccepted =
  (held: ImportsHeld, importing: Importing): CasesAccepted =>
  () => {
    const accepted = acceptedFindings(importing);
    return [...casesInHand(held, "all")].flatMap(({ team, case: of, editions }) => {
      const [newest] = editions;
      if (newest === undefined || newest.publisher.newer !== null || newest.publisher.withdrawn !== null) return [];
      const { id, edition } = newest;
      const stake = stakeOf(editionPage(held, id).says);
      return outcomesInHand(held, id).flatMap(({ act, list, part, reads, findings: on, restsElsewhere }) => {
        const findings = on.map((finding) => ({ kind: "imported_finding", imported: id, edition, finding }) as const);
        const isCovered = !restsElsewhere && on.length > 0 && findings.every((one) => accepted(one)?.inForce === true);
        return isCovered ? [{ act, list, part, reads, in: { team, case: of, edition, findings, stake } }] : [];
      });
    });
  };
