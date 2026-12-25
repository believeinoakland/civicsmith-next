// Every write of an act: made, changed, set going, stopped, taken over, each judged as a member's own act and written in
// one transaction, with nothing awaited between: the act, its history, what follows for its kind, then its next turn.
import type { CapabilityMissing, NotAnOwner, NotASession, NotJoined } from "@civicsmith/kernel-authority";
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { VersionKey } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  ActChange,
  ActGoing,
  ActId,
  ActKindHold,
  ActKindSpec,
  ActLine,
  ActMove,
  ActMovedOn,
  ActStanding,
  ActUnknown,
  ActUptake,
  AddressClosed,
  Behind,
  FieldsRefused,
  ProjectUnknown,
  ReasonMalformed,
  StandingAct,
} from "../contract.ts";
import { addressKey, isClosed } from "./address.ts";
import { createBundle, moveBundle, recordStop, reviseBundle, type Said, stillMachine } from "./bundles.ts";
import { note } from "./history.ts";
import { tellMissed } from "./missed.ts";
import { accept, refuse } from "./outcome.ts";
import { plan } from "./planning.ts";
import { addressesClosed, fieldsRefused, unfitReason } from "./refusals.ts";
import { hasEnded } from "./schedule.ts";
import {
  actOf,
  actRow,
  type Held,
  heldAct,
  ownSession,
  readable,
  seenAct,
  seesAct,
  seesHeldProject,
  seesProject,
  stands,
  type TakenOut,
} from "./sight.ts";
import { type ActsState, KindHold, runIn } from "./state.ts";
import { ACT } from "./tables.ts";
import { written, writtenOrNull } from "./values.ts";

// ---- who may act ----

export const mayAct = (ctx: CallContext): NotASession | null => (ownSession(ctx) ? null : "not_a_session");
export const mayContribute = (state: ActsState, ctx: CallContext): CapabilityMissing | null =>
  state.given.contribute(ctx) ? null : "capability_missing";

/** Whether the caller takes part in the project, `null` standing for none. */
// canon:9vkpjy — Every act on a project checks the actor's own position
export function mayJoinIn(
  state: ActsState,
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
export const hasJoined = (state: ActsState, ctx: CallContext, { act }: Held): NotJoined | null =>
  mayJoinIn(state, ctx, act.project) === null ? null : "not_joined";

const isOwner = (state: ActsState, ctx: CallContext, { project }: StandingAct): boolean =>
  project !== null && state.given.position(ctx, project) === "owner";

/** An act of one kind as a write finds it, that the call may see. */
function seenOf(state: ActsState, ctx: CallContext, spec: ActKindSpec, act: string): Held | null {
  const held = heldAct(state, act);
  return held !== null && held.spec === spec && seesAct(state, ctx, held) ? held : null;
}

/** An act of one kind as a write finds it, where the call sees its project, whatever document it is judged against. */
function heldOf(state: ActsState, ctx: CallContext, spec: ActKindSpec, act: string): Held | null {
  const held = heldAct(state, act);
  if (held === null || held.spec !== spec) return null;
  return held.act.project === null || seesProject(ctx, held.act.project) ? held : null;
}

/** What is wrong with fields, or that one of the addresses they name is closed; but for those in `named`. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function unfit(state: ActsState, spec: ActKindSpec, fields: JsonValue, named: readonly string[]) {
  const findings = spec.faults(fields);
  if (findings.length > 0) return fieldsRefused(findings);
  return anyClosed(state, spec, fields, named);
}

function anyClosed(state: ActsState, { addresses }: ActKindSpec, fields: JsonValue, named: readonly string[]) {
  const before = new Set(named.map(addressKey));
  const shut = addresses(fields).filter((address) => !before.has(addressKey(address)) && isClosed(state, address));
  return shut.length > 0 ? addressesClosed(shut) : null;
}

/** An act as the transaction now holds it. */
export function heldNow(state: ActsState, act: string): Held {
  const held = heldAct(state, act);
  if (held === null) throw new TypeError("standing acts: the row of an act is gone");
  return held;
}
const now = (state: ActsState, act: string): StandingAct => heldNow(state, act).act;

/** Has done what follows from a move, once the act and its history are written: the kind's part, then the next turn. */
export function follow(state: ActsState, tx: Transaction, act: string, move: ActMove): StandingAct {
  const held = heldNow(state, act);
  held.spec.moved(tx, held.act, move);
  plan(state, tx, act);
  return now(state, act);
}

const didFrom = (from: ActUptake | null) => from?.from ?? null;

// ---- making and changing an act ----

// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export function makeAct(
  hold: ActKindHold,
  open: Transaction,
  ctx: CallContext,
  made: { readonly project: Id<string> | null; readonly fields: JsonValue; readonly from: ActUptake | null },
): Outcome<StandingAct, NotASession | CapabilityMissing | FieldsRefused | AddressClosed | ProjectUnknown | NotJoined> {
  const { state, spec } = KindHold.of(hold);
  const { project, fields, from } = made;
  const barred = mayAct(ctx) ?? mayContribute(state, ctx);
  if (barred !== null) return refuse(barred);
  // canon:c68ta4 — A sweep is a team-scoped record that names a project as its focus
  if (spec.kind === "sweep" && project === null) throw new TypeError("standing acts: a sweep is of a project");
  const wrong = unfit(state, spec, fields, []);
  if (wrong !== null) return wrong;
  const joined = mayJoinIn(state, ctx, project);
  if (joined !== null) return refuse(joined);

  const tx = state.join(open);
  const isSweep = spec.kind === "sweep";
  const enters = isSweep ? "unratified" : "standing";
  const document: Said = {
    project,
    fields,
    behind: ctx.caller,
    from: didFrom(from),
    machine: from?.machine ?? [],
  };
  const { act, version } = createBundle(state, tx, ctx, spec.kind, enters, document);
  const [ms, at] = [state.now(), state.instant()];
  const [by, since, due] = isSweep ? [null, null, null] : [ctx.caller, at, ms];
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (act, kind, project, state, version, fields, began, behind, behind_at, set_by, set_at, standing, set_ms, due) VALUES (${act}, ${spec.kind}, ${project}, ${enters}, ${version}, ${written(fields)}, ${writtenOrNull(didFrom(from))}, ${ctx.caller}, ${at}, ${by}, ${since}, ${isSweep ? 0 : 1}, ${ms}, ${due})`,
  );
  note(state, tx, act, ctx.caller, { did: "made", version, from: didFrom(from) });
  // The kind keeps nothing of it yet, so its pace is asked by `noteTurn`, which that package calls once it does.
  return accept(now(state, act));
}

/** Puts the caller behind an act, from now on. Their browser's identification is read at the act that does so. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
const standBehind = (state: ActsState, tx: Transaction, ctx: CallContext, act: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${ACT} SET behind = ${ctx.caller}, behind_at = ${state.instant()}, blocked = NULL WHERE act = ${act}`,
  );

