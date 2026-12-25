// Events: a happening held apart from the records that attest it. Each is held from a first attestation and attested
// further; its when is derived from its governing attestation and rebuilt in the transaction of every change to its
// attestations; who took part, where, what it concerns and what it is within are held beside it, each cited.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Grade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type JsonValue, parseId, type Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Sight } from "@civicsmith/kernel-ops";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Actor, allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import { type CitedPassage, type EntityId, entityOf, type UncheckedBound } from "@civicsmith/substrate-entities";
import type {
  Attestation,
  AttestationId,
  AttestedBy,
  DatedFactId,
  Event,
  EventId,
  EventKind,
  EventOffs,
  EventStatus,
  LimitedTo,
  Participant,
  ParticipantId,
  PutOffRead,
  Role,
  StatusBeforeOff,
  Where,
} from "../contract.ts";
import { order, plain, readDate } from "./dates.ts";
import { ATTESTATION_ID, EVENT_ID, EVENT_KINDS, EVENT_STATUSES, ROLES } from "./declare.ts";
import { must, refuse } from "./outcome.ts";
import {
  heldBound,
  idText,
  isObject,
  json,
  keysAre,
  memberText,
  NAME_MAX,
  passage,
  staleOf,
  text,
  textOrNull,
  uncheckedOf,
} from "./shapes.ts";
import { rowsIn, runIn, type TimeState } from "./state.ts";
import {
  ALIAS,
  ATTESTATION,
  CHOICE,
  CONCERN,
  DATED_FACT,
  EARNED,
  EVENT,
  PARTICIPANT,
  RELATION,
  STALE,
  STATED,
  WHEN,
  WITHIN,
} from "./tables.ts";

// ---- ids and lookups ----

/** An event's id from outside, or `null`. */
export function eventIdOf(value: unknown): EventId | null {
  const parsed = parseId(EVENT_ID, value);
  return parsed.ok ? parsed.value : null;
}

/** The standing event an id names: itself, or, for an absorbed event, the event it was merged into; `null` where no
 *  event has that id. */
export function standing(state: TimeState, value: unknown, tx: Transaction | null = null): EventId | null {
  let id = eventIdOf(value);
  for (let step = 0; id !== null && step < 64; step++) {
    const [row] = rowsIn(state, tx, sql`SELECT absorbed_into FROM ${EVENT} WHERE id = ${id}`);
    if (row === undefined) return null;
    if (row.absorbed_into === null) return id;
    id = row.absorbed_into as EventId;
  }
  return null;
}

/** Whether time holds an event of that id, standing or absorbed, and the call may see it through one of its
 *  attestations: what the record asks of an edge's target, a cascade's source and `heldAndVisible`, under the call's
 *  context, so an event attested only by a document the call may not see is answered as not held. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function eventSeen(state: TimeState, ctx: CallContext, value: string): boolean {
  return seenStanding(state, ctx, value) !== null;
}

/** Whether time holds a participant of that id, standing or replaced, and the call may see it: its event, and the
 *  attestation stating it. What the record asks of an edge's target, under the call's context. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function participantSeen(state: TimeState, ctx: CallContext, value: string): boolean {
  const [part] = state.rows(sql`SELECT event, attestation FROM ${PARTICIPANT} WHERE id = ${value}`);
  if (part === undefined) return false;
  const event = seenStanding(state, ctx, part.event);
  return event !== null && attestationOfEventSeen(state, ctx, event, part.attestation);
}

/** The attestations of an event the call may see, in the order held, each with its dated fact's document. */
export function attestationsSeen(
  state: TimeState,
  ctx: CallContext,
  id: EventId,
  tx: Transaction | null = null,
): readonly Readonly<Record<string, unknown>>[] {
  return rowsIn(
    state,
    tx,
    sql`SELECT a.*, f.document AS fact_document, s.marked_at AS stale FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact LEFT JOIN ${STALE} s ON s.fact = a.dated_fact WHERE a.event = ${id} ORDER BY a.seq`,
  ).filter((att) => attestationSeen(state, ctx, att));
}

/** The standing event an id names, where the call may see it (one of its attestations), or `null`: an event the call
 *  may not see is answered as unknown, never acted on. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function seenStanding(
  state: TimeState,
  ctx: CallContext,
  value: unknown,
  tx: Transaction | null = null,
): EventId | null {
  const id = standing(state, value, tx);
  return id === null || attestationsSeen(state, ctx, id, tx).length === 0 ? null : id;
}

/** Whether the call may see the attestation of that id: one the event holds, where the call may see its documents. */
export function attestationOfEventSeen(state: TimeState, ctx: CallContext, event: EventId, id: unknown): boolean {
  return typeof id === "string" && attestationsSeen(state, ctx, event).some((att) => att.id === id);
}

/** Whether the entity named is one entities holds. */
export function entityHeld(state: TimeState, ctx: CallContext, value: unknown): EntityId | null {
  const found = entityOf(state.entities, ctx, value);
  return found.ok ? found.value.id : null;
}

/** The next number of a mutable table's sequence, read through the transaction. */
export function nextSeq(tx: Transaction, table: Parameters<typeof sql>[1]): number {
  const [row] = runIn(tx, sql`SELECT coalesce(max(seq), 0) + 1 AS n FROM ${table}`);
  return Number(row?.n ?? 1);
}

/** Whether the caller is a member acting in their own session: a machine never holds, confirms or decides. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

// ---- the hypothesis fence ----

/** Asks the registered test whether any id the act names is a hypothesis, refusing with the first one named; refuses
 *  every such act while no test is registered. */
// canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
export function hypothesisFence(
  state: TimeState,
  ids: readonly (string | null)[],
): Refused<"hypothesis_cited" | "hypotheses_unreadable", OffendingItems> | null {
  const test = state.slots.hypothesis;
  if (test === null) return refuse("hypotheses_unreadable");
  const cited = ids.find((id): id is string => id !== null && test(id as Id<string>));
  return cited === undefined ? null : refuse("hypothesis_cited", { items: [cited as Id<string>] });
}

// ---- attestations as given ----

/** An attestation as given from outside, judged and ready to hold: its form, what it cites, the date it states (a
 *  source row's or a testimony's; a dated fact's is read from the fact), its directness and grade. */
export type GivenAttestation = {
  readonly form: "dated_fact" | "source_row" | "testimony";
  readonly datedFact: DatedFactId | null;
  readonly passage: CitedPassage | null;
  readonly system: string | null;
  readonly key: string | null;
  readonly testifier: Actor | null;
  readonly basis: string | null;
  readonly date: DateTime | null;
  readonly directness: "direct" | "reported";
  readonly grade: Grade;
};

/** What judging a given attestation can refuse. */
export type AttestationRefused =
  "arguments_malformed" | "text_malformed" | "date_malformed" | "part_unknown" | "passage_unknown";

/** A dated fact's document and grade, where it is held and the call may see that document. */
// canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
function datedFactSeen(
  state: TimeState,
  ctx: CallContext,
  id: string,
  tx: Transaction | null,
): { readonly document: string; readonly grade: Grade } | "part_unknown" | "passage_unknown" {
  const [row] = rowsIn(
    state,
    tx,
    sql`SELECT f.document, coalesce(g.grade, f.grade) AS grade FROM ${DATED_FACT} f LEFT JOIN ${EARNED} g ON g.fact = f.id WHERE f.id = ${id}`,
  );
  if (row === undefined) return "part_unknown";
  if (!state.sees(ctx, text(row.document))) return "passage_unknown";
  return { document: text(row.document), grade: json<Grade>(row.grade) };
}

/** Judges an attestation from outside: a dated fact a member cites, with the passage that states the happening (or
 *  `null`), or a member's testimony with its stated basis and the date it states (or `null`). Each may say whether it
 *  states the happening directly (the default) or reports it. A captured document attests only through a dated fact;
 *  a source's row attests only through `importSourceRows`. */
// canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export function givenAttestation(
  state: TimeState,
  ctx: CallContext,
  value: unknown,
  tx: Transaction | null = null,
): GivenAttestation | AttestationRefused {
  if (!isObject(value)) return "arguments_malformed";
  const directness = value.directness ?? "direct";
  if (directness !== "direct" && directness !== "reported") return "arguments_malformed";
  if ("datedFact" in value) {
    if (!keysAre(value, ["datedFact", "passage"], ["directness"])) return "arguments_malformed";
    const id = idText(value.datedFact);
    const at = value.passage === null ? null : passage(value.passage);
    if (id === null || (value.passage !== null && at === null)) return "arguments_malformed";
    const fact = datedFactSeen(state, ctx, id, tx);
    if (typeof fact === "string") return fact;
    if (at !== null && !state.captured(ctx, at.document)) return "passage_unknown";
    return {
      form: "dated_fact",
      datedFact: id as DatedFactId,
      passage: at,
      system: null,
      key: null,
      testifier: null,
      basis: null,
      date: null,
      directness,
      grade: fact.grade,
    };
  }
  if ("testimony" in value) {
    if (!keysAre(value, ["testimony"], ["directness"]) || !isObject(value.testimony)) return "arguments_malformed";
    const given = value.testimony;
    if (!keysAre(given, ["basis"], ["date"])) return "arguments_malformed";
    const basis = memberText(given.basis);
    if (basis === null) return "text_malformed";
    const date = given.date === undefined || given.date === null ? null : readDate(given.date, state.zone());
    if (date === null && given.date !== undefined && given.date !== null) return "date_malformed";
    return {
      form: "testimony",
      datedFact: null,
      passage: null,
      system: null,
      key: null,
      testifier: ctx.caller,
      basis,
      date,
      directness,
      grade: { scale: "testimony", letter: "D", author: ctx.caller },
    };
  }
  return "arguments_malformed";
}

/** Holds an attestation of the event (or of a relation, with `event` `null`), returning its id; `unchecked` is
 *  the bound at which the record could not tell whether its passage lies in its document, or `null`. */
export function holdAttestation(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  event: EventId | null,
  given: GivenAttestation,
  unchecked: UncheckedBound | null,
): AttestationId {
  const seq = nextSeq(tx, ATTESTATION);
  const id = must(allocateId(tx, ATTESTATION_ID, state.year(), null), "an attestation's id") as string as AttestationId;
  runIn(
    tx,
    sql`INSERT INTO ${ATTESTATION} (seq, id, event, form, dated_fact, passage, system, source_key, testifier, basis, value, precision, zone, directness, grade, unchecked, author, made_at) VALUES (${seq}, ${id}, ${event}, ${given.form}, ${given.datedFact}, ${given.passage === null ? null : canonicalJson(given.passage as unknown as JsonValue)}, ${given.system}, ${given.key}, ${given.testifier}, ${given.basis}, ${given.date?.value ?? null}, ${given.date?.precision ?? null}, ${given.date?.zone ?? null}, ${given.directness}, ${canonicalJson(given.grade as unknown as JsonValue)}, ${heldBound(unchecked)}, ${ctx.caller}, ${state.now()})`,
  );
  return id;
}

