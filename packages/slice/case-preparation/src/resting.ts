// What is told of prepared cases to the packages whose records rest on one, to the one that limits documents, to the one
// that keeps litigation holds, and to whoever counts the weeks a project's members worked.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { caseStates, seenOfCase } from "@civicsmith/slice-case-checks";
import { CASE_PREPARATION_PAGE_MAX } from "@civicsmith/slice-case-evidence";
import type * as C from "../contract.ts";
import { type Held, heldBy, isOpen, lastingOf, unended } from "./held.ts";
import { positionIn, State } from "./state.ts";
import { ENDED, EXPUNGED, PREPARED } from "./tables.ts";
import { fromJson, limitOf, text } from "./values.ts";
import { toldOf } from "./voiding.ts";

// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const heldFindings: typeof C.heldFindings = (preparing, ctx, project, question) => {
  const state = State.of(preparing);
  if (!text(project) || !text(question) || positionIn(state, ctx, String(project)) === null)
    return { held: [], untold: false };
  const held: C.HeldFinding[] = [];
  let untold = false;
  for (const one of unended(state, String(project), String(question))) {
    const pinned = one.findings.find(({ finding }) => finding === question);
    if (pinned === undefined || !seenOfCase(state.given.checking, ctx, one.pins).findings.includes(pinned.finding))
      continue;
    const { is } = toldOf(state, one).stands;
    const { finding, version, role } = pinned;
    if (is === "held")
      held.push({ preparation: one.preparation, as: one.as, finding, version, role, checkedAt: one.at });
    else if (is === "undetermined") untold = true;
  }
  return { held, untold };
};

export const heldStateOf: typeof C.heldStateOf = (preparing, project, preparation) => {
  const state = State.of(preparing);
  const held = heldBy(state, project, preparation);
  return held === null ? null : lastingOf(state, held);
};

// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
export const heldMovedAfter: typeof C.heldMovedAfter = (preparing, project, after, limit) => {
  const moved = State.of(preparing)
    .rows(
      project,
      sql`SELECT e.preparation, e.became, e.act, e.causes, e.findings, e.at, p.case_id, p.edition FROM ${ENDED} e JOIN ${PREPARED} p ON p.project = e.project AND p.preparation = e.preparation WHERE e.project = ${project} AND e.act > ${after ?? 0} ORDER BY e.act LIMIT ${limitOf(limit, CASE_PREPARATION_PAGE_MAX)}`,
    )
    .map((row) => ({
      position: Number(row.act) as C.PreparationPosition,
      preparation: String(row.preparation) as C.PreparationId,
      state:
        row.became === "published"
          ? { is: "published" as const, as: { case: String(row.case_id) as Id<"CASE">, edition: Number(row.edition) } }
          : {
              is: "void" as const,
              why: fromJson<readonly C.VoidCause[]>(row.causes),
              findings: fromJson<Extract<C.HeldState, { is: "void" }>["findings"]>(row.findings),
            },
      at: String(row.at) as Instant,
    }));
  return { moved, next: moved.at(-1)?.position ?? after };
};

type Asked = Parameters<ReturnType<typeof C.preparationsResting>>;
/** The cases of other projects than those named that no void was written of and that state one of the documents, or of
 *  which that can't be told (`isTold`). */
function* stating(state: State, [documents, within, projects]: Asked): Generator<{ held: Held; isTold: boolean }> {
  for (const project of projects) {
    if (within.includes(project)) continue;
    for (const held of unended(state, project)) {
      const states = caseStates(state.given.checking, held.pins, documents);
      if (states !== false) yield { held, isTold: states !== null };
    }
  }
}

/** The reader is asked within the transaction that limits documents, so it writes nothing: a void found by how things
 *  stand at this instant alone reads undetermined, and the case counts as resting on what it states until a look has
 *  written it. Its `look`, asked before such a transaction, does. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const preparationsResting: typeof C.preparationsResting = (preparing) => {
  const state = State.of(preparing);
  const reader = (...asked: Asked) => {
    const rests: Id<string>[] = [];
    for (const { held, isTold } of stating(state, asked)) {
      if (!isOpen(lastingOf(state, held))) continue;
      if (!isTold) return null;
      rests.push(held.preparation);
    }
    return rests;
  };
  const look = (...asked: Asked) => {
    for (const { held } of [...stating(state, asked)]) toldOf(state, held);
  };
  return Object.assign(reader, { look });
};

export const preparationsWorkedAfter: typeof C.preparationsWorkedAfter = (preparing, project, after, limit) => {
  const from = after ?? 0;
  const worked = State.of(preparing)
    .rows(
      project,
      sql`SELECT position, preparation, at FROM (SELECT act AS position, preparation, named_at AS at FROM ${PREPARED} WHERE project = ${project} AND act > ${from} UNION ALL SELECT act, preparation, at FROM ${ENDED} WHERE project = ${project} AND act > ${from} AND instr(causes, '"ended"') > 0 UNION ALL SELECT position, preparation, at FROM ${EXPUNGED} WHERE project = ${project} AND position > ${from}) ORDER BY position LIMIT ${limitOf(limit, CASE_PREPARATION_PAGE_MAX)}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.PreparationPosition,
      preparation: String(row.preparation) as C.PreparationId,
      at: String(row.at) as Instant,
    }));
  return { worked, next: worked.at(-1)?.position ?? after };
};

// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const preparedCaseSeen: typeof C.preparedCaseSeen = (preparing, ctx, project, id) => {
  const state = State.of(preparing);
  if (!text(project) || !text(id) || positionIn(state, ctx, String(project)) === null) return null;
  const [row] = state.rows(
    String(project),
    sql`SELECT case_id FROM ${PREPARED} WHERE project = ${String(project)} AND case_id = ${String(id)} LIMIT 1`,
  );
  return row === undefined ? null : { case: String(row.case_id) as Id<"CASE">, project: String(project) as Id<string> };
};
