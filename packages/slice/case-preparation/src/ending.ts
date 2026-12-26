// How a prepared case ends: its check void for good, by a cause found or an owner's act, or its edition published; and
// what becomes of its text, which no read gives from that instant.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import { caseWasPublished, tellOutcomes } from "@civicsmith/slice-case-checks";
import { CASE_PREPARATION_TEXT_MAX, creditsPublished, evidenceMovedAfter } from "@civicsmith/slice-case-evidence";
import type * as C from "../contract.ts";
import { type Ended, type Held, heldBy, isOpen, stateOf } from "./held.ts";
import { reached, shownAgain } from "./shown.ts";
import { keep, nextAct, runIn, State } from "./state.ts";
import { CASE_TEXT, DEALT, ENDED, ENDED_WORDS, KEPT } from "./tables.ts";
import { accept, json, refuse, textOf, textRefused } from "./values.ts";

const REASON_MAX = CASE_PREPARATION_TEXT_MAX.reason;
/** How long after outcomes couldn't be told they are told again. */
const TOLD_AGAIN = 60 * 60 * 1000;

/** Writes that a case is void for good, by whose act where it was one, and clears its text, answering whether that is
 *  gone. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function writeVoid(
  state: State,
  tx: Transaction,
  held: Held,
  { why, findings }: Ended,
  by: Actor | null,
): boolean {
  const { project } = held.draft;
  runIn(
    tx,
    sql`INSERT INTO ${ENDED} (project, preparation, became, act, causes, findings, by_actor, at) VALUES (${project}, ${held.preparation}, 'void', ${nextAct(state, tx, project)}, ${json(why)}, ${json(findings)}, ${by}, ${state.instant()}) ON CONFLICT DO NOTHING`,
  );
  return clearText(state, tx, held);
}

/** Clears for good the text of a case that has its check no more, and answers whether it is gone; under a litigation
 *  hold, which is asked in this very turn, it is kept, unless something the text quotes was itself removed though the
 *  hold stood (rule: the text). */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function clearText(state: State, tx: Transaction, held: Held): boolean {
  const { project } = held.draft;
  if (state.isHeldBack(project, held.as.case) && !quotesExpunged(state, held)) return false;
  dropText(tx, held);
  return true;
}
function dropText(tx: Transaction, { draft: { project }, preparation }: Held): void {
  runIn(tx, sql`DELETE FROM ${CASE_TEXT} WHERE project = ${project} AND preparation = ${preparation}`);
  runIn(tx, sql`DELETE FROM ${DEALT} WHERE project = ${project} AND preparation = ${preparation}`);
}
/** Whether something of the evidence that a case quotes was expunged since it was prepared. */
function quotesExpunged(state: State, { draft, at }: Held): boolean {
  for (let after: Parameters<typeof evidenceMovedAfter>[2] = null; ; ) {
    const page = evidenceMovedAfter(state.given.evidencing, draft.project, after, 500);
    if (page.moved.some((one) => one.did === "expunged" && one.draft === draft.draft && one.at >= at)) return true;
    if (page.moved.length === 0 || page.next === null) return false;
    after = page.next;
  }
}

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
  if (!isOpen(stateOf(state, held).stands)) return refuse("not_held");
  state.transact(ctx, args.project, (tx) => {
    writeVoid(state, tx, held, { why: ["ended"], findings: [] }, ctx.caller);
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
    if (held !== null) state.transact(null, project, (tx) => accept(clearText(state, tx, held)));
  }
};