/** Whether the event already holds an attestation the same as the one given; its id if so. */
export function sameAttestation(tx: Transaction, event: EventId, given: GivenAttestation): AttestationId | null {
  const [row] = runIn(
    tx,
    sql`SELECT id FROM ${ATTESTATION} WHERE event = ${event} AND form = ${given.form} AND dated_fact IS ${given.datedFact} AND passage IS ${given.passage === null ? null : canonicalJson(given.passage as unknown as JsonValue)} AND system IS ${given.system} AND source_key IS ${given.key} AND testifier IS ${given.testifier} AND basis IS ${given.basis} AND value IS ${given.date?.value ?? null} AND zone IS ${given.date?.zone ?? null} ORDER BY seq LIMIT 1`,
  );
  return row === undefined ? null : (text(row.id) as AttestationId);
}

/** The standing relation of that kind between the two events resting on an attestation the same as the one given;
 *  its id if so. */
export function sameRelation(
  tx: Transaction,
  relation: { readonly kind: string; readonly from: EventId; readonly to: EventId },
  given: GivenAttestation,
): string | null {
  const [row] = runIn(
    tx,
    sql`SELECT r.id FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation WHERE r.kind = ${relation.kind} AND r.from_event = ${relation.from} AND r.to_event = ${relation.to} AND r.withdrawn_at IS NULL AND a.form = ${given.form} AND a.dated_fact IS ${given.datedFact} AND a.passage IS ${given.passage === null ? null : canonicalJson(given.passage as unknown as JsonValue)} AND a.testifier IS ${given.testifier} AND a.basis IS ${given.basis} AND a.value IS ${given.date?.value ?? null} AND a.zone IS ${given.date?.zone ?? null} AND a.directness = ${given.directness} ORDER BY r.seq LIMIT 1`,
  );
  return row === undefined ? null : text(row.id);
}

// ---- where ----

/** Where an event took place, from outside: an entity entities holds, the words a document states, or `null`. */
export function givenWhere(
  state: TimeState,
  ctx: CallContext,
  value: unknown,
): Where | "arguments_malformed" | "entity_unknown" | "text_malformed" {
  if (value === null || value === undefined) return null;
  if (!isObject(value)) return "arguments_malformed";
  if (keysAre(value, ["entity"])) {
    const entity = entityHeld(state, ctx, value.entity);
    return entity === null ? "entity_unknown" : { entity };
  }
  if (keysAre(value, ["stated"])) {
    const stated = memberText(value.stated, NAME_MAX);
    return stated === null ? "text_malformed" : { stated };
  }
  return "arguments_malformed";
}

// ---- the when ----

/** An attestation of an event that states a date: its id, its number in the order held, its form and the date. */
export type DatedAttestation = {
  readonly id: AttestationId;
  readonly seq: number;
  readonly form: GivenAttestation["form"];
  readonly when: DateTime;
};

/** The dated attestations of an event in the order in which they govern its when: those a member chose, the latest
 *  choice first, and then all in the order held. The first governs; among those a call may see, the first it sees does,
 *  as though the event held no other. A choice of one whose dated fact was purged counts for nothing, since nobody may
 *  see it any more; one of a source's row that now states no date leaves the first held to govern. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function datedInOrder(state: TimeState, tx: Transaction | null, event: EventId): readonly DatedAttestation[] {
  const rows = rowsIn(
    state,
    tx,
    sql`SELECT a.id, a.seq, a.form, coalesce(a.value, f.value) AS value, coalesce(a.precision, f.precision) AS precision, coalesce(a.zone, f.zone) AS zone FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.event = ${event} ORDER BY a.seq`,
  );
  const dated = rows
    .filter((row) => row.value !== null)
    .map(
      (row): DatedAttestation => ({
        id: text(row.id) as AttestationId,
        seq: Number(row.seq),
        form: text(row.form) as DatedAttestation["form"],
        when: {
          value: text(row.value),
          precision: text(row.precision) as DateTime["precision"],
          zone: text(row.zone),
        },
      }),
    );
  const ordered = new Set<DatedAttestation>();
  for (const { attestation } of rowsIn(
    state,
    tx,
    sql`SELECT attestation FROM ${CHOICE} WHERE event = ${event} ORDER BY seq DESC`,
  )) {
    const chosen = dated.find(({ id }) => id === attestation);
    if (chosen !== undefined) ordered.add(chosen);
    else if (rows.some((row) => row.id === attestation && row.form !== "dated_fact")) break;
  }
  return [...ordered, ...dated.filter((one) => !ordered.has(one))];
}

/** The governing attestation's id and the when it gives (`datedInOrder`); both `null` where none states a date. Where
 *  `among` names attestations, as though the event held those alone. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function deriveWhen(
  state: TimeState,
  tx: Transaction | null,
  event: EventId,
  among: ReadonlySet<string> | null = null,
): { readonly governing: AttestationId | null; readonly when: DateTime | null } {
  const governing = datedInOrder(state, tx, event).find(({ id }) => among === null || among.has(id));
  return governing === undefined ? { governing: null, when: null } : { governing: governing.id, when: governing.when };
}

const whenJson = (derived: ReturnType<typeof deriveWhen>): string =>
  canonicalJson(derived.when === null ? null : (plain(derived.when) as unknown as JsonValue));

/** Rebuilds the event's held when in the transaction, and answers whether its date moved: it moved when the event had
 *  a when held before and the date it gives now differs. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function rebuildWhen(state: TimeState, tx: Transaction, event: EventId): { readonly moved: boolean } {
  const [before] = runIn(tx, sql`SELECT value FROM ${WHEN} WHERE event = ${event}`);
  const derived = deriveWhen(state, tx, event);
  const value = whenJson(derived);
  runIn(
    tx,
    sql`INSERT INTO ${WHEN} (event, governing, value) VALUES (${event}, ${derived.governing}, ${value}) ON CONFLICT (event) DO UPDATE SET governing = excluded.governing, value = excluded.value`,
  );
  return { moved: before !== undefined && before.value !== "null" && before.value !== value };
}

/** The event's when as held, or `when_stale` where what is held differs from what its attestations give now. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function heldWhen(
  state: TimeState,
  event: EventId,
): { readonly governing: AttestationId | null; readonly when: DateTime | null } | "when_stale" {
  const [row] = state.rows(sql`SELECT governing, value FROM ${WHEN} WHERE event = ${event}`);
  const derived = deriveWhen(state, null, event);
  if (row === undefined || row.value !== whenJson(derived) || row.governing !== derived.governing) return "when_stale";
  return derived;
}

// ---- being put off ----

/** What may have given the day an event was put off from: an attestation that gave its when a day; and, where that is a
 *  source's row, whose date a re-import writes over, the date it then stated. A dated fact's date is never copied. */
// canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
type DayGiven = { readonly by: AttestationId; readonly row: DateTime | null };

/** What a status that puts an event off keeps of the event as it was then, so that each call is answered by what it may
 *  see of that, whatever is changed, merged, split or purged since.
 *
 *  `days` is what gave its day, in the order in which they governed: the first a call may see gave the day for it.
 *  `after` is the statuses stated before it, the latest first, down to one that every call sees; the first a call may
 *  see is the one the event had for it, and where that is `postponed`, the event was put off from the day it was put off
 *  from by that one. `said` holds each of those, and those before them, by its number as it then was, which no other
 *  statement ever takes: the attestation stating it, its own `days` where it is `postponed` (else `null`), and its own
 *  `after`. */
type PutOff = {
  readonly days: readonly DayGiven[];
  readonly after: readonly number[];
  readonly said: { readonly [seq: string]: StatusBefore };
};
type StatusBefore = {
  readonly by: AttestationId;
  readonly days: readonly DayGiven[] | null;
  readonly after: readonly number[];
};

/** What a status kept as `null` says: that the event held no day, and no status before it that tells otherwise. */
const NOTHING_KEPT: PutOff = { days: [], after: [], said: {} };

const putOffOf = (kept: string | null): PutOff => (kept === null ? NOTHING_KEPT : json<PutOff>(kept));

/** What a status the attestation states, putting the event off, keeps of it; `before` is what gave the event's day
 *  until then, in order. Where the status's own attestation gave the day already, as a notice of the new day a member
 *  made govern before they recorded the status, the event was put off from the day the attestations held before it give,
 *  if any does. */
function putOffFrom(
  tx: Transaction,
  event: EventId,
  attestation: AttestationId,
  before: readonly DatedAttestation[],
): PutOff | null {
  const at = before.findIndex(({ id }) => id === attestation);
  const own = before[at];
  const days =
    own === undefined
      ? before
      : [...before.slice(0, at), ...before.slice(at + 1).filter(({ seq }) => seq < own.seq), own];
  const after: number[] = [];
  const said: Record<string, StatusBefore> = {};
  // First put off with no new day, it was put off from the day it held then, whatever it was given since.
  for (const row of runIn(
    tx,
    sql`SELECT s.seq, s.value, s.put_off_from, s.attestation, a.form FROM ${STATED} s JOIN ${ATTESTATION} a ON a.id = s.attestation WHERE s.event = ${event} AND s.part = 'status' ORDER BY s.seq DESC`,
  )) {
    const postponed = row.value === '"postponed"';
    const everyCall = row.form !== "dated_fact";
    if (everyCall && !postponed) break;
    const kept = postponed ? putOffOf(textOrNull(row.put_off_from)) : NOTHING_KEPT;
    Object.assign(said, kept.said);
    said[Number(row.seq)] = {
      by: text(row.attestation) as AttestationId,
      days: postponed ? kept.days : null,
      after: kept.after,
    };
    after.push(Number(row.seq));
    if (everyCall) break;
  }
  if (days.length === 0 && after.length === 0) return null;
  return {
    days: days.map(({ id, form, when }) => ({ by: id, row: form === "source_row" ? plain(when) : null })),
    after,
    said,
  };
}

/** What a status keeps, as JSON, with each day a source's row gave in one zone read in another. */
export function putOffInZone(kept: string, row: string, was: string, zone: string): string {
  const read = (days: readonly DayGiven[]): readonly DayGiven[] =>
    days.map((day) => (day.by === row && day.row?.zone === was ? { ...day, row: { ...day.row, zone } } : day));
  const { days, after, said } = json<PutOff>(kept);
  const before = Object.entries(said).map(([seq, one]) => [seq, { ...one, days: one.days && read(one.days) }]);
  return canonicalJson({ days: read(days), after, said: Object.fromEntries(before) } as unknown as JsonValue);
}

/** The day an event was put off from by a status that kept this, as the call may see it; `null` where, for it, the event
 *  held none. A limited document's date is told neither by the answer nor by a change in it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function dayPutOffFrom(state: TimeState, ctx: CallContext, kept: string | null): DateTime | null {
  const { days, after, said } = putOffOf(kept);
  const lastSeen = (before: readonly number[]): StatusBefore | undefined =>
    before.flatMap((seq) => said[seq] ?? []).find(({ by }) => attestationIdSeen(state, ctx, by));
  let held = days;
  for (let last = lastSeen(after); last !== undefined && last.days !== null; last = lastSeen(last.after))
    held = last.days;
  const given = held.find(({ by }) => attestationIdSeen(state, ctx, by));
  return given === undefined ? null : (given.row ?? datedBy(state, given.by));
}

/** What a status that put the event off keeps, as `EventOffs` holds it: each day that whoever asks sees given, judged, and
 *  each status before it that they see, once however many come after it. Both end with the first that every member sees. */
