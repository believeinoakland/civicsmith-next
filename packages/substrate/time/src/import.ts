// The one way the machine writes events by itself: a followed body's own rows, each with the source's own identifier,
// for a period a member follows. A row imported before is matched by its identifier, and where its date moved, the
// cascade is set off over the event's direct dependents.
import type { DateTime } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type {
  AttestationId,
  CascadeReach,
  EventId,
  EventKind,
  EventStatus,
  ParticipantId,
  Role,
  Where,
} from "../contract.ts";
import { idsOfEvent, type Moved, NOTHING_MOVED, setOff } from "./cascade.ts";
import { days, plain, readDate, within } from "./dates.ts";
import { parseImport } from "./declare.ts";
import { giveWay, holdParticipant, inTransaction, logChange, newEventId, replaceParticipant } from "./event-acts.ts";
import {
  addConcerns,
  attestationSeen,
  type DatedAttestation,
  datedInOrder,
  entityHeld,
  holdAttestation,
  holdEventRow,
  holdStated,
  holdWithin,
  isEventKind,
  isEventStatus,
  isRole,
  putOffInZone,
  rebuildWhen,
  standing,
  withinLoops,
} from "./events.ts";
import { keepNamed } from "./links.ts";
import { type Brought, type Done, doneUnder, keepUnder, saidBy } from "./marks.ts";
import { type DateHeld, dateHeld, inZone, movedEvent, movedSince, settleFirst } from "./moved.ts";
import { OpenToTeam } from "./open-to-team.ts";
import { accept, refuse } from "./outcome.ts";
import { notOwnOf } from "./pieces.ts";
import { boundedList, idText, isObject, json, keysAre, markFits, memberText, NAME_MAX, text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import { ATTESTATION, DATED_FACT, PARTICIPANT, STATED, WITHIN } from "./tables.ts";

/** A source's row as judged: its identifier, the event it states, and who took part as the source states it. */
type SourceRow = {
  readonly system: string;
  readonly key: string;
  readonly kind: EventKind;
  readonly status: EventStatus;
  readonly date: DateTime | null;
  /** Whether the row wrote its date plainly, so that its zone is the team's and not the source's word. */
  readonly inTeamZone: boolean;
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
    inTeamZone: typeof value.date === "string" && !value.date.endsWith("Z"),
    where: stated === null ? null : { stated },
    within: inside,
    participants,
  };
}

/** What a source's row states of an event's status or place: as it is read, and as the row's own event has it, in whose
 *  place the next comes. They are two where the event was split and the two were joined again, each with its own. */
function statedByRow(
  state: TimeState,
  tx: Transaction,
  event: EventId,
  part: "status" | "place",
  row: AttestationId,
): { readonly last: Row | undefined; readonly own: Row | undefined } {
  const all = runIn(
    tx,
    sql`SELECT seq, value FROM ${STATED} WHERE event = ${event} AND part = ${part} AND attestation = ${row} AND by_row = 1 ORDER BY seq DESC`,
  );
  const [last, next] = all;
  if (next === undefined) return { last, own: last };
  const others = notOwnOf(state, tx, event, row);
  return { last, own: all.find(({ seq }) => !others.includes(Number(seq))) };
}

/** Brings an event to the status a source's row now states, as the latest stated, in place of the one the row stated
 *  before. A status stated again is the same statement, so one a member stated since stands, and what the event was put
 *  off from is kept: its new day is no less known for the row being read twice. */
// canon:32j4h4 — A canceled meeting is one event with a status, never a missing event
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function bringStatus(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  event: EventId,
  row: AttestationId,
  status: EventStatus,
  before: readonly DatedAttestation[],
): void {
  const { last, own } = statedByRow(state, tx, event, "status", row);
  if (last !== undefined && [last, own ?? last].every(({ value }) => json(value) === status)) return;
  holdStated(state, tx, ctx, event, row, { status }, before, true);
  if (own !== undefined) runIn(tx, sql`DELETE FROM ${STATED} WHERE seq = ${Number(own.seq)}`);
}

/** Keeps whether the row writes its date plainly, so that the zone held with it is known for the team's. */
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
const readPlainly = (tx: Transaction, attestation: string, row: SourceRow) =>
  runIn(tx, sql`UPDATE ${ATTESTATION} SET in_team_zone = ${row.inTeamZone ? 1 : 0} WHERE id = ${attestation}`);

