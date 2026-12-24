// What members do to any act: making one, stopping it, setting it going, taking it over. An act is judged and written in
// one transaction, with nothing awaited between.
import type { CapabilityMissing, NotASession, NotJoined } from "@civicsmith/kernel-authority";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type {
  ActId,
  ActStanding,
  ActUnknown,
  Behind,
  Operating,
  ProjectUnknown,
  ReasonMalformed,
  TakenOut,
  TakenUp,
  WatchBasis,
} from "../contract.ts";
import { keyOf } from "./address.ts";
import { createBundle, moveBundle, recordStop, reviseBundle, type Said } from "./bundles.ts";
import { note } from "./history.ts";
import type { ActKind } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import { behindOf, plan, stands } from "./schedule.ts";
import { actRow, ownSession, seenAct, seesAct, seesHeldProject } from "./sight.ts";
import { OperationsState, runIn } from "./state.ts";
import { ACT, ADDRESS } from "./tables.ts";
import { json, REASON_MAX, said, written, writtenOrNull } from "./values.ts";

// ---- who may act ----

export const mayAct = (ctx: CallContext): NotASession | null => (ownSession(ctx) ? null : "not_a_session");
export const mayContribute = (state: OperationsState, ctx: CallContext): CapabilityMissing | null =>
  state.given.contribute(ctx) ? null : "capability_missing";

/** Whether the caller takes part in the project, `null` standing for none. */
// canon:9vkpjy — Every act on a project checks the actor's own position
export function mayJoinIn(
  state: OperationsState,
  ctx: CallContext,
  project: string | null,
): ProjectUnknown | NotJoined | null {
  if (project === null) return null;
  if (!seesHeldProject(state, ctx, project)) return "project_unknown";
  const position = state.given.position(ctx, project as Id<string>);
  if (position === null) return "project_unknown";
  return position === "joined" || position === "owner" ? null : "not_joined";
}

/** Whether the caller takes part in the project of an act they see. */
export const hasJoined = (state: OperationsState, ctx: CallContext, act: Row): NotJoined | null =>
  mayJoinIn(state, ctx, act.project === null ? null : String(act.project)) === null ? null : "not_joined";

export const isOwner = (state: OperationsState, ctx: CallContext, project: unknown): boolean =>
  project !== null && state.given.position(ctx, String(project) as Id<string>) === "owner";

// ---- making and changing an act ----

/** How an act began as a proposal: what is told of it, the proposal, and which of its texts stand as proposed. */
export type Began = { readonly from: TakenUp; readonly proposal: WorkProposalId; readonly machine: readonly string[] };

export type NewAct = {
  readonly kind: ActKind;
  readonly enters: "standing" | "unratified";
  readonly project: string | null;
  readonly fields: object;
  readonly basis: WatchBasis | null;
  readonly addresses: readonly string[];
};

/** Makes an act, its caller behind it, and answers its id. */
export function make(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  { kind, enters, project, fields, basis, addresses }: NewAct,
  began: Began | null,
): string {
  const from = began?.from ?? null;
  const document: Said = { project, fields, behind: ctx.caller, basis, from, machine: began?.machine ?? [] };
  const { act, version } = createBundle(state, tx, ctx, kind, enters, document);
  const now = state.now();
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (act, kind, project, state, version, fields, basis, began, behind, behind_at, set_ms) VALUES (${act}, ${kind}, ${project}, ${enters}, ${version}, ${written(fields)}, ${basis}, ${writtenOrNull(from)}, ${ctx.caller}, ${state.instant()}, ${now})`,
  );
  writeAddresses(tx, act, addresses);
  note(state, tx, act, ctx.caller, { did: "made", version, from });
  plan(state, tx, act);
  return act;
}

export function writeAddresses(tx: Transaction, act: string, addresses: readonly string[]): void {
  runIn(tx, sql`DELETE FROM ${ADDRESS} WHERE act = ${act}`);
  addresses.forEach((address, place) => {
    runIn(
      tx,
      sql`INSERT INTO ${ADDRESS} (act, place, address, address_key) VALUES (${act}, ${place}, ${address}, ${keyOf(address)})`,
    );
  });
}

/** Puts the caller behind an act, from now on. Their browser's identification is read at the act that does so. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const standBehind = (state: OperationsState, tx: Transaction, ctx: CallContext, act: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${ACT} SET behind = ${ctx.caller}, behind_at = ${state.instant()}, blocked = NULL WHERE act = ${act}`,
  );

/** Which of the texts that stood as a machine proposed them still do once a member wrote others. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const stillMachine = ({ fields, machine }: Said, now: object): readonly string[] =>
  machine.filter((field) => Reflect.get(fields, field) === Reflect.get(now, field));

/** Writes what an act says anew, its caller behind it. */
export function revise(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  act: Row,
  change: Partial<Pick<Said, "fields" | "basis" | "from" | "machine">>,
): string {
  const name = String(act.act);
  recordStop(state, tx, ctx, act);
  const version = reviseBundle(state, tx, ctx, name, (before) => ({
    ...before,
    ...change,
    behind: ctx.caller,
    machine: change.machine ?? stillMachine(before, change.fields ?? before.fields),
  }));
  runIn(tx, sql`UPDATE ${ACT} SET version = ${version} WHERE act = ${name}`);
  if (change.fields !== undefined)
    runIn(tx, sql`UPDATE ${ACT} SET fields = ${written(change.fields)} WHERE act = ${name}`);
  if (change.basis !== undefined) runIn(tx, sql`UPDATE ${ACT} SET basis = ${change.basis} WHERE act = ${name}`);
  if (change.from !== undefined)
    runIn(tx, sql`UPDATE ${ACT} SET began = ${writtenOrNull(change.from)} WHERE act = ${name}`);
  standBehind(state, tx, ctx, name);
  return version;
}