function putOffRead(
  state: TimeState,
  kept: PutOff,
  judge: (from: DateTime | null) => boolean,
  told: { readonly before: Record<string, StatusBeforeOff>; readonly limits: (by: AttestationId) => number | null },
): PutOffRead {
  const read = (days: readonly DayGiven[], after: readonly number[]): PutOffRead => {
    const judged: { by: AttestationId; off: boolean }[] = [];
    for (const { by, row } of days) {
      const limits = told.limits(by);
      if (limits === null) continue;
      judged.push({ by, off: judge(row ?? datedBy(state, by)) });
      if (limits === 0) break;
    }
    const numbers: number[] = [];
    for (const seq of after) {
      const said = kept.said[seq];
      const limits = said === undefined ? null : told.limits(said.by);
      if (said === undefined || limits === null) continue;
      numbers.push(seq);
      told.before[seq] ??= { by: said.by, putOff: said.days === null ? null : read(said.days, said.after) };
      if (limits === 0) break;
    }
    return { days: judged, after: numbers };
  };
  return read(kept.days, kept.after);
}

/** Whether the event is put off with no new day known, by the status the call sees and the when it sees: `postponed`
 *  whatever day it holds, and `rescheduled` until it holds a day its dates settle to be another than the one it was put
 *  off from. A status says that there is a new day, and never which. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:8ghvb1 — Undetermined is a first-class answer
function isPutOff(status: EventStatus, from: () => DateTime | null, when: DateTime | null): boolean {
  if (status !== "rescheduled") return status === "postponed";
  if (when === null) return true;
  const held = from();
  return held !== null && order(held, when) === "undetermined";
}

/** The date an attestation states, its dated fact's where it rests on one; `null` where it states none, or its document
 *  was purged. */
function datedBy(state: TimeState, attestation: AttestationId): DateTime | null {
  const [row] = state.rows(
    sql`SELECT coalesce(a.value, f.value) AS value, coalesce(a.precision, f.precision) AS precision, coalesce(a.zone, f.zone) AS zone FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.id = ${attestation}`,
  );
  if (row === undefined || row.value === null) return null;
  return {
    value: text(row.value),
    precision: text(row.precision) as DateTime["precision"],
    zone: text(row.zone),
  };
}

// ---- reading an event ----

/** What the call may see of an attestation: a testimony and a source's row always; a dated fact where it sees the
 *  fact's document and the passage's. */
export function attestationSeen(state: TimeState, ctx: CallContext, row: Readonly<Record<string, unknown>>): boolean {
  if (row.form !== "dated_fact") return true;
  if (row.fact_document === null || !state.sees(ctx, text(row.fact_document))) return false;
  return row.passage === null || state.sees(ctx, json<CitedPassage>(row.passage).document);
}

/** What the call may see of an event's place in time: its attestations the call sees, their ids, the governing one
 *  where seen, and its when through it (`null` where the governing attestation is unseen or states none); or why the
 *  event is answered as unknown, or its when as stale (a lenient read derives it afresh). */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function placeOf(
  state: TimeState,
  ctx: CallContext,
  id: EventId,
  lenient: boolean,
):
  | {
      readonly rows: readonly Readonly<Record<string, unknown>>[];
      readonly seen: ReadonlySet<string>;
      readonly governing: AttestationId | null;
      readonly when: DateTime | null;
    }
  | "event_unknown"
  | "when_stale" {
  const rows = attestationsSeen(state, ctx, id);
  if (rows.length === 0) return "event_unknown";
  const held = heldWhen(state, id);
  if (held === "when_stale" && !lenient) return "when_stale";
  const when = held === "when_stale" ? deriveWhen(state, null, id) : held;
  const seen = new Set(rows.map((att) => text(att.id)));
  const governing = when.governing !== null && seen.has(when.governing) ? when.governing : null;
  return { rows, seen, governing, when: governing === null || when.when === null ? null : plain(when.when) };
}

/** Whether the call may see the attestation of that id, whichever event it is held on now and whatever day it states. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function attestationIdSeen(
  state: TimeState,
  ctx: CallContext,
  id: string,
  tx: Transaction | null = null,
): boolean {
  return rowsIn(
    state,
    tx,
    sql`SELECT a.form, a.passage, f.document AS fact_document FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.id = ${id}`,
  ).some((row) => attestationSeen(state, ctx, row));
}

/** What an event concerns, as the call may see it: each target that an attestation it sees states, once, in target
 *  order. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function concernsSeen(state: TimeState, ctx: CallContext, id: EventId): readonly string[] {
  const targets = state
    .rows(
      sql`SELECT c.target, a.form, a.passage, f.document AS fact_document FROM ${CONCERN} c JOIN ${ATTESTATION} a ON a.id = c.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE c.event = ${id} ORDER BY c.target`,
    )
    .filter((row) => attestationSeen(state, ctx, row))
    .map((row) => text(row.target));
  return [...new Set(targets)];
}

/** A statement of an event's status or where: its value, as JSON; the attestation stating it; and, for a status that
 *  puts it off, what it keeps of the event as it was then (`PutOff`), as JSON. */