/** Brings the day a source's row gave, from which an event was put off, to the zone the row is now read in, so that the
 *  same day in another zone is never taken for a new one. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function bringZone(tx: Transaction, event: EventId, row: string, was: string, zone: string): void {
  for (const { seq, put_off_from } of runIn(
    tx,
    sql`SELECT seq, put_off_from FROM ${STATED} WHERE event = ${event} AND put_off_from IS NOT NULL`,
  ))
    runIn(
      tx,
      sql`UPDATE ${STATED} SET put_off_from = ${putOffInZone(text(put_off_from), row, was, zone)} WHERE seq = ${Number(seq)}`,
    );
}

/** Brings an event to the place a source's row now states, as the latest stated, in place of the one the row stated
 *  before, the change kept in the event's history. A place stated again is the same statement, so one a member
 *  stated since stands, and no member's, not even one citing this row, is ever taken away; a row that states no
 *  place says nothing against the one held. */
// canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
function bringPlace(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  event: EventId,
  row: AttestationId,
  place: Where,
): void {
  if (place === null) return;
  const { last, own } = statedByRow(state, tx, event, "place", row);
  const now = canonicalJson(place as unknown as JsonValue);
  if (last !== undefined && [last, own ?? last].every(({ value }) => text(value) === now)) return;
  holdStated(state, tx, ctx, event, row, { place }, undefined, true);
  if (own === undefined) return;
  runIn(tx, sql`DELETE FROM ${STATED} WHERE seq = ${Number(own.seq)}`);
  const was = text(own.value) === "null" ? null : text(own.value);
  logChange(state, tx, ctx, event, "source_changed", was, "the source's row states another place");
}

/** The roles a source's row states of one participant alone, so that another stated in it takes the first one's place. */
const HELD_BY_ONE: readonly Role[] = ["mover", "seconder"];

type Stated = SourceRow["participants"][number];

/** The standing participants held for somebody the row names in a role: those the row named so before, whomever a
 *  member has since resolved them to; or, where it named nobody so, those a member resolved to that entity from
 *  somebody the row no longer names. */
function heldFor(tx: Transaction, attestation: string, { entity, role }: Stated, alike: readonly Stated[]) {
  const held = runIn(
    tx,
    sql`SELECT * FROM ${PARTICIPANT} WHERE attestation = ${attestation} AND role = ${role} AND replaced_by IS NULL ORDER BY seq`,
  );
  const named = held.filter((one) => one.stated === entity);
  if (named.length > 0) return named;
  return held.filter((one) => one.entity === entity && !alike.some((other) => other.entity === one.stated));
}

/** Whether a member withdrew somebody whom the row names in a role, and nobody stands for them there: with the vote it
 *  states, where it names them with several. */
const isWithdrawn = (tx: Transaction, attestation: string, { entity, role, vote }: Stated, isOnce: boolean): boolean =>
  runIn(
    tx,
    sql`SELECT vote FROM ${PARTICIPANT} WHERE attestation = ${attestation} AND role = ${role} AND stated = ${entity} AND replaced_by = ''`,
  ).some((one) => isOnce || one.vote === vote);

/** Brings the participants held for somebody the row names once to the vote it states: one is corrected, unless one has
 *  that vote already, and any other of the same entity gives way to it, so that nobody is left voting twice. Where a
 *  member resolved some of them to somebody else, those are left as they are beside one that was not. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
function bringVote(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  held: readonly Row[],
  { entity, vote }: Stated,
): readonly Moved[] {
  // A row that states no vote says nothing against the one it stated.
  if (vote === null) return [];
  const own = held.filter((one) => one.entity === entity);
  const among = own.length > 0 ? own : held;
  const right = among.find((one) => one.vote === vote);
  const kept = right ?? among.at(-1);
  if (kept === undefined) return [];
  const corrected = right === undefined ? replaceParticipant(state, tx, ctx, kept, { vote }, null) : null;
  const id = corrected?.participant.id ?? (text(kept.id) as ParticipantId);
  const others = among.filter((one) => one !== kept && one.entity === kept.entity);
  return [
    ...(corrected === null ? [] : [corrected.moved]),
    ...others.map((one) => giveWay(state, tx, ctx, one, id, null)),
  ];
}

/** Brings a participant the row states into the event: its vote corrected where the row stated another before; put
 *  in the place of the one the row stated before in a role only one holds; or, where the event holds nobody so,
 *  added, unless a member withdrew them as having taken no part. Answers what a cascade is set off over where one was corrected. A row that states one entity in a role
 *  with two votes says nothing of which is the later, so each is held. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
function bringParticipant(
  state: TimeState,
  tx: Transaction,
  ctx: CallContext,
  open: OpenToTeam,
  own: { readonly event: EventId; readonly attestation: string },
  part: Stated,
  stated: readonly Stated[],
): readonly Moved[] {
  const { entity, role, vote } = part;
  const alike = stated.filter((one) => one.role === role);
  const isOnce = alike.every((one) => one.entity !== entity || one.vote === vote);
  const isOut = isWithdrawn(tx, own.attestation, part, isOnce);
  if (isOnce) {
    const held = heldFor(tx, own.attestation, part, alike);
    if (held.length > 0) return bringVote(state, tx, ctx, held, part);
    if (isOut) return [];
    if (HELD_BY_ONE.includes(role) && alike.length === 1) {
      const before = runIn(
        tx,
        sql`SELECT * FROM ${PARTICIPANT} WHERE attestation = ${own.attestation} AND role = ${role} AND replaced_by IS NULL`,
      );
      const [one] = before;
      if (one !== undefined && before.length === 1)
        return [replaceParticipant(state, tx, ctx, one, { entity, stated: entity }, null).moved];
    }
  }
  // One stated only by what some member may not see, or by what went, is held here too, since the row states it to all.
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  const isPresent = runIn(
    tx,
    sql`SELECT a.form, a.passage, f.document AS fact_document, a.made_at, a.withdrawn_at FROM ${PARTICIPANT} p JOIN ${ATTESTATION} a ON a.id = p.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE p.event = ${own.event} AND (p.entity = ${entity} OR (p.stated = ${entity} AND p.attestation = ${own.attestation})) AND p.role = ${role} AND p.vote IS ${vote} AND p.replaced_by IS NULL`,
  ).some((row) => attestationSeen(open, ctx, row));
  if (!isPresent && !isOut)
    holdParticipant(state, tx, ctx, { event: own.event, entity, role, attestation: own.attestation, vote });
  return [];
}

/** What a source's row states, as a digest: a date it writes plainly without the team's zone, which isn't its word, and
 *  who took part in whatever order it names them. */
