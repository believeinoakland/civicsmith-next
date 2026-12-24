// How an act on an action is kept: the row and the document as the act leaves them, its line in the history, and its
// place in the feed the packages above read.
import { canonicalJson, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ActionAct, ActionActId, ActionChanged, ActionId, EntryId } from "../contract.ts";
import { type Action, actionHeld } from "./action.ts";
import { restsHeld, writeDocumentOf } from "./document.ts";
import { drawn } from "./ids.ts";
import { type ActionState, nextPosition, runIn } from "./state.ts";
import { ACT, ACTION, BASIS, CHANGED } from "./tables.ts";
import { plain } from "./values.ts";

export const newAct = (state: ActionState): ActionActId => drawn<ActionActId>(state.given.randomness, "act");

type Kept = {
  readonly did: ActionAct["did"];
  readonly act?: ActionActId;
  readonly by: Actor | null;
  readonly at?: Instant;
  readonly what?: ActionAct["what"];
  /** Which of the act's texts the history shows. */
  readonly part?: string | null;
  readonly on?: ActionAct["on"];
  readonly entry?: EntryId | null;
  /** What stood before, by ids and acts, or the acts an expunging took words from. */
  readonly was?: object | null;
};

/** Keeps an act in the history and tells the feed of it. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function keepAct(
  state: ActionState,
  tx: Transaction,
  action: Pick<Action, "id" | "project">,
  { did, act = newAct(state), by, at = state.instant(), what = null, part = null, on = null, entry = null, was }: Kept,
): ActionActId {
  const before = was == null ? null : canonicalJson(plain(was));
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (act, action, did, what, by_actor, at, part, on_what, was) VALUES (${act}, ${action.id}, ${did}, ${what}, ${by}, ${at}, ${part}, ${on}, ${before})`,
  );
  // What the team promised is nobody's outside the action.
  // canon:6xgg83 — Promises the team made to people are notes on the action that every participant sees
  if (did !== "promised" && did !== "promise_ended") tell(state, tx, action, did, entry, at);
  return act;
}

function tell(
  state: ActionState,
  tx: Transaction,
  { id, project }: Pick<Action, "id" | "project">,
  did: ActionChanged["did"],
  entry: string | null,
  at: Instant,
): void {
  runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (position, action, project, did, entry, at) VALUES (${nextPosition(state, tx, "changed")}, ${id}, ${project}, ${did}, ${entry}, ${at})`,
  );
}

export type Basis = {
  readonly kind: "determination" | "success" | "question" | "document";
  readonly target: string;
  readonly as: "rests_on" | "advances";
};
export type Drafted = Omit<Action, "n" | "id" | "rev" | "version">;

export function writeBasis(tx: Transaction, action: ActionId, rests: readonly Basis[]): void {
  runIn(tx, sql`DELETE FROM ${BASIS} WHERE action = ${action}`);
  for (const { kind, target, as } of rests)
    runIn(tx, sql`INSERT INTO ${BASIS} (action, kind, target, as_what) VALUES (${action}, ${kind}, ${target}, ${as})`);
}

/** Writes a new action, and answers its id. */
export function insertAction(
  state: ActionState,
  tx: Transaction,
  ctx: CallContext,
  draft: Drafted,
  rests: readonly Basis[],
): ActionId {
  const { id, version } = writeDocumentOf(state, tx, ctx, { ...draft, id: null }, rests);
  const owed = draft.replyOwed === null ? null : Number(draft.replyOwed);
  runIn(
    tx,
    sql`INSERT INTO ${ACTION} (action, project, kind, to_entity, state, resolution, claims, confidential, reply_owed, tier, contact, follows, step, by_actor, at, rev, version, said) VALUES (${id}, ${draft.project}, ${draft.kind}, ${draft.entity}, ${draft.state}, ${draft.resolution}, ${Number(draft.claims)}, ${Number(draft.confidential)}, ${owed}, ${draft.tier}, ${draft.contact}, ${draft.follows}, ${draft.step}, ${draft.by}, ${draft.at}, 1, ${version}, ${canonicalJson(plain(draft.said))})`,
  );
  writeBasis(tx, id, rests);
  return id;
}

/** Puts an action as it now is in the place of how it stood. Its document is written anew only where it says something
 *  else, or its state moved. */
export function reviseAction(
  state: ActionState,
  tx: Transaction,
  ctx: CallContext,
  before: Action,
  change: Partial<Drafted>,
  rests: readonly Basis[] | null = null,
): Action {
  const next = { ...before, ...change };
  if (rests !== null) writeBasis(tx, before.id, rests);
  const { said } = change;
  const told =
    rests !== null ||
    next.state !== before.state ||
    next.claims !== before.claims ||
    next.entity !== before.entity ||
    (said !== undefined &&
      (["name", "asks", "outcome", "to", "override"] as const).some((key) => said[key] !== before.said[key]));
  const version = told ? writeDocumentOf(state, tx, ctx, next, restsHeld(tx, before.id)).version : before.version;
  const owed = next.replyOwed === null ? null : Number(next.replyOwed);
  runIn(
    tx,
    sql`UPDATE ${ACTION} SET to_entity = ${next.entity}, state = ${next.state}, resolution = ${next.resolution}, claims = ${Number(next.claims)}, confidential = ${Number(next.confidential)}, reply_owed = ${owed}, tier = ${next.tier}, contact = ${next.contact}, rev = rev + 1, version = ${version}, said = ${canonicalJson(plain(next.said))} WHERE action = ${before.id}`,
  );
  return actionNow(state, before.id);
}

/** Notes that something laid out with an action changed, so that whoever read it before reads it again. */
// canon:343836 — A write over a stale base is never silently applied
export const moveOn = (tx: Transaction, action: ActionId): void =>
  void runIn(tx, sql`UPDATE ${ACTION} SET rev = rev + 1 WHERE action = ${action}`);

/** The action as it stands after a write to it. */
export function actionNow(state: ActionState, id: string): Action {
  const action = actionHeld(state, id);
  if (action === null) throw new TypeError("action: an action just written is not held");
  return action;
}