/** Writes what an act says into its bundle and its row, answering the version. */
function say(state: ActsState, tx: Transaction, ctx: CallContext, { row }: Held, said: Partial<Said>): VersionKey {
  const name = String(row.act);
  recordStop(state, tx, ctx, row);
  const version = reviseBundle(state, tx, ctx, name, (before) => ({
    ...before,
    machine: stillMachine(before, said.fields ?? before.fields),
    ...said,
  }));
  runIn(tx, sql`UPDATE ${ACT} SET version = ${version} WHERE act = ${name}`);
  if (said.fields !== undefined) runIn(tx, sql`UPDATE ${ACT} SET fields = ${written(said.fields)} WHERE act = ${name}`);
  return version;
}

/** Which texts stand as a machine wrote them, where a proposal is taken up; else those that no member wrote over. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const labeled = (from: ActUptake | null): Partial<Said> => (from === null ? {} : { machine: from.machine });

const ratifies = (state: ActsState, tx: Transaction, ctx: CallContext, act: string): void =>
  void runIn(tx, sql`UPDATE ${ACT} SET set_by = ${ctx.caller}, set_at = ${state.instant()} WHERE act = ${act}`);

type ReviseCode =
  NotASession | CapabilityMissing | FieldsRefused | AddressClosed | ActUnknown | NotJoined | NotAnOwner | ActMovedOn;

/** Changes what an act says; `find` answers the act where the call may reach it. */
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
// canon:nnapet — The store is accretive
function revise(
  hold: ActKindHold,
  open: Transaction,
  ctx: CallContext,
  act: string,
  { fields, version, from, behind }: ActChange,
  find: typeof seenOf,
): Outcome<StandingAct, ReviseCode> {
  const { state, spec } = KindHold.of(hold);
  const barred = mayAct(ctx) ?? mayContribute(state, ctx);
  if (barred !== null) return refuse(barred);
  const held = find(state, ctx, spec, act);
  if (held === null) return refuse("act_unknown");
  const joined = hasJoined(state, ctx, held);
  if (joined !== null) return refuse(joined);
  const inForce = held.row.state === "in_force";
  if (inForce && !isOwner(state, ctx, held.act)) return refuse("not_an_owner");
  const wrong = unfit(state, spec, fields, spec.addresses(held.act.fields));
  if (wrong !== null) return wrong;
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  if (behind === "as_it_was" && canonicalJson(spec.fetched(held.act.fields)) !== canonicalJson(spec.fetched(fields)))
    throw new TypeError("standing acts: whoever changes what an act fetches stands behind it");
  if (version !== null && version !== held.act.version) return refuse("act_moved_on");

  const tx = state.join(open);
  const isTheirs = behind === "caller";
  const said = { fields, ...labeled(from), ...(isTheirs ? { behind: ctx.caller } : {}) };
  const revised = say(state, tx, ctx, held, said);
  if (isTheirs) standBehind(state, tx, ctx, act);
  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  else if (held.act.behind.member === ctx.caller) runIn(tx, sql`UPDATE ${ACT} SET blocked = NULL WHERE act = ${act}`);
  note(state, tx, act, ctx.caller, { did: "changed", version: revised, from: didFrom(from) });
  if (inForce) {
    ratifies(state, tx, ctx, act);
    note(state, tx, act, ctx.caller, { did: "ratified", version: revised, from: null });
  }
  return accept(follow(state, tx, act, "changed"));
}