const saidOf = ({ date, inTeamZone, participants, ...row }: SourceRow): string =>
  saidBy({
    ...row,
    where: canonicalJson(row.where as unknown as JsonValue),
    date: date === null ? null : [date.value, date.precision, inTeamZone ? null : date.zone],
    participants: participants.map(({ entity, role, vote }) => canonicalJson([entity, role, vote])).sort(),
  });

const NOTHING_DONE: Done = { written: false, moved: false, corrected: false, keptOut: false };

/** Writes the events a followed body's rows state, attested by those rows, and answers the events written, those
 *  whose date moved, those of whom somebody was corrected, and what the cascade reached. A row imported before has
 *  its attestation brought to the date the row now states, written over the earlier one, which the event's history
 *  keeps, and whom it now states otherwise corrected; a row whose larger event lies within it is not set within it,
 *  and the event's history says so. Under a mark it answers also what was done for the rows given under it before; and a
 *  row given under it that states the same is not brought in again, whatever another import did since, but set within
 *  its larger event where it is within none yet and was not kept out of it. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
export async function importSourceRowsRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    {
      readonly written: readonly EventId[];
      readonly moved: readonly EventId[];
      readonly corrected: readonly EventId[];
      readonly cascade: CascadeReach;
    },
    "arguments_malformed" | "entity_unknown" | "date_malformed" | "body_not_followed" | "follows_unreadable",
    OffendingItems
  >
> {
  const args = parseImport(given);
  if (!args.ok) return args;
  const mark = args.value.mark ?? null;
  if (!markFits(mark)) return refuse("arguments_malformed");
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
    const changed: Moved[] = [];
    const open = new OpenToTeam(state);
    const eventOf = new Map<string, Brought>();
    // What each event's date rested on before the first of the rows that attest it was brought in: several may.
    const gave = new Map<EventId, DateHeld>();
    for (const row of rows) {
      const [held] = runIn(
        tx,
        sql`SELECT id, event, value, precision, zone, in_team_zone FROM ${ATTESTATION} WHERE form = 'source_row' AND system = ${row.system} AND source_key = ${row.key}`,
      );
      const event = held === undefined ? null : standing(state, held.event, tx);
      if (held !== undefined && event !== null) {
        const said = saidOf(row);
        const before = doneUnder(tx, mark, text(held.id));
        const brought = { event, attestation: text(held.id), said, before, now: NOTHING_DONE };
        eventOf.set(`${row.system}\u0000${row.key}`, brought);
        if (before?.said === said) continue;
        const was = held.value === null ? null : `${text(held.value)}|${text(held.precision)}|${text(held.zone)}`;
        const now = row.date === null ? null : `${row.date.value}|${row.date.precision}|${row.date.zone}`;
        // A date the row writes plainly is read in the team's zone: where that zone alone differs, the source says the
        // same, and the event is only read anew.
        const sameSaid =
          row.inTeamZone &&
          Number(held.in_team_zone) === 1 &&
          held.value === row.date?.value &&
          held.precision === row.date?.precision &&
          was !== now;
        settleFirst(state, tx, ctx, event);
        const given = datedInOrder(state, tx, event);
        let rested = dateHeld(state, tx, event);
        if (!gave.has(event)) gave.set(event, rested);
        readPlainly(tx, text(held.id), row);
        if (was !== now) {
          runIn(
            tx,
            sql`UPDATE ${ATTESTATION} SET value = ${row.date?.value ?? null}, precision = ${row.date?.precision ?? null}, zone = ${row.date?.zone ?? null} WHERE id = ${text(held.id)}`,
          );
          if (sameSaid && row.date !== null) {
            bringZone(tx, event, text(held.id), text(held.zone), row.date.zone);
            // What the row says is the same day in the zone it is now read in, and so is what an event is put off from
            // and what it gave.
            const { zone: into } = row.date;
            const inNew = (one: DateHeld): DateHeld => inZone(one, text(held.id), text(held.zone), into);
            rested = inNew(rested);
            gave.set(event, inNew(gave.get(event) ?? rested));
          } else logChange(state, tx, ctx, event, "source_changed", was, "the source's row states another date");
        }
        const dated = sameSaid ? datedInOrder(state, tx, event) : given;
        bringStatus(state, tx, ctx, event, text(held.id) as AttestationId, row.status, dated);
        bringPlace(state, tx, ctx, event, text(held.id) as AttestationId, row.where);
        rebuildWhen(state, tx, event);
        if (movedSince(state, tx, ctx, rested, dateHeld(state, tx, event)).told.when)
          eventOf.set(`${row.system}\u0000${row.key}`, { ...brought, now: { ...NOTHING_DONE, moved: true } });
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
      holdStated(state, tx, ctx, id, attestation, { status: row.status, place: row.where }, undefined, true);
      readPlainly(tx, attestation, row);
      addConcerns(tx, id, attestation, [body as Id<string>]);
      rebuildWhen(state, tx, id);
      written.push(id);
      eventOf.set(`${row.system}\u0000${row.key}`, {
        event: id,
        attestation,
        said: saidOf(row),
        before: null,
        now: { ...NOTHING_DONE, written: true },
      });
    }
    for (const [event, was] of gave) {
      const movement = movedSince(state, tx, ctx, was, dateHeld(state, tx, event));
      changed.push(...movedEvent(idsOfEvent(tx, event), movement));
      if (movement.told.when) moved.push(event);
      // A row that moved it and another that moved it back moved nothing together.
      else
        for (const [key, one] of eventOf)
          if (one.event === event) eventOf.set(key, { ...one, now: { ...one.now, moved: false } });
    }
    for (const row of rows) {
      const own = eventOf.get(`${row.system}\u0000${row.key}`);
      if (own === undefined) continue;
      const isDone = own.before?.said === own.said;
      let now = own.now;
      const keep = (done: Partial<Done>): void => {
        now = { ...now, ...done };
        eventOf.set(`${row.system}\u0000${row.key}`, { ...own, now });
      };
      if (!isDone) {
        const corrected = row.participants.flatMap((part) =>
          bringParticipant(state, tx, ctx, open, own, part, row.participants),
        );
        changed.push(...corrected);
        if (corrected.length > 0) keep({ corrected: true });
      }
      if (row.within === null) continue;
      if (
        isDone &&
        (own.before?.keptOut === true ||
          runIn(
            tx,
            sql`SELECT 1 AS held FROM ${WITHIN} WHERE event = ${own.event} AND attestation = ${own.attestation}`,
          ).length > 0)
      )
        continue;
      const [larger] = runIn(
        tx,
        sql`SELECT id, event FROM ${ATTESTATION} WHERE form = 'source_row' AND system = ${row.system} AND source_key = ${row.within}`,
      );
      const up = larger === undefined ? null : standing(state, larger.event, tx);
      if (up === null || up === own.event) continue;
      // An event never lies within itself: a row whose larger event every member sees lie within it is kept out, and the
      // change logged; where only some see that, the row is held and each call judges it (`upwardFrom`).
      // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
      // canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
      if (withinLoops(open, ctx, tx, own.event, up)) {
        logChange(
          state,
          tx,
          ctx,
          own.event,
          "within_refused",
          up,
          "the source's row states it within an event within it",
        );
        keep({ keptOut: true });
      } else {
        holdWithin(tx, own.event, up, own.attestation);
        keepNamed(state, tx, { event: own.event, by: own.attestation }, { larger: up, of: text(larger?.id) });
      }
    }
    const cascade = changed.length === 0 ? NOTHING_MOVED : setOff(state, tx, ctx, changed);
    const corrected = changed.filter(({ cause }) => cause === "participant_corrected").map(({ event }) => event);
    const done = { written, moved, corrected: [...new Set(corrected)] };
    return accept({ ...(mark === null ? done : keepUnder(tx, mark, [...eventOf.values()])), cascade });
  });
}
