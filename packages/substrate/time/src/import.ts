// The one way the machine writes events by itself: a followed body's own rows, each with the source's own identifier,
// for a period a member follows. A row imported before is matched by its identifier, and where its date moved, the
// cascade is set off over the event's direct dependents.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { AttestationId, CascadeReach, EventId, EventKind, EventStatus, Role, Where } from "../contract.ts";
import { type Moved, NOTHING_MOVED, setOff } from "./cascade.ts";
import { days, plain, readDate, within } from "./dates.ts";
import { parseImport } from "./declare.ts";
import { holdParticipant, inTransaction, logChange, newEventId, withinLoops } from "./event-acts.ts";
import {
  addConcerns,
  dayGivenBy,
  entityHeld,
  holdAttestation,
  holdEventRow,
  holdStated,
  holdWithin,
  isEventKind,
  isEventStatus,
  isRole,
  nextSeq,
  type PutOffFrom,
  rebuildWhen,
  standing,
} from "./events.ts";
import { accept, refuse } from "./outcome.ts";
import { boundedList, idText, isObject, json, keysAre, memberText, NAME_MAX, text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import { ATTESTATION, PARTICIPANT, STATED } from "./tables.ts";

/** A source's row as judged: its identifier, the event it states, and who took part as the source states it. */
type SourceRow = {
  readonly system: string;
  readonly key: string;
  readonly kind: EventKind;
  readonly status: EventStatus;
  readonly date: DateTime | null;
  readonly where: Where;
  readonly within: string | null;
  readonly participants: readonly { readonly entity: EntityId; readonly role: Role; readonly vote: string | null }[];
};

type RowRefused = "arguments_malformed" | "date_malformed" | "entity_unknown";

/** A row from outside: `system` and `key`, the source's own identifier; `kind` and `status` (by default scheduled)
 *  from the closed lists; `date`, the date the row states, or `null`; `where`, the words the row states, or `null`;
 *  `within`, the key of the source's row of the larger event, or `null`; and `participants`, each an entity with its
 *  role and a vote's value, which the source identifies by its own scheme identifier. */
function sourceRow(state: TimeState, ctx: CallContext, value: unknown): SourceRow | RowRefused {
  if (
    !isObject(value) ||
    !keysAre(value, ["system", "key", "kind", "date"], ["status", "where", "within", "participants"])
  )
    return "arguments_malformed";
  const system = idText(value.system);
  const key = idText(value.key);
  const status = value.status ?? "scheduled";
  if (system === null || key === null || typeof value.kind !== "string" || typeof status !== "string")
    return "arguments_malformed";
  if (!isEventKind(value.kind) || !isEventStatus(status)) return "arguments_malformed";
  const date = value.date === null ? null : readDate(value.date, state.zone());
  if (value.date !== null && date === null) return "date_malformed";
  const stated = value.where === undefined || value.where === null ? null : memberText(value.where, NAME_MAX);
  if (value.where !== undefined && value.where !== null && stated === null) return "arguments_malformed";
  const inside = value.within === undefined || value.within === null ? null : idText(value.within);
  if (value.within !== undefined && value.within !== null && inside === null) return "arguments_malformed";
  const given = value.participants === undefined ? [] : boundedList(value.participants);
  if (given === null) return "arguments_malformed";
  const participants: { entity: EntityId; role: Role; vote: string | null }[] = [];
  for (const part of given) {
    if (!isObject(part) || !keysAre(part, ["entity", "role"], ["vote"]) || typeof part.role !== "string")
      return "arguments_malformed";
    if (!isRole(part.role)) return "arguments_malformed";
    const vote = part.vote === undefined || part.vote === null ? null : memberText(part.vote, 100);
    if (part.vote !== undefined && part.vote !== null && vote === null) return "arguments_malformed";
    const entity = entityHeld(state, ctx, part.entity);
    if (entity === null) return "entity_unknown";
    participants.push({ entity, role: part.role, vote });
  }
  return {
    system,
    key,
    kind: value.kind,
    status,
    date,
    where: stated === null ? null : { stated },
    within: inside,
    participants,
  };
}

/** Brings an event to the status a source's row now states, as the latest stated, in place of the one the row stated
 *  before. A status stated again is the same statement, which keeps what the event was put off from: its new day is no
 *  less known for the row being read twice. */
// canon:32j4h4 — A canceled meeting is one event with a status, never a missing event
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function bringStatus(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  event: EventId,
  row: AttestationId,
  status: EventStatus,
  before: PutOffFrom | null,
): void {
  const [stated] = runIn(
    tx,
    sql`SELECT seq, value FROM ${STATED} WHERE event = ${event} AND part = 'status' AND attestation = ${row} ORDER BY seq DESC LIMIT 1`,
  );
  if (stated !== undefined && json(stated.value) === status) {
    runIn(tx, sql`UPDATE ${STATED} SET seq = ${nextSeq(tx, STATED)} WHERE seq = ${Number(stated.seq)}`);
    return;
  }
  holdStated(state, tx, ctx, event, row, { status }, before);
  if (stated !== undefined) runIn(tx, sql`DELETE FROM ${STATED} WHERE seq = ${Number(stated.seq)}`);
}

/** Writes the events a followed body's rows state, attested by those rows, and answers the events written, those
 *  whose date moved, and what the cascade reached. A row imported before has its attestation brought to the date the
 *  row now states, written over the earlier one, which the event's history keeps; a row whose larger event lies within
 *  it is not set within it, and the event's history says so. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
export async function importSourceRowsRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    { readonly written: readonly EventId[]; readonly moved: readonly EventId[]; readonly cascade: CascadeReach },
    "arguments_malformed" | "entity_unknown" | "date_malformed" | "body_not_followed" | "follows_unreadable",
    OffendingItems
  >
> {
  const args = parseImport(given);
  if (!args.ok) return args;
  const body = entityHeld(state, ctx, args.value.body);
  if (body === null) return refuse("entity_unknown");
  const period = days(args.value.from, args.value.to);
  if (period === undefined) return refuse("date_malformed");
  const list = boundedList(args.value.rows);
  if (list === null) return refuse("arguments_malformed");
  const rows: SourceRow[] = [];
  for (const value of list) {
    const row = sourceRow(state, ctx, value);
    if (typeof row === "string") return refuse(row);
    rows.push(row);
  }
  const keys = rows.map((row) => `${row.system}\u0000${row.key}`);
  if (new Set(keys).size !== keys.length) return refuse("arguments_malformed");
  const reader = state.slots.follows;
  if (reader === null) return refuse("follows_unreadable");
  const follows = reader(ctx, body, args.value.from, args.value.to);
  if (!follows.ok) return refuse("follows_unreadable");
  if (!follows.value) return refuse("body_not_followed");
  const zone = state.zone();
  if (rows.some((row) => row.date !== null && !within(row.date, period, zone ?? row.date.zone)))
    return refuse("body_not_followed");
  return inTransaction(state, ctx, (tx) => {
    const written: EventId[] = [];
    const moved: EventId[] = [];
    const eventOf = new Map<string, { event: EventId; attestation: string }>();
    for (const row of rows) {
      const [held] = runIn(
        tx,
        sql`SELECT id, event, value, precision, zone FROM ${ATTESTATION} WHERE form = 'source_row' AND system = ${row.system} AND source_key = ${row.key}`,
      );
      const event = held === undefined ? null : standing(state, held.event, tx);
      if (held !== undefined && event !== null) {
        eventOf.set(`${row.system}\u0000${row.key}`, { event, attestation: text(held.id) });
        const before = dayGivenBy(state, tx, event);
        const was = held.value === null ? null : `${text(held.value)}|${text(held.precision)}|${text(held.zone)}`;
        const now = row.date === null ? null : `${row.date.value}|${row.date.precision}|${row.date.zone}`;
        if (was !== now) {
          runIn(
            tx,
            sql`UPDATE ${ATTESTATION} SET value = ${row.date?.value ?? null}, precision = ${row.date?.precision ?? null}, zone = ${row.date?.zone ?? null} WHERE id = ${text(held.id)}`,
          );
          logChange(state, tx, ctx, event, "source_changed", was, "the source's row states another date");
        }
        bringStatus(state, tx, ctx, event, text(held.id) as AttestationId, row.status, before);
        if (rebuildWhen(state, tx, event).moved) moved.push(event);
        continue;
      }
      const id = newEventId(state, tx);
      holdEventRow(state, tx, ctx, row.kind, id);
      const attestation = holdAttestation(
        state,
        tx,
        ctx,
        id,
        {
          form: "source_row",
          datedFact: null,
          passage: null,
          system: row.system,
          key: row.key,
          testifier: null,
          basis: null,
          date: row.date === null ? null : plain(row.date),
          directness: "direct",
          grade: { scale: "capture", letter: null },
        },
        null,
      );
      holdStated(state, tx, ctx, id, attestation, { status: row.status, place: row.where });
      addConcerns(tx, id, attestation, [body as Id<string>]);
      rebuildWhen(state, tx, id);
      written.push(id);
      eventOf.set(`${row.system}\u0000${row.key}`, { event: id, attestation });
    }
    for (const row of rows) {
      const own = eventOf.get(`${row.system}\u0000${row.key}`);
      if (own === undefined) continue;
      for (const part of row.participants) {
        const [present] = runIn(
          tx,
          sql`SELECT 1 AS held FROM ${PARTICIPANT} WHERE event = ${own.event} AND entity = ${part.entity} AND role = ${part.role} AND vote IS ${part.vote} AND replaced_by IS NULL`,
        );
        if (present !== undefined) continue;
        holdParticipant(state, tx, ctx, {
          event: own.event,
          entity: part.entity,
          role: part.role,
          attestation: own.attestation,
          vote: part.vote,
        });
      }
      if (row.within === null) continue;
      const [larger] = runIn(
        tx,
        sql`SELECT event FROM ${ATTESTATION} WHERE form = 'source_row' AND system = ${row.system} AND source_key = ${row.within}`,
      );
      const up = larger === undefined ? null : standing(state, larger.event, tx);
      if (up === null || up === own.event) continue;
      // An event never lies within itself: a row whose larger event lies within it is kept out, and the change logged.
      // canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
      if (withinLoops(state, tx, own.event, up))
        logChange(
          state,
          tx,
          ctx,
          own.event,
          "within_refused",
          up,
          "the source's row states it within an event within it",
        );
      else holdWithin(tx, own.event, up, own.attestation);
    }
    const facts: Moved[] = moved.map((event) => ({ fact: event, event, cause: "date_moved" }));
    const cascade = facts.length === 0 ? NOTHING_MOVED : setOff(state, tx, ctx, facts);
    return accept({ written, moved, cascade });
  });
}