export const reviseAct = (
  hold: ActKindHold,
  open: Transaction,
  ctx: CallContext,
  act: string,
  change: ActChange,
): Outcome<StandingAct, ReviseCode> => revise(hold, open, ctx, act, change, seenOf);

// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export function reviseActUnseen(
  hold: ActKindHold,
  open: Transaction,
  ctx: CallContext,
  act: string,
  { fields, from }: Pick<ActChange, "fields" | "from">,
): Outcome<true, Exclude<ReviseCode, ActMovedOn>> {
  const done = revise(hold, open, ctx, act, { fields, version: null, from, behind: "as_it_was" }, heldOf);
  // With no version given, none can have moved on.
  return done.ok ? accept(true) : (done as Outcome<never, Exclude<ReviseCode, ActMovedOn>>);
}

type GoingCode =
  | NotASession
  | CapabilityMissing
  | FieldsRefused
  | AddressClosed
  | ActUnknown
  | NotJoined
  | NotAnOwner
  | ActMovedOn
  | ActStanding;

// canon:st3efy — Ratify
// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
export function setGoing(
  hold: ActKindHold,
  open: Transaction,
  ctx: CallContext,
  act: string,
  { fields, version, from }: ActGoing,
): Outcome<StandingAct, GoingCode> {
  const { state, spec } = KindHold.of(hold);
  const isSweep = spec.kind === "sweep";
  const barred = mayAct(ctx) ?? (isSweep ? null : mayContribute(state, ctx));
  if (barred !== null) return refuse(barred);
  const held = seenOf(state, ctx, spec, act);
  if (held === null) return refuse("act_unknown");
  if (isSweep && !isOwner(state, ctx, held.act)) return refuse("not_an_owner");
  const joined = isSweep ? null : hasJoined(state, ctx, held);
  if (joined !== null) return refuse(joined);
  if (version !== null && version !== held.act.version) return refuse("act_moved_on");
  if (stands(held.row) && !hasEnded(state, held.row)) return refuse("act_standing");
  const wrong = fields === null ? anyClosed(state, spec, held.act.fields, []) : unfit(state, spec, fields, []);
  if (wrong !== null) return wrong;

  const tx = state.join(open);
  tellMissed(state, tx, held);
  // Taken up as it stands, it is still told as it was taken up from a proposal before.
  const began = fields === null && from === null ? held.act.from : didFrom(from);
  if (fields !== null || from !== null || held.act.behind.member !== ctx.caller)
    say(state, tx, ctx, held, {
      ...(fields === null ? {} : { fields }),
      ...labeled(from),
      from: began,
      behind: ctx.caller,
    });
  else recordStop(state, tx, ctx, held.row);
  const to = isSweep ? "in_force" : "standing";
  const moved = moveBundle(state, tx, ctx, act, to);
  runIn(
    tx,
    sql`UPDATE ${ACT} SET state = ${to}, version = ${moved}, began = ${writtenOrNull(began)}, taken_out = NULL, standing = standing + 1, set_ms = ${state.now()}, turned_ms = NULL, hold_ms = NULL WHERE act = ${act}`,
  );
  ratifies(state, tx, ctx, act);
  standBehind(state, tx, ctx, act);
  note(state, tx, act, ctx.caller, { did: isSweep ? "ratified" : "set_going", version: moved, from: didFrom(from) });
  return accept(follow(state, tx, act, "set_going"));
}