/** Moves an act to a state in which it runs, by its caller's own act, due at once. */
export function setGoing(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  name: string,
  to: "standing" | "in_force",
): string {
  const act = actRow(state, name) as Row;
  recordStop(state, tx, ctx, act);
  const version = moveBundle(state, tx, ctx, name, to);
  runIn(
    tx,
    sql`UPDATE ${ACT} SET state = ${to}, version = ${version}, taken_out = NULL, set_ms = ${state.now()}, looked_ms = NULL, hold_ms = NULL, resume = NULL, idle = NULL, quiet = 0 WHERE act = ${name}`,
  );
  runIn(tx, sql`UPDATE ${ADDRESS} SET fallback = NULL, fallback_asked = 0 WHERE act = ${name}`);
  standBehind(state, tx, ctx, name);
  plan(state, tx, name);
  return version;
}

// ---- stopping ----

type Why = { readonly by: string | null; readonly reason: string | null; readonly code: string | null };

/** Stops an act on its row and in its history, answering when. `ctx` is of a call that may write its bundle, or `null`,
 *  when the bundle is written by the system's next run. */
export function stop(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext | null,
  act: Row,
  { by, reason, code }: Why,
): Instant {
  const name = String(act.act);
  const now = state.instant();
  const to = act.kind === "sweep" ? "out_of_force" : "stopped";
  const out: TakenOut = { by: by as TakenOut["by"], at: now, reason, code: code as ForeignCode | null };
  const version = ctx === null ? String(act.version) : moveBundle(state, tx, ctx, name, to);
  runIn(
    tx,
    sql`UPDATE ${ACT} SET state = ${to}, recorded = ${ctx === null ? 0 : 1}, version = ${version}, taken_out = ${written(out)}, ratified = NULL, idle = NULL, hold_ms = NULL, resume = NULL WHERE act = ${name}`,
  );
  note(state, tx, name, by, { did: "stopped", reason, code: code as ForeignCode | null });
  plan(state, tx, name);
  return now;
}

// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
export async function stopAct(
  state: OperationsState,
  ctx: CallContext,
  { act, reason }: { readonly act: string; readonly reason: string | null },
): Promise<Outcome<{ readonly act: ActId; readonly stopped: Instant }, ActUnknown | ActStanding | ReasonMalformed>> {
  const row = seenAct(state, ctx, act);
  if (row === null) return refuse("act_unknown");
  if (!stands(row)) return refuse("act_standing");
  if (reason !== null && !said(reason, REASON_MAX)) return refuse("reason_malformed");
  const stopped = state.write(ctx.caller, (tx) => stop(state, tx, ctx, row, { by: ctx.caller, reason, code: null }));
  return accept({ act: act as ActId, stopped });
}

// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
export function takeOutOfForce(
  operating: Operating,
  tx: Transaction,
  ctx: CallContext,
  sweep: Id<string>,
  why: ForeignCode,
): Outcome<true, ActUnknown | ActStanding> {
  const state = OperationsState.of(operating);
  if (ctx.away) throw new TypeError("operations: nothing is stopped in a call made for a member who is away");
  const row = actRow(state, sweep);
  if (row === null || row.kind !== "sweep" || !seesAct(state, ctx, row)) return refuse("act_unknown");
  if (!stands(row)) return refuse("act_standing");
  stop(state, state.join(tx), ctx, row, { by: null, reason: null, code: why });
  return accept(true);
}

// ---- taking over ----

/** Whether an act waits for somebody to stand behind it: it stands, and its member left or their browser was never
 *  read. */
export const isAbandoned = (state: OperationsState, act: Row): boolean =>
  (stands(act) || act.state === "unratified") &&
  (behindOf(state, act).active !== true || (act.blocked !== null && stands(act)));

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:wsngq2 — A ratified sweep keeps running after its ratifier stops being an owner, until it is changed or taken out of force
export function takeOver(
  state: OperationsState,
  ctx: CallContext,
  act: string,
): Outcome<Behind, ActUnknown | ActStanding> {
  const row = seenAct(state, ctx, act);
  if (row === null) return refuse("act_unknown");
  if (!isAbandoned(state, row)) return refuse("act_standing");
  state.write(ctx.caller, (tx) => {
    const version = revise(state, tx, ctx, row, {});
    note(state, tx, act, ctx.caller, { did: "taken_over", version: version as never, from: null });
    plan(state, tx, act);
  });
  return accept(behindOf(state, actRow(state, act) as Row));
}

/** An act's fields, as its row keeps them. */
export const fieldsOf = <T>(act: Row): T => json<T>(act.fields);