type Stated = {
  readonly value: string;
  readonly by: AttestationId;
  readonly from: string | null;
};

/** The statements of an event's status or where that the call may see, the latest first, each value as JSON with the
 *  attestation stating it; none where one is stated only by a document it may not see, or by a purged one, which tells
 *  it nothing. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function statedSeen(state: TimeState, ctx: CallContext, id: EventId, part: "status" | "place"): readonly Stated[] {
  return state
    .rows(
      sql`SELECT s.value, s.put_off_from, a.id AS attestation, a.form, a.passage, f.document AS fact_document FROM ${STATED} s JOIN ${ATTESTATION} a ON a.id = s.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE s.event = ${id} AND s.part = ${part} ORDER BY s.seq DESC`,
    )
    .filter((row) => attestationSeen(state, ctx, row))
    .map((row) => ({
      value: text(row.value),
      by: text(row.attestation) as AttestationId,
      from: textOrNull(row.put_off_from),
    }));
}

/** The standing events of the kinds asked (all where `null`) linked to a target through an attestation the call may
 *  see stating the link: a participant naming it, in one of the roles asked (any where `null`), and, where no roles
 *  are asked, a concern naming it; each once, in id order. A link stated only by a document the call may not see, or
 *  only by a purged one, links nothing for it, though the event is otherwise seen. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:vehp3e — Each participant cites the attestation that states it
export function linkedEvents(
  state: TimeState,
  ctx: CallContext,
  target: string,
  kinds: readonly string[] | null,
  roles: readonly string[] | null,
): readonly EventId[] {
  // A participant's attestation is one of its own event's, as the event's view requires; a concern's may be another
  // event's after a split, as `concernsSeen` reads it.
  const parts = state
    .rows(
      sql`SELECT p.event, p.role, e.kind, a.form, a.passage, f.document AS fact_document FROM ${PARTICIPANT} p JOIN ${EVENT} e ON e.id = p.event JOIN ${ATTESTATION} a ON a.id = p.attestation AND a.event = p.event LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE p.entity = ${target} AND p.replaced_by IS NULL AND e.absorbed_into IS NULL`,
    )
    .filter((row) => roles === null || roles.includes(text(row.role)));
  const concerns =
    roles === null
      ? state.rows(
          sql`SELECT c.event, e.kind, a.form, a.passage, f.document AS fact_document FROM ${CONCERN} c JOIN ${EVENT} e ON e.id = c.event JOIN ${ATTESTATION} a ON a.id = c.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE c.target = ${target} AND e.absorbed_into IS NULL`,
        )
      : [];
  const linked = [...parts, ...concerns]
    .filter((row) => kinds === null || kinds.includes(text(row.kind)))
    .filter((row) => attestationSeen(state, ctx, row))
    .map((row) => text(row.event) as EventId);
  return [...new Set(linked)].sort();
}

/** The larger event held with an event, as the call may see it: the first stated where it may see both that event and the
 *  attestation stating that this one lies in it; `null` where none is. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function heldWithin(state: TimeState, ctx: CallContext, id: EventId): EventId | null {
  const own = state
    .rows(
      sql`SELECT w.larger, a.form, a.passage, f.document AS fact_document FROM ${WITHIN} w JOIN ${ATTESTATION} a ON a.id = w.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE w.event = ${id} ORDER BY w.seq`,
    )
    .find((row) => attestationSeen(state, ctx, row) && seenStanding(state, ctx, row.larger) !== null);
  return own === undefined ? null : (text(own.larger) as EventId);
}

/** The larger event an event is within, as the call may see it: the one held with the event (`heldWithin`); else the
 *  latest standing `within` relation whose attestation the call may see; `null` where neither is. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function withinSeen(state: TimeState, ctx: CallContext, id: EventId): EventId | null {
  const own = heldWithin(state, ctx, id);
  if (own !== null) return own;
  const [inside] = state
    .rows(
      sql`SELECT r.to_event, a.form, a.passage, f.document AS fact_document FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE r.from_event = ${id} AND r.kind = 'within' AND r.withdrawn_at IS NULL ORDER BY r.seq DESC`,
    )
    .filter((rel) => attestationSeen(state, ctx, rel));
  return inside === undefined ? null : (text(inside.to_event) as EventId);
}

/** The standing events said to be within an event through an attestation the call may see: those held within it, and
 *  those a standing `within` relation places in it; each once, in id order. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function eventsWithin(state: TimeState, ctx: CallContext, event: EventId): readonly EventId[] {
  const held = state
    .rows(sql`SELECT DISTINCT event FROM ${WITHIN} WHERE larger = ${event}`)
    .map((row) => text(row.event) as EventId)
    .filter((id) => heldWithin(state, ctx, id) === event);
  const related = state
    .rows(
      sql`SELECT r.from_event AS event, a.form, a.passage, f.document AS fact_document FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE r.to_event = ${event} AND r.kind = 'within' AND r.withdrawn_at IS NULL`,
    )
    .filter((rel) => attestationSeen(state, ctx, rel))
    .map((row) => text(row.event) as EventId);
  return [...new Set([...held, ...related])].sort();
}

/** An attestation row as the contract's `Attestation`. */
function attestationOf(row: Readonly<Record<string, unknown>>, governing: AttestationId | null): Attestation {
  const by: AttestedBy =
    row.form === "dated_fact"
      ? {
          datedFact: text(row.dated_fact) as DatedFactId,
          passage: row.passage === null ? null : json<CitedPassage>(row.passage),
        }
      : row.form === "source_row"
        ? { sourceRow: { system: text(row.system), key: text(row.source_key) } }
        : { testimony: { author: text(row.testifier) as Actor, basis: text(row.basis) } };
  return {
    id: text(row.id) as AttestationId,
    by,
    directness: text(row.directness) as Attestation["directness"],
    grade: json<Grade>(row.grade),
    governs: row.id === governing,
    ...uncheckedOf(row),
    ...staleOf(row),
  };
}

