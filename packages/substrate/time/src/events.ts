// Events: a happening held apart from the records that attest it. Each is held from a first attestation and attested
// further; its when is derived from its governing attestation and rebuilt in the transaction of every change to its
// attestations; who took part, where, what it concerns and what it is within are held beside it, each cited.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Grade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type JsonValue, parseId, type Refused } from "@civicsmith/kernel-grammar";
import { type CallContext, joinedOf, type OffendingItems, type Sight } from "@civicsmith/kernel-ops";
import { focusOf, purgedBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { type Actor, allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import { type CitedPassage, type EntityId, entityOf, type UncheckedBound } from "@civicsmith/substrate-entities";
import type {
  Attestation,
  AttestationId,
  AttestedBy,
  DatedFactId,
  Event,
  EventDetails,
  EventId,
  EventKind,
  EventOffs,
  EventStatus,
  LimitedTo,
  Participant,
  ParticipantId,
  PutOffRead,
  RelationRead,
  Role,
  StatusBeforeOff,
  Where,
} from "../contract.ts";
import { ofAsked } from "./apart.ts";
import { type DaySpan, daysCovered, inOrder, isSameDay, isSameDayIn, order, plain, readDate } from "./dates.ts";
import { UNKNOWN_DAY } from "./day-moves.ts";
import { ATTESTATION_ID, EVENT_ID, EVENT_KINDS, EVENT_STATUSES, ROLES } from "./declare.ts";
import { must, refuse } from "./outcome.ts";
import { eventRemoved } from "./removed.ts";
import {
  gradeRead,
  heldBound,
  idText,
  inTextOf,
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
import { type Asker, NO_SIGHT, rowsIn, runIn, type TimeState } from "./state.ts";
import {
  ALIAS,
  ATTESTATION,
  CHOICE,
  CONCERN,
  DATED_FACT,
  EARNED,
  EVENT,
  GONE,
  IN_TEXT,
  PARTICIPANT,
  PASSAGE_ON,
  PIECE,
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
  const event = standing(state, part.event);
  return event !== null && attestationOfEventSeen(state, ctx, event, part.attestation);
}

/** The attestations of an event the call may see, in the order held, each with its dated fact's document. */
export function attestationsSeen(
  state: TimeState,
  ctx: Asker,
  id: EventId,
  tx: Transaction | null = null,
): readonly Readonly<Record<string, unknown>>[] {
  return rowsIn(
    state,
    tx,
    sql`SELECT a.*, f.document AS fact_document, s.marked_at AS stale, i.in_text, f.author AS fact_author, f.method AS fact_method FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact LEFT JOIN ${STALE} s ON s.fact = a.dated_fact LEFT JOIN ${IN_TEXT} i ON i.fact = a.dated_fact WHERE a.event = ${id} ORDER BY a.seq`,
  ).filter((att) => attestationSeen(state, ctx, att));
}

/** The same of the event that an id names to the call: of one joined to another after all that the call had seen of it was
 *  withdrawn or gone, what was its own. What counts for the call is never of such a one (`sidesOf`), so an event asked for
 *  by the id that stands is read as it is, unless what was withdrawn counts here. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function attestationsTo(
  state: TimeState,
  ctx: CallContext,
  asked: string,
  tx: Transaction | null = null,
): readonly Readonly<Record<string, unknown>>[] {
  const event = standing(state, asked, tx);
  const seen = event === null ? [] : attestationsSeen(state, ctx, event, tx);
  if (event === null || seen.length === 0 || (event === asked && !state.countsWithdrawn)) return seen;
  const isOf = ofAsked(state, ctx, event, asked);
  return seen.filter(({ id }) => isOf(text(id)));
}

/** The standing event an id names, where the call may see it (one of its attestations), or `null`: an event the call
 *  may not see is answered as unknown, never acted on. Given the id that stands, it goes by
 *  all that the event has, also where what was withdrawn counts and some of that is apart (`sidesOf`): packages and links
 *  name by that id what was joined into it, and would else take it for one that the call never saw. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function seenStanding(
  state: TimeState,
  ctx: CallContext,
  value: unknown,
  tx: Transaction | null = null,
): EventId | null {
  const id = standing(state, value, tx);
  if (id === null) return null;
  const seen = id === value ? attestationsSeen(state, ctx, id, tx) : attestationsTo(state, ctx, text(value), tx);
  return seen.length === 0 ? null : id;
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
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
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
  readonly form: "dated_fact" | "passage" | "source_row" | "testimony";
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

/** A dated fact's document and the grade it was given, which is what an attestation keeps (`gradeRead` reads it), where it
 *  is held and the call may see that document. */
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
    sql`SELECT f.document, f.made_at, coalesce(g.grade, f.grade) AS grade FROM ${DATED_FACT} f LEFT JOIN ${EARNED} g ON g.fact = f.id WHERE f.id = ${id}`,
  );
  // One read in a file that gave way is answered as once it is removed.
  if (row === undefined || state.wentBefore(text(row.document), row.made_at)) return "part_unknown";
  if (!state.sees(ctx, text(row.document))) return "passage_unknown";
  return { document: text(row.document), grade: json<Grade>(row.grade) };
}

/** Judges an attestation from outside: a dated fact a member cites, with the passage that states the happening (or
 *  `null`), or a member's testimony with its stated basis and the date it states (or `null`). Each may say whether it
 *  states the happening directly (the default) or reports it. A captured document attests only through a dated fact;
 *  a source's row attests only through `importSourceRows`. A relation alone (`ofRelation`), which has no day, may rest on
 *  the passage that states it: read once, and so C. */
// canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export function givenAttestation(
  state: TimeState,
  ctx: CallContext,
  value: unknown,
  tx: Transaction | null = null,
  ofRelation = false,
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
  if (ofRelation && "passage" in value) {
    const at = passage(value.passage);
    if (at === null || !keysAre(value, ["passage"], ["directness"])) return "arguments_malformed";
    if (!state.captured(ctx, at.document)) return "passage_unknown";
    return {
      form: "passage",
      datedFact: null,
      passage: at,
      system: null,
      key: null,
      testifier: null,
      basis: null,
      date: null,
      directness,
      grade: { scale: "capture", letter: "C" },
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
 *  the bound at which the record could not tell whether its passage lies in its document, or `null`. It attests an event
 *  of the kind the caller reads, and is numbered before what others state of that, which stands for whoever sees it. It
 *  keeps the document it was read from (`fact_from`), by which it is told who could see it once that is gone. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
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
  const [fact] = runIn(tx, sql`SELECT document FROM ${DATED_FACT} WHERE id = ${given.datedFact}`);
  const from = textOrNull(fact?.document ?? given.passage?.document ?? null);
  const at = state.readAt(from, given.passage?.document ?? null);
  runIn(
    tx,
    sql`INSERT INTO ${ATTESTATION} (seq, id, event, form, dated_fact, fact_from, passage, system, source_key, testifier, basis, value, precision, zone, directness, grade, unchecked, author, made_at) VALUES (${seq}, ${id}, ${event}, ${given.form}, ${given.datedFact}, ${from}, ${given.passage === null ? null : canonicalJson(given.passage as unknown as JsonValue)}, ${given.system}, ${given.key}, ${given.testifier}, ${given.basis}, ${given.date?.value ?? null}, ${given.date?.precision ?? null}, ${given.date?.zone ?? null}, ${given.directness}, ${canonicalJson(given.grade as unknown as JsonValue)}, ${heldBound(unchecked)}, ${ctx.caller}, ${at})`,
  );
  if (event !== null && from !== null) keepLimits(state, tx, event);
  if (event !== null && given.passage !== null)
    runIn(tx, sql`INSERT INTO ${PASSAGE_ON} (attestation, document) VALUES (${id}, ${given.passage.document})`);
  if (event !== null)
    runIn(
      tx,
      sql`INSERT INTO ${STATED} (seq, event, part, value, attestation, author, made_at) VALUES ((SELECT coalesce(min(seq), 1) - 1 FROM ${STATED}), ${event}, ${"kind"}, ${canonicalJson(kindSeen(state, ctx, event, tx))}, ${id}, ${ctx.caller}, ${state.now()})`,
    );
  return id;
}

/** Whether the event already holds an attestation the same as the one given, and one that counts; its id if so. */
export function sameAttestation(
  state: TimeState,
  tx: Transaction,
  event: EventId,
  given: GivenAttestation,
): AttestationId | null {
  const row = runIn(
    tx,
    sql`SELECT id, form, fact_from, passage, made_at FROM ${ATTESTATION} WHERE event = ${event} AND form = ${given.form} AND dated_fact IS ${given.datedFact} AND passage IS ${given.passage === null ? null : canonicalJson(given.passage as unknown as JsonValue)} AND system IS ${given.system} AND source_key IS ${given.key} AND testifier IS ${given.testifier} AND basis IS ${given.basis} AND value IS ${given.date?.value ?? null} AND zone IS ${given.date?.zone ?? null} AND withdrawn_at IS NULL ORDER BY seq`,
  ).find((held) => !isOutdated(state, held));
  return row === undefined ? null : (text(row.id) as AttestationId);
}

/** The standing relation of that kind between the two events resting on an attestation the same as the one given, and
 *  one that counts; its id if so. */
export function sameRelation(
  state: TimeState,
  tx: Transaction,
  relation: { readonly kind: string; readonly from: EventId; readonly to: EventId },
  given: GivenAttestation,
): string | null {
  const row = runIn(
    tx,
    sql`SELECT r.id, a.form, a.fact_from, a.passage, a.made_at FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation WHERE r.kind = ${relation.kind} AND r.from_event = ${relation.from} AND r.to_event = ${relation.to} AND r.withdrawn_at IS NULL AND a.form = ${given.form} AND a.dated_fact IS ${given.datedFact} AND a.passage IS ${given.passage === null ? null : canonicalJson(given.passage as unknown as JsonValue)} AND a.testifier IS ${given.testifier} AND a.basis IS ${given.basis} AND a.value IS ${given.date?.value ?? null} AND a.zone IS ${given.date?.zone ?? null} AND a.directness = ${given.directness} ORDER BY r.seq`,
  ).find((held) => !isOutdated(state, held));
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
 *  as though the event held no other. One that a purge took, with its dated fact or with the document its passage is of,
 *  or that rests on a document marked expunged (`GONE`), or whose going has been told (`gone_told`), as is that of one read
 *  in a file that gave way, gives none, and a choice of it counts for nothing, since nobody may see it any more; one of a source's row that now states no date leaves the first held to govern. One that was withdrawn is passed over,
 *  as is a choice of it, until it is brought back (`countsWithdrawn`). Asked `untold`, one so taken that
 *  nothing has told of yet stands in its place, with the day it gave, or `UNKNOWN_DAY` where that went with it. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function datedInOrder(
  state: TimeState,
  tx: Transaction | null,
  event: EventId,
  untold = false,
): readonly DatedAttestation[] {
  const rows = rowsIn(
    state,
    tx,
    sql`SELECT a.id, a.seq, a.form, a.gone_told, coalesce(a.value, f.value) AS value, coalesce(a.precision, f.precision) AS precision, coalesce(a.zone, f.zone) AS zone FROM ${ATTESTATION} a LEFT JOIN ${PASSAGE_ON} p ON p.attestation = a.id LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact AND (a.passage IS NULL OR p.attestation IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM ${GONE} g WHERE g.document IN (f.document, p.document)) AND a.gone_told = 0 WHERE a.event = ${event} AND (a.withdrawn_at IS NULL OR ${state.countsWithdrawn ? 1 : 0}) ORDER BY a.seq`,
  );
  const dated = rows.flatMap((row): readonly DatedAttestation[] => {
    const id = text(row.id) as AttestationId;
    const isUntold = untold && row.value === null && row.form === "dated_fact" && Number(row.gone_told) === 0;
    if (row.value === null && !isUntold) return [];
    const when = isUntold
      ? (datedBy(state, id, tx) ?? UNKNOWN_DAY)
      : {
          value: text(row.value),
          precision: text(row.precision) as DateTime["precision"],
          zone: text(row.zone),
        };
    return [{ id, seq: Number(row.seq), form: text(row.form) as DatedAttestation["form"], when }];
  });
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

/** The attestation that governs among those named, or among all, and the when it gives (`datedInOrder`); both `null` where
 *  none of them states a date. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function deriveWhen(
  dated: readonly DatedAttestation[],
  among: ReadonlySet<string> | null = null,
): { readonly governing: AttestationId | null; readonly when: DateTime | null } {
  const governing = dated.find(({ id }) => among === null || among.has(id));
  return governing === undefined ? { governing: null, when: null } : { governing: governing.id, when: governing.when };
}

/** A day an attestation gave an event, as its held when keeps it. */
export type DayHeld = { readonly by: AttestationId; readonly when: DateTime };

const daysJson = (dated: readonly DatedAttestation[]): string =>
  canonicalJson(dated.map(({ id, when }) => ({ by: id, when: plain(when) })) as unknown as JsonValue);

/** Every day the event's held when keeps, in the order in which they govern, read through the transaction. */
export function daysHeld(tx: Transaction, event: EventId): readonly DayHeld[] {
  const [row] = runIn(tx, sql`SELECT days FROM ${WHEN} WHERE event = ${event}`);
  return row === undefined ? [] : json<readonly DayHeld[]>(row.days);
}

/** Rebuilds the event's held when in the transaction. Whether its date moved by it is `movedSince`'s. Asked to keep what
 *  is `untold`, in a copy put back, it keeps among the days those that a purge took and nothing has told of yet, so that
 *  the when is stale until that is told (`takenByPurge`). */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function rebuildWhen(state: TimeState, tx: Transaction, event: EventId, untold = false): void {
  const dated = datedInOrder(state, tx, event);
  const days = untold ? datedInOrder(state, tx, event, true) : dated;
  const { governing, when } = deriveWhen(dated);
  const value = canonicalJson(when === null ? null : (plain(when) as unknown as JsonValue));
  const covered = dated.map((one) => daysCovered(one.when));
  const [first = null] = covered.map((one) => one.first).sort();
  const last =
    covered
      .map((one) => one.last)
      .sort()
      .at(-1) ?? null;
  runIn(
    tx,
    sql`INSERT INTO ${WHEN} (event, governing, value, days, first_day, last_day) VALUES (${event}, ${governing}, ${value}, ${daysJson(days)}, ${first}, ${last}) ON CONFLICT (event) DO UPDATE SET governing = excluded.governing, value = excluded.value, days = excluded.days, first_day = excluded.first_day, last_day = excluded.last_day`,
  );
}

/** The event's dated attestations, in the order in which they govern, or `when_stale` where what is held differs from what
 *  they give now. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function heldWhen(state: TimeState, event: EventId): readonly DatedAttestation[] | "when_stale" {
  const [row] = state.rows(sql`SELECT days FROM ${WHEN} WHERE event = ${event}`);
  const dated = datedInOrder(state, null, event);
  if (row === undefined) return "when_stale";
  return row.days === daysJson(dated) ? dated : "when_stale";
}

/** A part of time that a read asks events of: some days (`null` for none); with them, or alone, the events that hold no
 *  date for the call (`undated`); and those that are put off or canceled for it (`off`). */
export type Stretch = { readonly days: DaySpan | null; readonly undated: boolean; readonly off: boolean };

/** How many events one statement is asked of. */
const NARROWED_BATCH = 5000;

/** Of the events named, those that may lie in the stretch for some call, by what is held of every attestation: some that
 *  don't for the call that asks, and none left out that does, so whoever asks judges each one answered. An event holds no
 *  date for a call only where one of its attestations states none, and one whose when is not held yet may lie anywhere. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function mayLieIn(state: TimeState, ids: readonly EventId[], stretch: Stretch): ReadonlySet<EventId> {
  const { days, undated, off } = stretch;
  const found = new Set<EventId>();
  for (let from = 0; from < ids.length; from += NARROWED_BATCH) {
    const asked = canonicalJson(ids.slice(from, from + NARROWED_BATCH));
    for (const row of state.rows(
      sql`SELECT o.value AS event FROM json_each(${asked}) o LEFT JOIN ${WHEN} w ON w.event = o.value WHERE w.event IS NULL OR (w.last_day >= ${days?.first ?? null} AND w.first_day <= ${days?.last ?? null}) OR (${undated ? 1 : 0} AND EXISTS (SELECT 1 FROM ${ATTESTATION} a WHERE a.event = o.value AND a.value IS NULL AND a.dated_fact IS NULL)) OR (${off ? 1 : 0} AND EXISTS (SELECT 1 FROM ${STATED} s WHERE s.event = o.value AND s.part = 'status' AND s.value IN ('"canceled"', '"postponed"', '"rescheduled"')))`,
    ))
      found.add(text(row.event) as EventId);
  }
  return found;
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
export type PutOff = {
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

export const putOffOf = (kept: string | null): PutOff => (kept === null ? NOTHING_KEPT : json<PutOff>(kept));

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
  // First put off with no new day, it was put off from the day it held then, whatever it was given since. A status that was
  // withdrawn is kept, for when it is brought back, and hides none before it meanwhile.
  for (const row of runIn(
    tx,
    sql`SELECT s.seq, s.value, s.put_off_from, s.attestation, a.form, CASE WHEN a.event = s.event THEN a.withdrawn_at END AS withdrawn_at FROM ${STATED} s JOIN ${ATTESTATION} a ON a.id = s.attestation WHERE s.event = ${event} AND s.part = 'status' ORDER BY s.seq DESC`,
  )) {
    const postponed = row.value === '"postponed"';
    const everyCall = isOpen(row.form) && row.withdrawn_at === null;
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

/** What a status keeps, as JSON, without what attestations of another act gave or stated, as once two are parted that
 *  were one when it was recorded: neither was ever put off from the other's day. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export function putOffWithout(kept: string, isOther: (by: string) => boolean): string {
  const { days, after, said } = json<PutOff>(kept);
  const own = (given: readonly DayGiven[]) => given.filter(({ by }) => !isOther(by));
  const before = Object.entries(said).filter(([, { by }]) => !isOther(by));
  const left = new Set(before.map(([seq]) => Number(seq)));
  const stays = (numbers: readonly number[]) => numbers.filter((seq) => left.has(seq));
  const held = before.map(([seq, one]) => [seq, { ...one, days: one.days && own(one.days), after: stays(one.after) }]);
  const now = { days: own(days), after: stays(after), said: Object.fromEntries(held) };
  return canonicalJson(now as unknown as JsonValue);
}

/** The day an event was put off from by a status that kept this, as the call may see it; `null` where, for it, the event
 *  held none. What `statedSeen` gives names nothing withdrawn from that event any more, and what was withdrawn from another,
 *  once one with it, still gave this one its day. A limited document's date is told neither by the answer nor by a change in it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function dayPutOffFrom(state: TimeState, ctx: Asker, kept: string | null): DateTime | null {
  const held = state.asBefore();
  const given = daysThen((by) => attestationIdSeen(held, ctx, by), kept).held[0];
  return given === undefined ? null : dayGiven(state, given);
}

const dayGiven = (state: TimeState, { by, row }: DayGiven): DateTime | null => row ?? datedBy(state, by);

/** What gave the event a day as a status that kept this put it off, by the attestations that whoever reads it sees, in the
 *  order in which they governed; and whether an earlier status had put it off already, so that these are what gave its
 *  day by then. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function daysThen(
  sees: (by: AttestationId) => boolean,
  kept: string | null,
): { readonly held: readonly DayGiven[]; readonly wasOff: boolean } {
  const { days, after, said } = putOffOf(kept);
  const lastSeen = (before: readonly number[]): StatusBefore | undefined =>
    before.flatMap((seq) => said[seq] ?? []).find(({ by }) => sees(by));
  let held = days;
  let wasOff = false;
  for (let last = lastSeen(after); last !== undefined && last.days !== null; last = lastSeen(last.after)) {
    held = last.days;
    wasOff = true;
  }
  return { held: held.filter(({ by }) => sees(by)), wasOff };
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
export function isPutOff(status: EventStatus, from: () => DateTime | null, when: DateTime | null): boolean {
  if (status !== "rescheduled") return status === "postponed";
  if (when === null) return true;
  const held = from();
  return held !== null && order(held, when) === "undetermined";
}

/** The date an attestation states, its dated fact's where it rests on one; `null` where it states none, or its document
 *  was purged. */
export function datedBy(state: TimeState, attestation: AttestationId, tx: Transaction | null = null): DateTime | null {
  const [row] = rowsIn(
    state,
    tx,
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

/** Whether an attestation of that form rests on no document, so that every member sees it: a testimony or a source's row,
 *  and no other. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const isOpen = (form: unknown): boolean => form === "testimony" || form === "source_row";

/** The documents that an attestation's row names, each once, by which alone it is told who may see it: `null` where its
 *  form is open to every member (`isOpen`). Of a passage alone it is that passage's; of any other form, one that no code
 *  here knows among them, its dated fact's and its passage's. One that is missing is `null`, which nobody sees, so a form
 *  forgotten here hides what it states and opens nothing. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function documentsNamed(row: Readonly<Record<string, unknown>>): readonly (string | null)[] | null {
  if (isOpen(row.form)) return null;
  const stating = textOrNull(row.passage ?? null);
  const passage = stating === null ? null : (json<CitedPassage>(stating).document as string);
  if (row.form === "passage") return [passage];
  const fact = textOrNull(row.fact_document ?? null);
  return passage === null ? [fact] : [...new Set([fact, passage])];
}

/** Whether an attestation was made of a file that has given way since, its dated fact's document's or its passage's. One
 *  instant tells it of both, since no act rests on a dated fact read in a file that was gone by then. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const isOutdated = (state: TimeState, row: Readonly<Record<string, unknown>>): boolean =>
  outdatedBy(state, row).length > 0;

/** The documents by which an attestation is so, each once. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function outdatedBy(state: TimeState, row: Readonly<Record<string, unknown>>): readonly string[] {
  const documents = (documentsNamed(row) ?? []).map((one) => one ?? row.fact_from);
  return [...new Set(documents)].filter(
    (one): one is string => typeof one === "string" && state.wentBefore(one, row.made_at),
  );
}

/** What the call may see of an attestation: nothing of one withdrawn as recorded by mistake, nor of one read without
 *  `withdrawn_at`, so that a statement that forgets it hides and opens nothing; a testimony and a source's row always; any
 *  other where it sees each document that it names (`documentsNamed`), and none was read in a file that gave way. A
 *  statement of one event that another's attestation states, as after a split, reads the mark as `null`: it was withdrawn
 *  from the event that holds it, and from no other. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function attestationSeen(state: TimeState, ctx: Asker, row: Readonly<Record<string, unknown>>): boolean {
  if (row.withdrawn_at !== null && (!state.countsWithdrawn || typeof row.withdrawn_at !== "string")) return false;
  if (state.leftOut.has(String(row.attestation ?? row.id))) return false;
  const named = documentsNamed(row);
  if (named === null) return true;
  return named.every((one) => one !== null && state.sees(ctx, one)) && !isOutdated(state, row);
}

/** The attestations of the event that an id names to the call that were withdrawn as recorded by mistake, by which the call
 *  would see it, in the order held. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const withdrawnSeen = (state: TimeState, ctx: CallContext, asked: string, tx: Transaction | null = null) =>
  attestationsTo(state.asBefore(), ctx, asked, tx).filter((att) => att.withdrawn_at !== null);

/** The ids of all that were withdrawn from an event, whoever may see them. */
export const withdrawnIn = (state: TimeState, event: EventId, tx: Transaction | null): ReadonlySet<string> =>
  new Set(
    rowsIn(state, tx, sql`SELECT id FROM ${ATTESTATION} WHERE event = ${event} AND withdrawn_at IS NOT NULL`).map(
      ({ id }) => text(id),
    ),
  );

/** What a status keeps of the event as it was put off, as JSON, without what was withdrawn from that event. */
export const keptWithout = (kept: string | null, withdrawn: ReadonlySet<string>): string | null =>
  kept === null || withdrawn.size === 0 ? kept : putOffWithout(kept, (by) => withdrawn.has(by));

/** What the call may see of an event's place in time: its attestations the call sees, their ids, the one that governs
 *  among them, as though the event held no other, and its when through it (`null` where none of them states a date); or
 *  why the event is answered as unknown, or its when as stale (a lenient read derives it afresh). */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function placeOf(
  state: TimeState,
  ctx: Asker,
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
  const seen = new Set(rows.map((att) => text(att.id)));
  const { governing, when } = deriveWhen(held === "when_stale" ? datedInOrder(state, null, id) : held, seen);
  return { rows, seen, governing, when: when === null ? null : plain(when) };
}

/** Whether the call may see the attestation of that id, whichever event it is held on now and whatever day it states. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function attestationIdSeen(state: TimeState, ctx: Asker, id: string, tx: Transaction | null = null): boolean {
  return rowsIn(
    state,
    tx,
    sql`SELECT a.form, a.passage, f.document AS fact_document, a.made_at, a.withdrawn_at FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.id = ${id}`,
  ).some((row) => attestationSeen(state, ctx, row));
}

/** The ids by which a statement (`what`, kept by `by`) of a standing event names the thing it is of: as its row has it,
 *  but for another event of which the call sees nothing that counts. That one keeps the id that it was stated by, since a
 *  joining would else tell, by the change of it, that there is something more; and where two that were stated apart are one
 *  now, each keeps its own. What a statement names is kept as events are joined (`PIECE`), and stays once they are parted,
 *  so it is asked whether both its ends stand for the two still. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function namedIn(
  state: TimeState,
  ctx: CallContext,
  event: EventId,
  to: string,
  { what, by }: { readonly what: "concern" | "within" | "relation"; readonly by: string },
): readonly string[] {
  const named = eventIdOf(to);
  if (named === null || attestationsSeen(state, ctx, named).some(({ withdrawn_at }) => withdrawn_at === null))
    return [to];
  if (what === "relation") {
    // Each joining on the way to the one that stands keeps the link by the event that it was of then: the first stated it.
    const ends = state.rows(
      sql`SELECT event FROM ${PIECE} WHERE what = 'relation' AND other = 'to' AND id = ${by} ORDER BY seq`,
    );
    const first = ends.find((row) => standing(state, row.event) === to);
    return [first === undefined ? to : text(first.event)];
  }
  const kept = state
    .rows(sql`SELECT event, other FROM ${PIECE} WHERE what = ${what} AND id = ${by} ORDER BY seq`)
    .filter((row) => standing(state, row.event) === event && standing(state, row.other) === to);
  return kept.length === 0 ? [to] : [...new Set(kept.map(({ other }) => text(other)))];
}

/** What an event concerns, as the call may see it: each target that an attestation it sees states, once, in the order of
 *  the ids answered (`namedIn`). */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function concernsSeen(state: TimeState, ctx: CallContext, id: EventId): readonly string[] {
  const targets = state
    .rows(
      sql`SELECT c.target, c.attestation, a.form, a.passage, f.document AS fact_document, a.made_at, CASE WHEN a.event = c.event THEN a.withdrawn_at END AS withdrawn_at FROM ${CONCERN} c JOIN ${ATTESTATION} a ON a.id = c.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE c.event = ${id} ORDER BY c.target`,
    )
    .filter((row) => attestationSeen(state, ctx, row))
    .flatMap((row) => namedIn(state, ctx, id, text(row.target), { what: "concern", by: text(row.attestation) }));
  return [...new Set(targets)].sort();
}

/** What an event concerns and the larger events it is said to be within, each with the attestations that state it, as the
 *  call may see them; the larger events in the order in which they are read, the first being the one `withinSeen` gives. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function detailsSeen(state: TimeState, ctx: CallContext, id: EventId): EventDetails {
  const concerns = state
    .rows(
      sql`SELECT c.target AS what, a.id AS attestation, a.form, a.passage, f.document AS fact_document, a.made_at, CASE WHEN a.event = c.event THEN a.withdrawn_at END AS withdrawn_at FROM ${CONCERN} c JOIN ${ATTESTATION} a ON a.id = c.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE c.event = ${id} ORDER BY c.target, a.seq`,
    )
    .filter((row) => attestationSeen(state, ctx, row));
  const saying = new Map(
    state
      .rows(
        sql`SELECT a.seq, a.id FROM ${ATTESTATION} a WHERE a.id IN (SELECT attestation FROM ${WITHIN} WHERE event = ${id} UNION SELECT attestation FROM ${RELATION} WHERE from_event = ${id} AND kind = 'within')`,
      )
      .map((row) => [Number(row.seq), text(row.id) as AttestationId] as const),
  );
  const within = (upwardFrom(state, ctx, id, null).get(id) ?? []).flatMap(({ larger, by }) => {
    const attestation = saying.get(by);
    return attestation === undefined ? [] : [{ what: larger, attestation }];
  });
  const stated = concerns
    .flatMap((row) => {
      const attestation = text(row.attestation) as AttestationId;
      const ids = namedIn(state, ctx, id, text(row.what), { what: "concern", by: attestation });
      return ids.map((one) => ({ what: one as Id<string>, attestation }));
    })
    .sort((a, b) => (a.what === b.what ? 0 : a.what < b.what ? -1 : 1));
  return { concerns: byWhat(stated), within: byWhat(within) };
}
/** Each thing once, in the order given, with every attestation that states it. */
function byWhat<T extends string>(all: readonly { readonly what: T; readonly attestation: AttestationId }[]) {
  const found = new Map<T, AttestationId[]>();
  for (const { what, attestation } of all) found.set(what, [...(found.get(what) ?? []), attestation]);
  return [...found].map(([what, by]) => ({ what, by }));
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
function statedSeen(
  state: TimeState,
  ctx: Asker,
  id: EventId,
  part: "kind" | "status" | "place",
  tx: Transaction | null = null,
): readonly Stated[] {
  const rows = rowsIn(
    state,
    tx,
    sql`SELECT s.value, s.put_off_from, a.id AS attestation, a.form, a.passage, f.document AS fact_document, a.made_at, CASE WHEN a.event = s.event THEN a.withdrawn_at END AS withdrawn_at FROM ${STATED} s JOIN ${ATTESTATION} a ON a.id = s.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE s.event = ${id} AND s.part = ${part} ORDER BY s.seq DESC`,
  );
  const isKept = !state.countsWithdrawn && rows.some((row) => row.put_off_from !== null);
  const withdrawn = isKept ? withdrawnIn(state, id, tx) : NONE;
  return rows
    .filter((row) => attestationSeen(state, ctx, row))
    .map((row) => ({
      value: text(row.value),
      by: text(row.attestation) as AttestationId,
      from: keptWithout(textOrNull(row.put_off_from), withdrawn),
    }));
}

const NONE: ReadonlySet<string> = new Set();

/** An event's kind, as the latest attestation the call may see states it: the one it was held with where that states it
 *  too. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
export const kindSeen = (state: TimeState, ctx: CallContext, id: EventId, tx: Transaction | null = null): EventKind =>
  kindStated(state, ctx, id, tx).kind;

/** An event's kind as `kindSeen` reads it, and the attestation that states it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function kindStated(
  state: TimeState,
  ctx: CallContext,
  id: EventId,
  tx: Transaction | null = null,
): Pick<Event, "kind" | "kindBy"> {
  const [stated] = statedSeen(state, ctx, id, "kind", tx);
  if (stated !== undefined) return { kind: json<EventKind>(stated.value), kindBy: stated.by };
  const [row] = rowsIn(state, tx, sql`SELECT kind FROM ${EVENT} WHERE id = ${id}`);
  return { kind: text(row?.kind) as EventKind, kindBy: null };
}

/** The standing events of the kinds asked (all where `null`) linked to a target through an attestation the call may
 *  see stating the link: a participant naming it, in one of the roles asked (any where `null`), and, where no roles
 *  are asked, a concern naming it; each once, in id order. A link stated only by a document the call may not see, or
 *  only by a purged one, links nothing for it, though the event is otherwise seen. Asked for a stretch of time, those
 *  that lie in it for no call are passed over before anything more is read of them (`mayLieIn`). */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:vehp3e — Each participant cites the attestation that states it
export function linkedEvents(
  state: TimeState,
  ctx: CallContext,
  target: string,
  kinds: readonly string[] | null,
  roles: readonly string[] | null,
  stretch: Stretch | null = null,
): readonly EventId[] {
  // A participant's attestation is one of its own event's, as the event's view requires; a concern's may be another
  // event's after a split, as `concernsSeen` reads it.
  const parts = state
    .rows(
      sql`SELECT p.event, p.role, a.form, a.passage, f.document AS fact_document, a.made_at, a.withdrawn_at FROM ${PARTICIPANT} p JOIN ${EVENT} e ON e.id = p.event JOIN ${ATTESTATION} a ON a.id = p.attestation AND a.event = p.event LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE p.entity = ${target} AND p.replaced_by IS NULL AND e.absorbed_into IS NULL`,
    )
    .filter((row) => roles === null || roles.includes(text(row.role)));
  const concerns =
    roles === null
      ? state.rows(
          sql`SELECT c.event, a.form, a.passage, f.document AS fact_document, a.made_at, CASE WHEN a.event = c.event THEN a.withdrawn_at END AS withdrawn_at FROM ${CONCERN} c JOIN ${EVENT} e ON e.id = c.event JOIN ${ATTESTATION} a ON a.id = c.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE c.target = ${target} AND e.absorbed_into IS NULL`,
        )
      : [];
  const links = [...parts, ...concerns];
  const inside =
    stretch === null ? null : mayLieIn(state, [...new Set(links.map((row) => text(row.event) as EventId))], stretch);
  const linked = links
    .filter((row) => inside === null || inside.has(text(row.event) as EventId))
    .filter((row) => attestationSeen(state, ctx, row))
    .map((row) => text(row.event) as EventId);
  return [...new Set(linked)].filter((id) => kinds === null || kinds.includes(kindSeen(state, ctx, id))).sort();
}

/** A larger event an event is said to lie within: by a `within` relation or held with it; the number of the attestation
 *  saying so; and what of it is kept as events are joined (`namedIn`). */
type Larger = {
  readonly larger: EventId;
  readonly related: boolean;
  readonly by: number;
  readonly stated: Parameters<typeof namedIn>[4];
};
/** Whether a `within` relation counts, by its `link`, the event it is of (`link_of`), its `link_made` and its `link_withdrawn`. */
export type LinkCounts = (row: Readonly<Record<string, unknown>>) => boolean;
const linkStands: LinkCounts = ({ link_withdrawn }) => link_withdrawn === null;

/** Every larger event an event is said to lie within by an attestation the call may see, and that the call
 *  sees too, in the order in which they are read: those held with it, the first stated first; then those of the standing
 *  `within` relations, the latest first. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function largerSeen(
  state: TimeState,
  ctx: CallContext,
  id: EventId,
  tx: Transaction | null,
  counts: LinkCounts,
): readonly Larger[] {
  return rowsIn(
    state,
    tx,
    sql`SELECT w.larger, w.attestation, 1 AS held, w.seq AS place, a.seq AS said, a.form, a.passage, f.document AS fact_document, a.made_at, CASE WHEN a.event = w.event THEN a.withdrawn_at END AS withdrawn_at, w.event AS link_of, NULL AS link, NULL AS link_made, NULL AS link_withdrawn FROM ${WITHIN} w JOIN ${ATTESTATION} a ON a.id = w.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE w.event = ${id} UNION ALL SELECT r.to_event, r.attestation, 0, -r.seq, a.seq, a.form, a.passage, f.document, a.made_at, a.withdrawn_at, r.from_event, r.id, r.made_at, r.withdrawn_at FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE r.from_event = ${id} AND r.kind = 'within' ORDER BY held DESC, place`,
  )
    .filter((row) => (Number(row.held) === 1 || counts(row)) && attestationSeen(state, ctx, row))
    .filter(({ larger }) => seenStanding(state, ctx, larger, tx) !== null)
    .map((row) => ({
      larger: text(row.larger) as EventId,
      related: Number(row.held) === 0,
      by: Number(row.said),
      stated:
        row.link === null ? { what: "within", by: text(row.attestation) } : { what: "relation", by: text(row.link) },
    }));
}

/** Whether one event is reached from another, or is it, going up from each to the larger ones. */
function reached(up: ReadonlyMap<EventId, readonly Larger[]>, from: EventId, to: EventId): boolean {
  const met = new Set([from]);
  for (const id of met) {
    if (id === to) return true;
    for (const { larger } of up.get(id) ?? []) met.add(larger);
  }
  return false;
}

/** What each event from the one given upward lies within, for the call: every statement it may see but one that, with those
 *  attested before it, would have an event lie within itself. A statement it may not see takes none away. */
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function upwardFrom(
  state: TimeState,
  ctx: CallContext,
  from: EventId,
  tx: Transaction | null,
  counts = linkStands,
): ReadonlyMap<EventId, readonly Larger[]> {
  const stated = new Map<EventId, readonly Larger[]>();
  const met = new Set([from]);
  for (const id of met) {
    const own = largerSeen(state, ctx, id, tx, counts);
    stated.set(id, own);
    for (const { larger } of own) met.add(larger);
  }
  const standing = new Map<EventId, readonly Larger[]>();
  const all = [...stated].flatMap(([event, own]) => own.map((one) => ({ event, one })));
  all.sort((x, y) => x.one.by - y.one.by || (x.event < y.event ? -1 : 1));
  const kept = new Set<Larger>();
  for (const { event, one } of all) {
    if (reached(standing, one.larger, event)) continue;
    kept.add(one);
    standing.set(event, [...(standing.get(event) ?? []), one]);
  }
  return new Map([...stated].map(([event, own]) => [event, own.filter((one) => kept.has(one))]));
}

/** Whether `from within to` would have an event lie within itself, by what the call may see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function withinLoops(
  state: TimeState,
  ctx: CallContext,
  tx: Transaction | null,
  from: EventId,
  to: EventId,
): boolean {
  return reached(upwardFrom(state, ctx, to, tx), to, from);
}

/** The larger event an event is within, as the call may see it: the first of what it reads (`largerSeen`) that stands;
 *  `null` where none does. Given which relations count, as it was by these; and then one of which everything that the call
 *  saw was withdrawn has the id that it was stated by. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function withinSeen(state: TimeState, ctx: CallContext, id: EventId, counts = linkStands): EventId | null {
  const first = upwardFrom(state, ctx, id, null, counts).get(id)?.[0];
  return first === undefined ? null : (namedIn(state, ctx, id, first.larger, first.stated)[0] as EventId);
}

/** The standing events said to be within an event through an attestation the call may see: those that read it as the one
 *  they are within, and those a standing `within` relation places in it; each once, in id order. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function eventsWithin(state: TimeState, ctx: CallContext, event: EventId): readonly EventId[] {
  const named = state.rows(
    sql`SELECT event FROM ${WITHIN} WHERE larger = ${event} UNION SELECT from_event FROM ${RELATION} WHERE to_event = ${event} AND kind = 'within' AND withdrawn_at IS NULL`,
  );
  return named
    .map((row) => text(row.event) as EventId)
    .filter((id) => {
      const [first, ...rest] = upwardFrom(state, ctx, id, null).get(id) ?? [];
      return first?.larger === event || rest.some((one) => one.larger === event && one.related);
    })
    .sort();
}

/** What an attestation of an event rests on. */
function attestedBy(row: Readonly<Record<string, unknown>>): AttestedBy {
  if (row.form === "dated_fact") {
    const passage = row.passage === null ? null : json<CitedPassage>(row.passage);
    return { datedFact: text(row.dated_fact) as DatedFactId, passage };
  }
  if (row.form === "source_row") return { sourceRow: { system: text(row.system), key: text(row.source_key) } };
  return { testimony: { author: text(row.testifier) as Actor, basis: text(row.basis) } };
}

/** An attestation row as the contract's `Attestation`, with how its dated fact was read (`gradeRead`). */
export const attestationOf = (
  row: Readonly<Record<string, unknown>>,
  governing: AttestationId | null,
): Attestation => ({ ...attestedOf(row, governing), by: attestedBy(row) });

/** The same of what a relation rests on, a passage alone among them, which gives no event its day. */
export const relationAttestationOf = (row: Readonly<Record<string, unknown>>): RelationRead["attestation"] => ({
  ...attestedOf(row, null),
  by: row.form === "passage" ? { passage: json<CitedPassage>(row.passage) } : attestedBy(row),
});

function attestedOf(row: Readonly<Record<string, unknown>>, governing: AttestationId | null): Omit<Attestation, "by"> {
  return {
    id: text(row.id) as AttestationId,
    directness: text(row.directness) as Attestation["directness"],
    grade: gradeRead(row.grade, row),
    governs: row.id === governing,
    ...(row.form === "dated_fact" && { inText: inTextOf(row) }),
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
  ctx: Asker,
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

/** Each day an event was put off from, as the call may see it, by every status it may see that puts the event off: a day
 *  once, the earliest first, without the day of `given`, the date the event gives now; which dates are one day is judged
 *  for a reader that counts days in the zones named besides. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function daysPutOffFrom(
  state: TimeState,
  ctx: CallContext,
  id: EventId,
  given: DateTime | null,
  zones: readonly string[],
): readonly DateTime[] {
  const zone = state.zone();
  const from = statedSeen(state, ctx, id, "status").flatMap((stated) => {
    const status = json<EventStatus>(stated.value);
    if (status !== "postponed" && status !== "rescheduled") return [];
    const day = dayPutOffFrom(state, ctx, stated.from);
    const before = status === "rescheduled" ? daysBefore(state, ctx, stated, zone, zones) : [];
    return [day, ...before].flatMap((one) => (one === null ? [] : [plain(one)]));
  });
  const days: DateTime[] = [];
  for (const day of inOrder(from))
    if (
      !(given !== null && isSameDayIn(day, given, zone, zones)) &&
      !days.some((one) => isSameDayIn(day, one, zone, zones) || isWrittenAlike(one, day))
    )
      days.push(day);
  return days;
}

/** Two bands written alike may be two days, so they are told once, and yet settle nothing of the day an event gives now. */
const isWrittenAlike = (a: DateTime, b: DateTime): boolean =>
  a.value === b.value && a.precision === b.precision && a.zone === b.zone;

/** The other days an event may have been moved from by a `rescheduled` that says neither the new day nor, by what it rests
 *  on, that the event held it already: the day given by what was attested before the attestation that gave its day then.
 *  A member who has a new day govern first leaves it so. One that is another day only in a zone the reader names is told
 *  besides, and the search goes on, so that naming a zone hides no day that is told without it. */
function daysBefore(
  state: TimeState,
  ctx: Asker,
  stated: Stated,
  zone: string | null,
  zones: readonly string[],
): readonly DateTime[] {
  const asHeld = state.asBefore();
  const { held, wasOff } = daysThen((by) => attestationIdSeen(asHeld, ctx, by), stated.from);
  const [first, ...rest] = held;
  if (wasOff || first === undefined || rest.length === 0 || datedBy(state, stated.by) !== null) return [];
  const day = dayGiven(state, first);
  if (day === null) return [];
  const seqOf = (by: AttestationId): number =>
    Number(state.rows(sql`SELECT seq FROM ${ATTESTATION} WHERE id = ${by}`)[0]?.seq);
  const seq = seqOf(first.by);
  const found: DateTime[] = [];
  for (const one of rest) {
    const other = seqOf(one.by) < seq ? dayGiven(state, one) : null;
    if (other === null || isSameDayIn(other, day, zone, zones)) continue;
    found.push(other);
    if (!isSameDay(other, day, zone)) break;
  }
  return found;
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
  const asHeld = state.asBefore();
  /** How many of the documents an attestation rests on are limited (one at least where read whole), or `null` where the
   *  call may not see it. */
  const limits = (by: AttestationId): number | null => {
    const held = known.get(by);
    if (held !== undefined) return held;
    const to = attestationIdSeen(asHeld, ctx, by) ? limitedToOf(state, by) : null;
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

/** The documents an attestation rests on, one `null` where its dated fact was purged; none for a testimony or a
 *  source's row; and the id itself where no attestation has it. */
export function documentsOf(state: TimeState, id: string, tx: Transaction | null = null): readonly (string | null)[] {
  const [row] = rowsIn(
    state,
    tx,
    sql`SELECT a.form, a.passage, f.document AS fact_document FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.id = ${id}`,
  );
  if (row === undefined) return [id];
  return documentsNamed(row) ?? [];
}

/** The documents an attestation rests on, as it was held: those a purge or an expunging has cleared since too; an
 *  attestation's own id for one cleared before its id was kept; and the id itself where no attestation has it. */
export function documentsOnce(state: TimeState, id: string, tx: Transaction | null = null): readonly string[] {
  const [row] = rowsIn(
    state,
    tx,
    sql`SELECT form, fact_from, json_extract(passage, '$.document') AS passage_of FROM ${ATTESTATION} WHERE id = ${id}`,
  );
  if (row === undefined) return [id];
  if (isOpen(row.form)) return [];
  return [...new Set([textOrNull(row.fact_from) ?? id, textOrNull(row.passage_of)])].filter((one) => one !== null);
}

/** Of those documents, the ones that the record holds no more, or whose file gave way since the attestation was made. */
export function documentsWent(state: TimeState, id: string, tx: Transaction): readonly string[] {
  const [row] = runIn(tx, sql`SELECT made_at FROM ${ATTESTATION} WHERE id = ${id}`);
  return documentsOnce(state, id, tx).filter(
    (one) => !state.sees(NO_SIGHT, one) || (row !== undefined && state.wentBefore(one, row.made_at)),
  );
}

export const limitedToOf = (state: TimeState, id: string, tx: Transaction | null = null): LimitedTo =>
  documentsOf(state, id, tx).flatMap((document) => {
    const to = document === null ? null : wholeRestriction(state.record, document as Id<string>);
    return to === null ? [] : [to];
  });

/** Whether a sight lets in who holds it where a document is limited to those projects: whoever has joined one of them. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function letsIn(sight: Sight, to: readonly Id<string>[]): boolean {
  const joined = joinedOf(sight);
  const { keptAway = [] } = sight;
  return joined === "all" || (to.some((one) => joined.includes(one)) && !to.some((one) => keptAway.includes(one)));
}

type Limits = { readonly [document: string]: readonly Id<string>[] | null };

/** Keeps of each paper of an event whom its documents are limited to now, since the record tells that no more once one is
 *  purged; of one that has gone, what was kept stays. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function keepLimits(state: TimeState, tx: Transaction, event: EventId): void {
  for (const { id, limits } of runIn(
    tx,
    sql`SELECT id, limits FROM ${ATTESTATION} WHERE event = ${event} AND form NOT IN ('testimony', 'source_row')`,
  )) {
    const held = documentsOnce(state, text(id), tx).filter((one) => state.sees(NO_SIGHT, one));
    const now = Object.fromEntries(held.map((one) => [one, wholeRestriction(state.record, one as Id<string>)]));
    const kept = canonicalJson({ ...json<Limits>(textOrNull(limits) ?? "{}"), ...now } as unknown as JsonValue);
    if (kept !== limits) runIn(tx, sql`UPDATE ${ATTESTATION} SET limits = ${kept} WHERE id = ${text(id)}`);
  }
}

/** Of documents that an attestation rested on and that are gone, whom those were limited to of which the record tells
 *  nothing, as of one purged, a copy put back among it: as it was kept; and nobody's where it wasn't. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function limitsKept(state: TimeState, id: string, gone: readonly string[]): LimitedTo {
  const untold = gone.filter((one) => {
    if (purgedBundle(state.record, one as Id<string>)) return true;
    const focus = focusOf(state.record, one as Id<string>);
    return !focus.ok && focus.code === "bundle_unknown";
  });
  if (untold.length === 0) return [];
  const [row] = state.rows(sql`SELECT limits FROM ${ATTESTATION} WHERE id = ${id}`);
  const kept = json<Limits>(textOrNull(row?.limits) ?? "{}");
  return untold.flatMap((one) => (kept[one] === null ? [] : [kept[one] ?? []]));
}

/** Whether the call sees what an attestation rests on, or a document; or, of what is gone, could: by whom it was limited to
 *  as it was read (`to`), or, with `null`, as the attestation keeps it (`keepLimits`). */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function seenOrGoneOf(state: TimeState, ctx: CallContext, id: string, to: LimitedTo | null): boolean {
  const gone: string[] = [];
  for (const document of documentsOnce(state, id)) {
    if (state.sees(ctx, document)) continue;
    // One still held is unseen only by whoever its projects don't let in; one unseen though they do is gone. One
    // expunged stays limited to whom it was limited to as it went, which the record still tells.
    const now = wholeRestriction(state.record, document as Id<string>);
    if (now !== null && !letsIn(ctx.sight, now)) return false;
    gone.push(document);
  }
  return gone.length === 0 || (to ?? limitsKept(state, id, gone)).every((projects) => letsIn(ctx.sight, projects));
}

/** The event as the call may see it: `event_unknown` where it may see none of its attestations, and `when_stale`
 *  where its held when is stale; a list, which refuses no one item, asks it `lenient`, and is given the when derived
 *  afresh, never the stale one held. Of what went, it tells by the id that it was asked for by. */
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function eventView(
  state: TimeState,
  ctx: CallContext,
  id: EventId,
  lenient = false,
  asked: string = id,
): Event | "event_unknown" | "when_stale" {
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
    ...kindStated(state, ctx, id),
    ...statusSeen(state, ctx, id, place.when),
    when: place.when,
    where: where === undefined ? null : json<Where>(where.value),
    participants,
    concerns,
    within,
    attestations: rows.map((att) => attestationOf(att, governing)),
    aliases,
    ...eventRemoved(state, ctx, id, asked),
  };
}

/** Of each attestation an event holds, the documents it rests on, as it was held (`documentsOnce`). */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function attestedOnce(state: TimeState, id: unknown): readonly (readonly string[])[] {
  const event = standing(state, id);
  if (event === null) return [];
  return state
    .rows(sql`SELECT id FROM ${ATTESTATION} WHERE event = ${event} ORDER BY seq`)
    .map((row) => documentsOnce(state, text(row.id)));
}

/** The when an event gives to what is dated by it: none while it is put off, nor once canceled. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const dateGiven = ({ putOff, status, when }: Pick<Event, "putOff" | "status" | "when">): Event["when"] =>
  putOff || status === "canceled" ? null : when;

/** Whether an event's day was found not to stand in the words cited for it, where no other dated fact among those seen,
 *  whose own words weren't found to lack it, gives that day: then it is a member's reading, and no document's. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export function isUnfoundAmong(
  seen: readonly Readonly<Record<string, unknown>>[],
  dated: readonly DatedAttestation[],
  { governing, when }: { readonly governing: AttestationId | null; readonly when: DateTime | null },
): boolean {
  const rows = new Map(seen.map((row) => [text(row.id), row]));
  const isGiven = (id: string): boolean => rows.has(id) && rows.get(id)?.in_text !== 0;
  const asText = (one: DateTime): string => canonicalJson(plain(one) as unknown as JsonValue);
  const isSame = (one: DateTime): boolean => when !== null && asText(one) === asText(when);
  return (
    governing !== null &&
    !isGiven(governing) &&
    !dated.some(
      (one) => one.form === "dated_fact" && isGiven(one.id) && rows.get(one.id)?.stale === null && isSame(one.when),
    )
  );
}

/** The day by which an event is put before or after another, as the call may see it: that which it gives to what is dated by
 *  it (`dateGiven`), and none where that was found not to stand in the words cited. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export function dayToOrder(state: TimeState, ctx: CallContext, id: EventId): DateTime | null {
  const place = placeOf(state, ctx, id, true);
  if (typeof place === "string" || place.when === null) return null;
  if (isUnfoundAmong(place.rows, datedInOrder(state, null, id), place)) return null;
  return givesNoDate(state, ctx, id, place.when) ? null : place.when;
}

// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export function eventDateHeldRun(state: TimeState, id: unknown): Event["when"] {
  const event = standing(state, id);
  const place = event === null ? null : placeOf(state, NO_SIGHT, event, true);
  if (event === null || place === null || typeof place === "string") return null;
  return dateGiven({ ...statusSeen(state, NO_SIGHT, event, place.when), when: place.when });
}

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