// ---- stopping ----

type Why = { readonly by: TakenOut["by"]; readonly reason: string | null; readonly code: ForeignCode | null };

/** Stops an act on its row and in its history, answering when. `ctx` is of a call that may write its bundle, or `null`,
 *  when the bundle is written by the system's next run. */
export function stop(
  state: ActsState,
  tx: Transaction,
  ctx: CallContext | null,
  held: Held,
  { by, reason, code }: Why,
): Instant {
  const at = state.instant();
  const {
    row,
    act: { act },
  } = held;
  tellMissed(state, tx, held);
  const to = row.kind === "sweep" ? "out_of_force" : "stopped";
  const out: TakenOut = { by, at, reason, code };
  const version = ctx === null ? String(row.version) : moveBundle(state, tx, ctx, act, to);
  runIn(
    tx,
    sql`UPDATE ${ACT} SET state = ${to}, recorded = ${ctx === null ? 0 : 1}, version = ${version}, taken_out = ${written(out)}, set_by = NULL, set_at = NULL, hold_ms = NULL WHERE act = ${act}`,
  );
  note(state, tx, act, by, { did: "stopped", reason, code });
  follow(state, tx, act, "stopped");
  return at;
}

// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
export async function stopAct(
  state: ActsState,
  ctx: CallContext,
  { act, reason }: { readonly act: string; readonly reason: string | null },
): Promise<Outcome<{ readonly act: ActId; readonly stopped: Instant }, ActUnknown | ActStanding | ReasonMalformed>> {
  const held = seenAct(state, ctx, act);
  if (held === null) return refuse("act_unknown");
  if (!stands(held.row)) return refuse("act_standing");
  const wrong = unfitReason(reason);
  if (wrong !== null) return wrong;
  const stopped = state.write(ctx.caller, (tx) => stop(state, tx, ctx, held, { by: ctx.caller, reason, code: null }));
  await state.arm();
  return accept({ act: held.act.act, stopped });
}

// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
export function haltAct(
  hold: ActKindHold,
  open: Transaction,
  ctx: CallContext | null,
  act: Id<string>,
  why: ForeignCode,
): Outcome<StandingAct, ActUnknown | ActStanding> {
  const { state, spec } = KindHold.of(hold);
  if (ctx?.away === true) throw new TypeError("standing acts: nothing is stopped in a call for a member who is away");
  const held = ctx === null ? heldAct(state, act) : seenOf(state, ctx, spec, act);
  if (held === null || held.spec !== spec) return refuse("act_unknown");
  if (!stands(held.row)) return refuse("act_standing");
  stop(state, state.join(open), ctx, held, { by: null, reason: null, code: why });
  return accept(now(state, act));
}

// ---- taking over ----

/** Whether an act waits for somebody to stand behind it: it stands, and its member left or their browser was never
 *  read. */
export const isAbandoned = ({ row, act }: Held): boolean =>
  (stands(row) || row.state === "unratified") && (act.behind.active !== true || (row.blocked !== null && stands(row)));

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:wsngq2 — A ratified sweep keeps running after its ratifier stops being an owner, until it is changed or taken out of force
export function takeOver(state: ActsState, ctx: CallContext, act: string): Outcome<Behind, ActUnknown | ActStanding> {
  const held = seenAct(state, ctx, act);
  if (held === null) return refuse("act_unknown");
  if (!isAbandoned(held)) return refuse("act_standing");
  return accept(
    state.write(ctx.caller, (tx) => {
      const version = say(state, tx, ctx, held, { behind: ctx.caller });
      standBehind(state, tx, ctx, act);
      note(state, tx, act, ctx.caller, { did: "taken_over", version, from: null });
      return follow(state, tx, act, "taken_over").behind;
    }),
  );
}

// ---- for the packages of the kinds ----

export function noteOn(hold: ActKindHold, open: Transaction, ctx: CallContext, act: ActId, line: ActLine): void {
  const { state, spec } = KindHold.of(hold);
  const row = actRow(state, act);
  if (row === null || !ownSession(ctx) || actOf(state, row)?.spec !== spec)
    throw new TypeError("standing acts: a line is added by a member to an act of the kind that is held");
  note(state, state.join(open), act, ctx.caller, line);
}

export function actHeld(hold: ActKindHold, act: string): StandingAct | null {
  const { state, spec } = KindHold.of(hold);
  const row = actRow(state, act);
  const held = row === null ? null : readable(state, row);
  return held?.spec === spec ? held.act : null;
}
