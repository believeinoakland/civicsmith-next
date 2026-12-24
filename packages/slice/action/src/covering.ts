// What a litigation hold covers, asked by whoever would remove or publish something. No sight is applied: nobody is told
// by it more than that a hold stands.
import type { Id } from "@civicsmith/kernel-grammar";
import { focusOf } from "@civicsmith/kernel-record";
import { type HoldCheck, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Action, actionHeld } from "./action.ts";
import { actionId } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import { ActionState } from "./state.ts";
import { ACTION, ENTRY, HOLD, NOTICE, PRESSURE, RECEIPT } from "./tables.ts";
import { idOf, textOrNull } from "./values.ts";

const anyStands = (state: ActionState): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${HOLD} WHERE released_at IS NULL LIMIT 1`) !== null;
/** Whether a hold stands on a project or on a case of it. */
const projectHeld = (state: ActionState, project: string): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${HOLD} WHERE released_at IS NULL AND kind IN ('project', 'case') AND project = ${project} LIMIT 1`,
  ) !== null;
/** Whether a hold stands on an action: on it, on an entry of it, on its project, or on a case of that project. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const isActionHeld = (state: ActionState, { id, project }: Pick<Action, "id" | "project">): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${HOLD} WHERE released_at IS NULL AND action = ${id} LIMIT 1`) !== null ||
  (project !== null && projectHeld(state, project));

/** The actions whose correspondence names a document, a taken-back entry's among them, since it stays readable. */
const actionsNaming = (state: ActionState, document: string): readonly Pick<Action, "id" | "project">[] =>
  state
    .rows(
      sql`SELECT action, project FROM ${ACTION} WHERE action IN (SELECT action FROM ${ENTRY} WHERE document = ${document} UNION SELECT action FROM ${RECEIPT} WHERE document = ${document})`,
    )
    .map((row) => ({ id: String(row.action) as Action["id"], project: textOrNull<Id<string>>(row.project) }));

/** Whether what holds a document apart from any action is covered: pressure recorded for a held project, or the notice
 *  a hold's members were sent. */
const isDocumentHeld = (state: ActionState, document: string): boolean =>
  state
    .rows(sql`SELECT bundle FROM ${PRESSURE} WHERE document = ${document} AND bundle IS NOT NULL`)
    .some((row) => projectHeld(state, String(row.bundle))) ||
  state.row(
    sql`SELECT 1 AS held FROM ${NOTICE} n JOIN ${HOLD} h ON h.hold = n.hold WHERE n.document = ${document} AND h.released_at IS NULL LIMIT 1`,
  ) !== null;

/** Whether a hold covers one bundle, or the action it is for; or, while any stands, what it belongs to can't be told. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export function covers(state: ActionState, bundle: Id<string>): boolean {
  if (!anyStands(state)) return false;
  const own = actionId(bundle);
  if (own !== null) {
    const action = actionHeld(state, own);
    return action === null || isActionHeld(state, action);
  }
  if (projectHeld(state, bundle)) return true;
  if (state.given.owners(bundle) !== null) return false;
  if (actionsNaming(state, bundle).some((action) => isActionHeld(state, action))) return true;
  if (isDocumentHeld(state, bundle)) return true;
  for (const source of state.bundles.values()) {
    const id = source(bundle);
    if (id === null) continue;
    const action = actionHeld(state, id);
    if (action === null || isActionHeld(state, action)) return true;
  }
  const focus = focusOf(state.given.record, bundle);
  return !focus.ok || focus.value.some((project) => projectHeld(state, project));
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const holdCheck: typeof C.holdCheck = (actions): HoldCheck => {
  const state = ActionState.of(actions);
  return async (target) => {
    try {
      return target.form === "whole" ? anyStands(state) : covers(state, target.bundle);
    } catch {
      return null;
    }
  };
};

// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
export const publicationHeld: typeof C.publicationHeld = (actions, project, of) => {
  const state = ActionState.of(actions);
  try {
    return (
      state.row(
        sql`SELECT 1 AS held FROM ${HOLD} WHERE released_at IS NULL AND ((kind = 'project' AND target = ${project}) OR (kind = 'case' AND target = ${of})) LIMIT 1`,
      ) !== null
    );
  } catch {
    return null;
  }
};

/** The projects of the things a hold may be asked of here, by their ids, for the record's own reader of a focus. */
export const focusOfAction = (state: ActionState) => (bundle: Id<string>) => {
  const row = state.row(sql`SELECT project FROM ${ACTION} WHERE action = ${bundle}`);
  if (row === null) return refuse("focus_unknown");
  return accept(row.project === null ? [] : [idOf(row.project)]);
};
