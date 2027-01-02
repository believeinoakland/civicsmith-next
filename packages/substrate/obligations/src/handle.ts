// The slots higher packages fill at startup, the reads obligations offers the packages above through its handle, and
// what it offers the slots of lower packages: `substrate/people`'s binding reader, `substrate/norm-binding`'s
// commitments reader and calendar's live deadlines.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { LiveDeadlineSource } from "@civicsmith/substrate-calendar";
import { clauseAt } from "@civicsmith/substrate-contracts";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { Commitment, CommitmentsReader } from "@civicsmith/substrate-norm-binding";
import type { NormId } from "@civicsmith/substrate-norms";
import type { Binding, BindingReader } from "@civicsmith/substrate-organisations";
import type { DayReader } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type {
  EvidenceAgain,
  HypothesisTest,
  ObligationId,
  Obligations,
  OccurrenceEvidence,
  OccurrenceKey,
  OverduePosition,
  ProceedingReader,
  SlotClosed,
  SourceNameTaken,
  TextReader,
  TriggerSource,
} from "../contract.ts";
import { clauseKey } from "./behind.ts";
import { obligorBinding } from "./fields.ts";
import { forceReader } from "./force.ts";
import { fieldsOf, goneNow, type Held, seenHeld } from "./held.ts";
import { keySeenRead } from "./keys-seen.ts";
import { oneEach } from "./matched.ts";
import { dutiesEndedRead, dutyEndedRead, occurrenceAtRun, startedByRun } from "./occurrence-at.ts";
import { allMet, occurrencesRun } from "./occurrence-reads.ts";
import { dayOf } from "./occurrences.ts";
import { accept, refuse } from "./outcome.ts";
import { overdueNowRead } from "./overdue-now.ts";
import { heldUsesRead } from "./powers.ts";
import { obligationOfRead, obligationRestsRead } from "./reads.ts";
import { listRemoved, passagesRemoved } from "./removed.ts";
import { recordedOf } from "./rests.ts";
import { ruleStandsRead } from "./rule-stands.ts";
import { dayBand, isWords, text, whole } from "./shapes.ts";
import { standsOnRead } from "./stands-on.ts";
import { ObligationsState } from "./state.ts";
import { OBLIGATION } from "./tables.ts";
import {
  changeLimitsRead,
  changeSeenRead,
  liveDeadlinesRead,
  overdueNoticedRead,
  stateKnownOnRead,
  transitionsRun,
} from "./transitions.ts";

/** Fills a slot that takes one filler, unless obligations has served a call or the slot is filled. */
function fillOnce(state: ObligationsState, filled: boolean, fill: () => void): Outcome<true, SlotClosed> {
  if (state.served || filled) return refuse("slot_closed");
  fill();
  return accept(true);
}

/** Adds a named filler to a slot that takes one per name, unless obligations has served a call. */
function fillNamed<T>(
  state: ObligationsState,
  slot: Map<string, T>,
  name: string,
  filler: T,
): Outcome<true, SlotClosed | SourceNameTaken> {
  if (state.served) return refuse("slot_closed");
  if (!isWords(name) || slot.has(name)) return refuse("source_name_taken");
  slot.set(name, filler);
  return accept(true);
}

export function registerOccurrenceEvidence(
  obligations: Obligations,
  name: string,
  source: OccurrenceEvidence,
  again?: EvidenceAgain,
): Outcome<true, SlotClosed | SourceNameTaken> {
  const state = ObligationsState.of(obligations);
  const filled = fillNamed(state, state.slots.evidence, name, source);
  if (filled.ok && again !== undefined) state.slots.again.set(name, again);
  return filled;
}

export function registerTriggerSource(
  obligations: Obligations,
  name: string,
  source: TriggerSource,
): Outcome<true, SlotClosed | SourceNameTaken> {
  const state = ObligationsState.of(obligations);
  return fillNamed(state, state.slots.triggers, name, source);
}

export function registerProceedingReader(
  obligations: Obligations,
  reader: ProceedingReader,
): Outcome<true, SlotClosed> {
  const state = ObligationsState.of(obligations);
  return fillOnce(state, state.slots.proceedings !== null, () => {
    state.slots.proceedings = reader;
  });
}

// canon:8ghvb1 — Undetermined is a first-class answer
export function registerTextReader(obligations: Obligations, reader: TextReader): Outcome<true, SlotClosed> {
  const state = ObligationsState.of(obligations);
  return fillOnce(state, state.slots.texts !== null, () => {
    state.slots.texts = reader;
  });
}