/** A participant row as the contract's `Participant`. */
export function participantOf(row: Readonly<Record<string, unknown>>): Participant {
  return {
    id: text(row.id) as ParticipantId,
    entity: text(row.entity) as EntityId,
    role: text(row.role) as Role,
    attestation: text(row.attestation) as AttestationId,
    vote: textOrNull(row.vote),
  };
}

/** An event's status as the call may see it, what states it, and whether it is put off from the when it holds. */
export function statusSeen(
  state: TimeState,
  ctx: CallContext,
  id: EventId,
  when: DateTime | null,
): Pick<Event, "status" | "statusBy" | "putOff"> {
  const [stated] = statedSeen(state, ctx, id, "status");
  if (stated === undefined) return { status: null, statusBy: null, putOff: false };
  const status = json<EventStatus>(stated.value);
  return {
    status,
    statusBy: stated.by,
    putOff: isPutOff(status, () => dayPutOffFrom(state, ctx, stated.from), when),
  };
}

/** Whether an event gives no date, by each status the call may see, the latest first, down to the first that every member
 *  may see, with all that it is judged by for whoever sees less; or, read `whole`, down to the last, as though none were
 *  open to every member. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function offsSeen(state: TimeState, ctx: CallContext, id: EventId, whole: boolean): EventOffs | null {
  const place = placeOf(state, ctx, id, true);
  if (typeof place === "string") return null;
  const { when } = place;
  const limited: Record<string, LimitedTo> = {};
  const known = new Map<AttestationId, number | null>();
  /** How many of the documents an attestation rests on are limited (one at least where read whole), or `null` where the
   *  call may not see it. */
  const limits = (by: AttestationId): number | null => {
    const held = known.get(by);
    if (held !== undefined) return held;
    const to = attestationIdSeen(state, ctx, by) ? limitedToOf(state, by) : null;
    const count = to === null ? null : whole ? Math.max(1, to.length) : to.length;
    if (to !== null && count !== 0) limited[by] = to;
    known.set(by, count);
    return count;
  };
  const before: Record<string, StatusBeforeOff> = {};
  const judge = (day: DateTime | null) => isPutOff("rescheduled", () => day, when);
  const stated: EventOffs["stated"][number][] = [];
  for (const { value, by, from } of statedSeen(state, ctx, id, "status")) {
    const status = json<EventStatus>(value);
    const open = limits(by) === 0;
    stated.push(
      status === "rescheduled"
        ? { by, putOff: putOffRead(state, putOffOf(from), judge, { before, limits }) }
        : { by, off: status === "canceled" || status === "postponed" },
    );
    if (open) break;
  }
  return { stated, before, dayless: judge(null), limited };
}

/** Reads what `offsSeen` kept as whoever sees, of the limited attestations, those that `sees` tells: as `statusSeen` and
 *  `dayPutOffFrom` read the event for one call. */
export function offReadBy(
  { stated, before, dayless, limited }: EventOffs,
  sees: (by: AttestationId, to: LimitedTo) => boolean,
): boolean {
  const seen = ({ by }: { readonly by: AttestationId }): boolean => {
    const to = limited[by];
    return to === undefined || sees(by, to);
  };
  const status = stated.find(seen);
  if (status === undefined) return false;
  if ("off" in status) return status.off;
  const lastSeen = (after: readonly number[]) => after.flatMap((seq) => before[seq] ?? []).find(seen)?.putOff ?? null;
  let { putOff } = status;
  for (let last = lastSeen(putOff.after); last !== null; last = lastSeen(last.after)) putOff = last;
  return putOff.days.find(seen)?.off ?? dayless;
}

// ---- who could see what is kept ----

/** The documents an attestation rests on, each `null` where its dated fact was purged; none for a testimony or a
 *  source's row; and the id itself where no attestation has it. */
function documentsOf(state: TimeState, id: string): readonly (string | null)[] {
  const [row] = state.rows(
    sql`SELECT a.form, a.passage, f.document AS fact_document FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.id = ${id}`,
  );
  if (row === undefined) return [id];
  if (row.form !== "dated_fact") return [];
  const passage = row.passage === null ? [] : [json<CitedPassage>(row.passage).document as string];
  return [...new Set([textOrNull(row.fact_document), ...passage])];
}

export const limitedToOf = (state: TimeState, id: string): LimitedTo =>
  documentsOf(state, id).flatMap((document) => {
    const to = document === null ? null : wholeRestriction(state.record, document as Id<string>);
    return to === null ? [] : [to];
  });

/** Whether a sight lets in who holds it where a document is limited to those projects. */
const letsIn = ({ projects, keptAway = [] }: Sight, to: readonly Id<string>[]): boolean =>
  projects === "all" || (to.some((one) => projects.includes(one)) && !to.some((one) => keptAway.includes(one)));

// canon:p80hn5 — A fact from a public document follows that document's visibility
export function seenOrGoneOf(state: TimeState, ctx: CallContext, id: string, to: LimitedTo): boolean {
  let gone = false;
  for (const document of documentsOf(state, id)) {
    if (document !== null && state.sees(ctx, document)) continue;
    // One still held is unseen only by whoever its projects don't let in; one unseen though they do is gone.
    const now = document === null ? null : wholeRestriction(state.record, document as Id<string>);
    if (now !== null && !letsIn(ctx.sight, now)) return false;
    gone = true;
  }
  return !gone || to.every((projects) => letsIn(ctx.sight, projects));
}

