// What the packages that rest on a held case, keep litigation holds or limit documents ask of the prepared cases here,
// and the two slots higher packages fill.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type ExpungeGround, sql } from "@civicsmith/kernel-store";
import { questionOf } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { CASE_PREPARATION_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { entered } from "./sight.ts";
import { type Prepared, preparedAt, preparedOf, standsNow } from "./standing.ts";
import { PreparingState, type Shelf } from "./state.ts";
import { EXPUNGING, MOVED, PREPARATION } from "./tables.ts";
import { json, limitOf, textOrNull } from "./values.ts";

const heldIn = (shelf: Shelf): readonly Prepared[] =>
  shelf
    .rows(sql`SELECT * FROM ${PREPARATION} WHERE project = ${shelf.project} AND stands = 'held' ORDER BY n DESC`)
    .map(preparedOf);
const isProject = (state: PreparingState, project: string): boolean =>
  state.given.everyProject().some((one) => one === project);

// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:8ghvb1 — Undetermined is a first-class answer
export const heldFindings: typeof C.heldFindings = (preparing, ctx, project, question) => {
  const state = PreparingState.of(preparing);
  const place = entered(state, ctx, project);
  if (place === null || typeof question !== "string" || !questionOf(state.given.inquiries, ctx, question).ok)
    return { held: [], untold: false };
  const held: C.HeldFinding[] = [];
  let untold = false;
  for (const one of heldIn(place.shelf)) {
    const pinned = one.pins.findings.find(({ finding }) => finding === question);
    if (pinned === undefined) continue;
    const { is } = standsNow(place.shelf, one);
    if (is === "undetermined") untold = true;
    if (is === "held") held.push({ preparation: one.id, as: one.at, ...pinned, checkedAt: one.when });
  }
  return { held, untold };
};

// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export const heldStateOf: typeof C.heldStateOf = (preparing, project, preparation) => {
  const state = PreparingState.of(preparing);
  if (!isProject(state, project)) return null;
  const shelf = state.shelf(project);
  const one = preparedAt(shelf, preparation);
  return one === null ? null : standsNow(shelf, one);
};

// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
export const heldMovedAfter: typeof C.heldMovedAfter = (preparing, project, after, limit) => {
  const state = PreparingState.of(preparing);
  if (!isProject(state, project)) return { moved: [], next: after };
  const shelf = state.shelf(project);
  const rows = shelf.rows(
    sql`SELECT * FROM ${MOVED} WHERE project = ${project} AND position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, CASE_PREPARATION_PAGE_MAX)}`,
  );
  const moved = rows.flatMap((row) => {
    const one = preparedAt(shelf, String(row.preparation));
    if (one === null) return [];
    const at = String(row.at) as Instant;
    const told =
      row.state === "published"
        ? ({ is: "published", as: one.at } as const)
        : ({ is: "void", why: one.why, findings: one.moved } as const);
    return [{ position: Number(row.position) as C.PreparationPosition, preparation: one.id, state: told, at }];
  });
  const last = rows.at(-1);
  return { moved, next: last === undefined ? after : (Number(last.position) as C.PreparationPosition) };
};

// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const preparedCaseSeen: typeof C.preparedCaseSeen = (preparing, ctx, project, id) => {
  const place = entered(PreparingState.of(preparing), ctx, project);
  if (place === null || typeof id !== "string") return null;
  const { shelf } = place;
  const row = shelf.row(
    sql`SELECT case_id FROM ${PREPARATION} WHERE project = ${shelf.project} AND case_id = ${id} LIMIT 1`,
  );
  const of = textOrNull<Id<"CASE">>(row?.case_id);
  return of === null ? null : { case: of, project: shelf.project };
};

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const preparationsResting: typeof C.preparationsResting = (preparing) => {
  const state = PreparingState.of(preparing);
  return (documents, within) => {
    const asked = new Set<string>(documents);
    // A prepared case is seen by its project's members alone, so one of a project named is inside.
    return state.given
      .everyProject()
      .filter((project) => !within.includes(project))
      .flatMap((project) =>
        heldIn(state.shelf(project))
          .filter(({ pins }) => pins.documents.some(({ document }) => asked.has(document)))
          .map(({ id }): Id<string> => id),
      );
  };
};

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const preparationsExpungedUnderHold: typeof C.preparationsExpungedUnderHold = (
  preparing,
  project,
  after,
  limit,
) => {
  const shelf = PreparingState.of(preparing).shelf(project);
  const rows = shelf.rows(
    sql`SELECT * FROM ${EXPUNGING} WHERE project = ${project} AND hold <> 'none' AND position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, CASE_PREPARATION_PAGE_MAX)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.position) as C.PreparationPosition,
    ground: json<ExpungeGround>(row.ground).ground,
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};

// canon:mdzrps — A published case's record of actions holds the team's outward acts only
export const registerOutwardActs: typeof C.registerOutwardActs = (preparing, reader) => {
  const state = PreparingState.of(preparing);
  if (state.outwardActs !== null) return refuse("outward_acts_registered");
  state.outwardActs = reader;
  return accept(true);
};
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
export const registerDeterminations: typeof C.registerDeterminations = (preparing, given) => {
  const state = PreparingState.of(preparing);
  if (state.determinations !== null) return refuse("determinations_registered");
  state.determinations = given;
  return accept(true);
};