// canon:8ghvb1 — Undetermined is a first-class answer
export function registerDayReader(obligations: Obligations, reader: DayReader): Outcome<true, SlotClosed> {
  const state = ObligationsState.of(obligations);
  return fillOnce(state, state.slots.days !== null, () => {
    state.slots.days = reader;
  });
}

export function registerHypothesisTest(obligations: Obligations, test: HypothesisTest): Outcome<true, SlotClosed> {
  const state = ObligationsState.of(obligations);
  return fillOnce(state, state.slots.hypothesis !== null, () => {
    state.slots.hypothesis = test;
  });
}

/** The reader `substrate/people`'s `registerBindingReader` is filled with: the standing obligations binding a person on
 *  a date, as obligor or obligee, whose source is a held norm or an order in force for that date or undetermined, as the
 *  call may see them, so that of a date that may be any of several one is left out only where it was in force on none; one
 *  owed by the person under a law `substrate/norm-binding` answers does not bind them on that date is left out. */
// canon:zwe76n — A person may be the obligor only where a law binds them by name or role
// canon:f85s4t — Every fact about a person lives with its one owner
// canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
export function bindingReader(obligations: Obligations): BindingReader {
  const state = ObligationsState.of(obligations);
  return (ctx, person, at): Outcome<readonly Binding[], ForeignCode> => {
    const served = state.serve();
    const band = dayBand(at);
    const day = band.earliest ?? band.latest;
    if (day === null) return accept([]);
    const out: Binding[] = [];
    for (const row of served.rows(
      sql`SELECT id, obligor, obligee FROM ${OBLIGATION} WHERE obligor = ${person} OR obligee = ${person} ORDER BY id`,
    )) {
      const held = seenHeld(served, ctx, row.id);
      if (held === null) continue;
      const withdrawn = held.row.withdrawn_at;
      if (withdrawn !== null && dayOf(served, text(withdrawn)) <= day) continue;
      const { read, holds } = forceReader(served, ctx, fieldsOf(held))(band);
      if (!("answer" in read) || holds === "no") continue;
      const owes = text(row.obligor) === person;
      if (owes && obligorBinding(served, ctx, fieldsOf(held), day)?.answer === "benchmark") continue;
      out.push({ obligation: text(row.id) as never, as: owes ? "obligor" : "obligee" });
    }
    return accept(out);
  };
}

/** The reader `substrate/norm-binding`'s `registerCommitmentsReader` is filled with: each standing obligation under
 *  a contract's clause that commits its obligor to the norm, as a commitment under the contract, as the call may see it,
 *  read by the norm it commits to, its clause's instrument a key or the instrument unpublished at source; with what the call is told went of
 *  them. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:dmshf0 — An obligation under a contract's clause binds the parties as a commitment under the contract, and a failure is never presented as unlawful unless a law or order makes it so
export function commitmentsReader(obligations: Obligations): CommitmentsReader {
  const state = ObligationsState.of(obligations);
  return (ctx, norm: NormId) => {
    const served = state.serve();
    const out: Commitment[] = [];
    const rows = served.rows(
      sql`SELECT * FROM ${OBLIGATION} WHERE commits_to = ${norm} AND withdrawn_at IS NULL ORDER BY id`,
    );
    const removed = [...listRemoved(served, ctx, "commits_to", norm, rows)];
    for (const row of rows) {
      const held = seenHeld(served, ctx, row.id);
      if (held === null) continue;
      const one = commitmentOf(served, ctx, held, norm);
      if (one === null) continue;
      out.push(one);
      removed.push(...passagesRemoved(served, ctx, held));
    }
    return accept({ commitments: out, removed: oneEach(removed) });
  };
}

/** The commitment an obligation is to the norm; of a clause that went with its text, citing that document whole. */
function commitmentOf(state: ObligationsState, ctx: CallContext, held: Held, norm: NormId): Commitment | null {
  const fields = fieldsOf(held);
  const s = fields.source;
  if (s.kind !== "clause" || fields.commitsTo !== norm) return null;
  const clause = clauseAt(state.contracts, ctx, s.clause);
  const gone = goneNow(held).get(clauseKey(s.clause));
  const cites = clause.ok ? clause.value.clause.passage : gone === undefined ? null : whole(gone.document);
  if (cites === null) return null;
  return {
    contract: s.contract,
    clause: { instrument: s.clause.instrument, version: s.clause.version as number, path: s.clause.path },
    party: fields.obligor as EntityId,
    cites,
  };
}