/** The event as the call may see it: `event_unknown` where it may see none of its attestations, and `when_stale`
 *  where its held when is stale; a list, which refuses no one item, asks it `lenient`, and is given the when derived
 *  afresh, never the stale one held. Its when is shown only where the call may see the governing attestation. */
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function eventView(
  state: TimeState,
  ctx: CallContext,
  id: EventId,
  lenient = false,
): Event | "event_unknown" | "when_stale" {
  const [row] = state.rows(sql`SELECT * FROM ${EVENT} WHERE id = ${id}`);
  if (row === undefined) return "event_unknown";
  const place = placeOf(state, ctx, id, lenient);
  if (typeof place === "string") return place;
  const { rows, seen, governing } = place;
  const participants = state
    .rows(sql`SELECT * FROM ${PARTICIPANT} WHERE event = ${id} AND replaced_by IS NULL ORDER BY seq`)
    .filter((part) => seen.has(text(part.attestation)))
    .map(participantOf);
  const concerns = concernsSeen(state, ctx, id) as Id<string>[];
  const within = withinSeen(state, ctx, id);
  const [where] = statedSeen(state, ctx, id, "place");
  const aliases = [
    ...state.rows(sql`SELECT act FROM ${ALIAS} WHERE event = ${id} ORDER BY act`).map((a) => text(a.act)),
    ...state
      .rows(
        sql`WITH RECURSIVE one (id) AS (SELECT id FROM ${EVENT} WHERE absorbed_into = ${id} UNION SELECT e.id FROM ${EVENT} e JOIN one ON e.absorbed_into = one.id) SELECT id FROM one ORDER BY id`,
      )
      .map((a) => text(a.id)),
  ];
  return {
    id,
    kind: text(row.kind) as EventKind,
    ...statusSeen(state, ctx, id, place.when),
    when: place.when,
    where: where === undefined ? null : json<Where>(where.value),
    participants,
    concerns,
    within,
    attestations: rows.map((att) => attestationOf(att, governing)),
    aliases,
  };
}

/** The when an event gives to what is dated by it: none while it is put off, nor once canceled. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const dateGiven = ({ putOff, status, when }: Pick<Event, "putOff" | "status" | "when">): Event["when"] =>
  putOff || status === "canceled" ? null : when;

/** Whether an event so placed gives no date, as the call may see it: it holds none, was put off or is canceled. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export function givesNoDate(state: TimeState, ctx: CallContext, id: EventId, when: DateTime | null): boolean {
  return when === null || dateGiven({ ...statusSeen(state, ctx, id, when), when: plain(when) }) === null;
}

// ---- vocabularies ----

export const isEventKind = (value: string): value is EventKind => (EVENT_KINDS as readonly string[]).includes(value);
export const isEventStatus = (value: string): value is EventStatus =>
  (EVENT_STATUSES as readonly string[]).includes(value);
export const isRole = (value: string): value is Role => (ROLES as readonly string[]).includes(value);

/** Holds a new event row in the transaction, its when rebuilt; returns its id. */
export function holdEventRow(state: TimeState, tx: Transaction, ctx: CallContext, kind: EventKind, id: EventId): void {
  runIn(
    tx,
    sql`INSERT INTO ${EVENT} (id, kind, absorbed_into, author, made_at) VALUES (${id}, ${kind}, ${null}, ${ctx.caller}, ${state.now()})`,
  );
}

/** Holds the larger event an event is within, as the attestation states it: in place of the one it stated before, else
 *  behind what others state. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function holdWithin(tx: Transaction, event: EventId, larger: EventId, attestation: string): void {
  runIn(
    tx,
    sql`INSERT INTO ${WITHIN} (event, larger, attestation) VALUES (${event}, ${larger}, ${attestation}) ON CONFLICT (event, attestation) DO UPDATE SET larger = excluded.larger`,
  );
}

/** Records what an attestation states of an event, its status, its where or both, as the latest statement of each;
 *  `before` is what gave the event's day until this act, in order, by which a status that puts it off says from what day;
 *  `byRow` where a source's row itself states it, and not a member citing one. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export function holdStated(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  event: EventId,
  attestation: AttestationId,
  stated: { readonly status?: EventStatus; readonly place?: Where },
  before: readonly DatedAttestation[] = datedInOrder(state, tx, event),
  byRow = false,
): void {
  for (const [part, value] of Object.entries(stated)) {
    const off = part === "status" && (value === "postponed" || value === "rescheduled");
    const from = off ? putOffFrom(tx, event, attestation, before) : null;
    runIn(
      tx,
      sql`INSERT INTO ${STATED} (event, part, value, attestation, put_off_from, by_row, author, made_at) VALUES (${event}, ${part}, ${canonicalJson(value as unknown as JsonValue)}, ${attestation}, ${from === null ? null : canonicalJson(from as unknown as JsonValue)}, ${byRow ? 1 : 0}, ${ctx.caller}, ${state.now()})`,
    );
  }
}

/** Adds what the attestation states that the event concerns, each once. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function addConcerns(
  tx: Transaction,
  event: EventId,
  attestation: AttestationId,
  targets: readonly string[],
): void {
  for (const target of new Set(targets))
    runIn(
      tx,
      sql`INSERT INTO ${CONCERN} (event, target, attestation) VALUES (${event}, ${target}, ${attestation}) ON CONFLICT DO NOTHING`,
    );
}
