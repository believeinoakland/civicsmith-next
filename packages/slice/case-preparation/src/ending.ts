// How a prepared case ends by something done with it: its edition published, or its hold ended by an owner; and what a
// litigation hold's release lets go. Its check found void is `voiding.ts`'s.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { caseWasPublished, tellOutcomes } from "@civicsmith/slice-case-checks";
import { CASE_PREPARATION_TEXT_MAX, creditsPublished } from "@civicsmith/slice-case-evidence";
import type * as C from "../contract.ts";
import { type Held, heldBy, isOpen, stateOf } from "./held.ts";
import { reached, shownAgain } from "./shown.ts";
import { keep, nextAct, runIn, State } from "./state.ts";
import { DEALT, ENDED, ENDED_WORDS, KEPT } from "./tables.ts";
import { accept, refuse, textOf, textRefused } from "./values.ts";
import { clearText, dropText, toldOf, writeVoid } from "./voiding.ts";

const REASON_MAX = CASE_PREPARATION_TEXT_MAX.reason;
/** How long after outcomes couldn't be told they are told again. */
const TOLD_AGAIN = 60 * 60 * 1000;

/** Closes a case whose edition is published, in one commit: its credits are permanent, its acknowledgments end, its
 *  outcomes are to be told, and its text, which the published record holds, goes. Its outcomes are told after that. A
 *  second time changes nothing. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:rmtktn — The consequences of a change are written before the record of the change
export function close(state: State, held: Held): void {
  const { evidencing, checking } = state.given;
  const { project } = held.draft;
  if (!held.closed)
    state.transact(null, project, (tx) => {
      creditsPublished(evidencing, tx, held.draft, held.as, held.evidencePins);
      caseWasPublished(checking, tx, held.draft, held.as, held.pins);
      dropText(tx, held);
      keep(tx, project, "outcomes_owed", state.instant());
      runIn(
        tx,
        sql`INSERT INTO ${ENDED} (project, preparation, became, act, causes, findings, by_actor, at) VALUES (${project}, ${held.preparation}, 'published', ${nextAct(state, tx, project)}, '[]', '[]', NULL, ${state.instant()})`,
      );
      return accept(true);
    });
  tellOwed(state, project);
}
/** Has the outcomes told that are still to be, where any are; what can't be told now is told again later. */
export function tellOwed(state: State, project: Id<string>): void {
  if (state.kept(project, "outcomes_owed") === null) return;
  const isAllTold = tellOutcomes(state.given.checking, project);
  state.transact(null, project, (tx) => {
    if (isAllTold) runIn(tx, sql`DELETE FROM ${KEPT} WHERE project = ${project} AND name = 'outcomes_owed'`);
    else keep(tx, project, "outcomes_owed", new Date(state.given.clock.now() + TOLD_AGAIN).toISOString());
    return accept(true);
  });
}

// canon:cva6z9 — Publishing pins versions; a finding changed after publication becomes a new version
export const preparedWasPublished: typeof C.preparedWasPublished = (preparing, project, preparation, as) => {
  const state = State.of(preparing);
  const held = heldBy(state, project, preparation);
  if (held === null) return refuse("preparation_unknown");
  const { stands } = stateOf(state, held);
  if (stands.is !== "published" || stands.as.case !== as.case || stands.as.edition !== as.edition)
    return refuse("edition_unknown");
  close(state, held);
  return accept(true);
};

// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
export async function endRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly preparation: string; readonly reason: string },
) {
  const door = reached(state, ctx, args, "owner");
  if (!door.ok) return door;
  const reason = textOf(args.reason, REASON_MAX);
  if (reason === null) return textRefused("reason", args.reason, REASON_MAX);
  const held = door.value;
  const { stands, moved } = toldOf(state, held);
  if (!isOpen(stands)) return refuse("not_held");
  state.transact(ctx, args.project, (tx) => {
    writeVoid(state, tx, held, { why: ["ended"], findings: [] }, ctx.caller, moved);
    runIn(
      tx,
      sql`INSERT INTO ${ENDED_WORDS} (project, preparation, reason) VALUES (${held.draft.project}, ${held.preparation}, ${reason})`,
    );
    return accept(true);
  });
  return accept(shownAgain(state, ctx, args.project, held.preparation));
}

// ---- litigation holds ----

export const registerPreparationHolds: typeof C.registerPreparationHolds = (preparing, holds) => {
  const state = State.of(preparing);
  if (state.holds !== null) return refuse("preparation_holds_registered");
  state.holds = holds;
  return accept(true);
};
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const preparationHoldReleased: typeof C.preparationHoldReleased = (preparing, project) => {
  const state = State.of(preparing);
  const kept = state.rows(
    project,
    sql`SELECT d.preparation FROM ${DEALT} d JOIN ${ENDED} e ON e.project = d.project AND e.preparation = d.preparation WHERE d.project = ${project}`,
  );
  for (const { preparation } of kept) {
    const held = heldBy(state, project, String(preparation));
    // Of a text that is locked already the copy goes once the last hold did.
    if (held === null || held.text === null) continue;
    state.transact(null, project, (tx) => accept(clearText(state, tx, held, null)));
  }
};