/** The source calendar's `registerLiveDeadlines` is filled with, under the name `obligations`. */
export function liveDeadlines(obligations: Obligations): LiveDeadlineSource {
  const state = ObligationsState.of(obligations);
  return (ctx) => liveDeadlinesRead(state.serve(), ctx);
}

export function obligationOf(obligations: Obligations, ctx: CallContext, id: unknown, at: string) {
  return obligationOfRead(ObligationsState.of(obligations).serve(), ctx, id, at);
}

export const obligationRests: typeof C.obligationRests = (obligations, ctx, id) =>
  obligationRestsRead(ObligationsState.of(obligations).serve(), ctx, id);

export const standsOn: typeof C.standsOn = (obligations, ctx, ask) =>
  standsOnRead(ObligationsState.of(obligations).serve(), ctx, ask);

export const keySeen: typeof C.keySeen = (obligations, ctx, key, could) =>
  keySeenRead(ObligationsState.of(obligations).serve(), ctx, key, could);

export const ruleStands: typeof C.ruleStands = (obligations, ctx, ask) =>
  ruleStandsRead(ObligationsState.of(obligations).serve(), ctx, ask);

export function obligationKinds(obligations: Obligations) {
  return ObligationsState.of(obligations).names();
}

export function stateKnownOn(
  obligations: Obligations,
  ctx: CallContext,
  obligation: ObligationId,
  occurrence: OccurrenceKey,
  day: string,
) {
  return stateKnownOnRead(ObligationsState.of(obligations).serve(), ctx, obligation, occurrence, day);
}

export const occurrenceAt: typeof C.occurrenceAt = (obligations, ctx, ask) =>
  occurrenceAtRun(ObligationsState.of(obligations).serve(), ctx, ask);

export const occurrencesFor: typeof C.occurrencesFor = (obligations, ctx, ask) =>
  occurrencesRun(ObligationsState.of(obligations).serve(), ctx, ask, "concerning");

export const transitionsFor: typeof C.transitionsFor = (obligations, ctx, ask) =>
  transitionsRun(ObligationsState.of(obligations).serve(), ctx, ask);

export const changeSeen: typeof C.changeSeen = (obligations, ctx, change) =>
  changeSeenRead(ObligationsState.of(obligations).serve(), ctx, change);

export const changesAt: typeof C.changesAt = (obligations, obligation, occurrence) =>
  recordedOf(ObligationsState.of(obligations).serve(), obligation, occurrence).map(
    ({ recorded_at }) => text(recorded_at) as Instant,
  );

export const changeLimits: typeof C.changeLimits = (obligations, whole, change) =>
  changeLimitsRead(ObligationsState.of(obligations).serve(), whole, change);

export const startedBy: typeof C.startedBy = (obligations, ctx, source, item, asOf) =>
  startedByRun(ObligationsState.of(obligations).serve(), ctx, source, item, asOf);

export const normEnded: typeof C.normEnded = (obligations, ctx, norm, due, today) =>
  forceReader(ObligationsState.of(obligations).serve(), ctx, {
    source: { kind: "norm", norm, path: null },
    obligor: null,
  }).ended(due, today);

export const dutyEnded: typeof C.dutyEnded = (obligations, ctx, obligation, today) =>
  dutyEndedRead(ObligationsState.of(obligations).serve(), ctx, obligation, today);

export const dutiesEnded: typeof C.dutiesEnded = (obligations, ctx, source, today) =>
  dutiesEndedRead(ObligationsState.of(obligations).serve(), ctx, source, today);

export function overdueNoticed(
  obligations: Obligations,
  ctx: CallContext,
  after: OverduePosition | null,
  limit: number,
) {
  return overdueNoticedRead(ObligationsState.of(obligations).serve(), ctx, after, limit);
}

export const overdueNow: typeof C.overdueNow = (obligations, ctx, ask) =>
  overdueNowRead(ObligationsState.of(obligations).serve(), ctx, ask);

// canon:fqn1kh — Only the system's own sight asks whether every duty of a kind is met
export const everyDutyMet: typeof C.everyDutyMet = (obligations, ctx, ask) =>
  allMet(ObligationsState.of(obligations).serve(), ctx, ask);

export function heldUses(obligations: Obligations, ctx: CallContext, ask: Parameters<typeof heldUsesRead>[2]) {
  return heldUsesRead(ObligationsState.of(obligations).serve(), ctx, ask);
}
