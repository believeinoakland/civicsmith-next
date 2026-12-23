// Handing on what a source's own rows state: a body's meetings, items and votes, and a proceeding's register entries, to
// the package that holds events; its seats, to the one that holds who holds what. Only a row with the source's own
// identifier is written, and nobody is by name alone; what is left out is kept with why, and handed on again at the next
// whole reading.
import { joinLocal } from "@civicsmith/found-civil-time";
import type { LegistarRow } from "@civicsmith/found-readers-civic";
import { matchersOf } from "@civicsmith/found-recognisers";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { entityByIdentifier, entityOf } from "@civicsmith/substrate-entities";
import { importSourceLines } from "@civicsmith/substrate-organisations";
import { importSourceRows } from "@civicsmith/substrate-time";
import type { FollowPeriod, LeftOut } from "../contract.ts";
import { pageIn, type Ref } from "./body.ts";
import { readable } from "./bytes.ts";
import { registerIn } from "./court.ts";
import { type BodyAt, bodyAt } from "./legislative.ts";
import { subjectOf, today } from "./schedule.ts";
import { conclude } from "./settling.ts";
import { followedRow } from "./sight.ts";
import { type FollowingState, runIn } from "./state.ts";
import { HANDED, LEFT_OUT, LOOK, READING, STEP } from "./tables.ts";
import { inBatches, isObject, jsonOrNull } from "./values.ts";

/** The most rows the packages below take at once. */
const ROWS = 500;

type Left = { readonly key: string | null; readonly names: string | null; readonly why: LeftOut };
type Handed = { written: number; moved: number; lines: number; readonly left: Left[] };
/** A document none of whose rows could be read, which is left out whole. */
// canon:8ghvb1 — Undetermined is a first-class answer
const UNREAD: Left = { key: null, names: null, why: "document_unread" };
const none = (): Handed => ({ written: 0, moved: 0, lines: 0, left: [] });

type Taking = { readonly entity: string; readonly role: string; readonly vote: string | null };
/** A source's row, as `substrate/time` takes one. */
type Happening = {
  readonly system: string;
  readonly key: string;
  readonly kind: string;
  readonly status: string;
  readonly date: string | null;
  readonly within: string | null;
  readonly participants: readonly Taking[];
};

const text = (value: unknown): string | null =>
  typeof value === "string" && value.trim() !== "" ? value.trim() : null;
const dayIn = (date: string | null): string | null => (date === null ? null : date.slice(0, 10));

/** The words the profiles give for a vote, each with the value it is held as. */
function voteValues(state: FollowingState): ReadonlyMap<string, string> {
  const { vocabulary } = state.given.view();
  const listed = isObject(vocabulary) ? vocabulary.vote_values : null;
  const words = new Map<string, string>();
  for (const one of Array.isArray(listed) ? listed : []) {
    if (!isObject(one) || typeof one.value !== "string") continue;
    words.set(one.value.toLowerCase(), one.value);
    if (typeof one.label === "string") words.set(one.label.trim().toLowerCase(), one.value);
  }
  return words;
}

/** Hands rows to the one door by which the machine writes events, over the days they are dated: a batch at a time, and
 *  where a batch is refused, row by row, so that one that cannot be held keeps no other back. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
async function handRows(
  state: FollowingState,
  ctx: CallContext,
  over: string,
  usual: string,
  rows: readonly Happening[],
  handed: Handed,
): Promise<void> {
  const hand = async (some: readonly Happening[]): Promise<boolean> => {
    const days = some.map(({ date }) => dayIn(date)).filter((day) => day !== null);
    const [from = usual, to = from] = [days.sort()[0], days.at(-1)];
    const answer = await call(state.given.ops, ctx, importSourceRows, { body: over, from, to, rows: some });
    if (!answer.ok) return false;
    handed.written += answer.value.written.written.length;
    const { moved, corrected } = answer.value.written;
    handed.moved += new Set([...moved, ...corrected]).size;
    return true;
  };
  for (const some of inBatches(eachOnce(rows, handed), ROWS)) {
    if (await hand(some)) continue;
    for (const one of some) if (!(await hand([one]))) handed.left.push({ key: one.key, names: null, why: "refused" });
  }
}

// ---- a body's records ----

/** A source's rows with each once: one listed again alike is one row, and one the source lists as saying two things, of
 *  which neither is the later, is left out. */
function eachOnce<T extends { readonly key: string }>(rows: readonly T[], handed: Handed): readonly T[] {
  const said = new Map<string, { readonly row: T; readonly words: string; isAlike: boolean }>();
  for (const row of rows) {
    const words = JSON.stringify(row);
    const held = said.get(row.key);
    if (held === undefined) said.set(row.key, { row, words, isAlike: true });
    else if (held.words !== words) held.isAlike = false;
  }
  const once = [...said.values()];
  for (const { row, isAlike } of once) if (!isAlike) handed.left.push({ key: row.key, names: null, why: "refused" });
  return once.filter(({ isAlike }) => isAlike).map(({ row }) => row);
}

/** What reading a body's rows needs: where its records are, and how people are known there. */
type Within = { readonly at: BodyAt; readonly body: string; readonly period: FollowPeriod };

/** Finds whoever the source names by its own identifier, on a day, in the scheme its system issues for people. */
async function personAt(
  state: FollowingState,
  ctx: CallContext,
  { at }: Within,
  number: unknown,
  day: string,
): Promise<{ readonly entity: string; readonly space: string; readonly value: string } | null> {
  for (const { entityKinds, space } of at.system.schemes) {
    if (!entityKinds.includes("person")) continue;
    const found = await call(state.given.ops, ctx, entityByIdentifier, { space, value: String(number), at: day });
    if (!found.ok || found.value.found !== "entity") continue;
    const held = entityOf(state.given.entities, ctx, found.value.entity);
    const value = held.ok ? held.value.identifiers.find((one) => one.space === space)?.value : undefined;
    if (value !== undefined) return { entity: found.value.entity, space, value };
  }
  return null;
}

/** When a meeting is, as the source states it: its day, with its hour where that can be told in the profiles' zone. */
function whenOf(state: FollowingState, { facts }: LegistarRow): string | null {
  const day = text(facts.date);
  if (day === null || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const { time_zone } = state.given.view();
  const zone = isObject(time_zone) && typeof time_zone.value === "string" ? time_zone.value : null;
  const hour = text(facts.time);
  if (zone === null || hour === null) return day;
  const joined = joinLocal(day, hour, zone);
  return "precision" in joined && joined.precision === "minute" ? joined.value : day;
}

const LABEL = "legistar:event";

/** A person a row names, or why they are left out. */
async function named(
  state: FollowingState,
  ctx: CallContext,
  within: Within,
  who: unknown,
  key: string,
  day: string,
  handed: Handed,
): Promise<string | null> {
  const number = isObject(who) ? who.PersonId : who;
  if (typeof number !== "number") {
    // canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
    handed.left.push({ key, names: null, why: "name_alone" });
    return null;
  }
  const person = await personAt(state, ctx, within, number, day);
  if (person === null) handed.left.push({ key, names: String(number), why: "nobody_registered" });
  return person?.entity ?? null;
}

async function meetingRows(
  state: FollowingState,
  within: Within,
  rows: readonly LegistarRow[],
  handed: Handed,
): Promise<readonly Happening[]> {
  const happenings: Happening[] = [];
  for (const row of rows) {
    if (String(row.facts.BodyId) !== within.at.number) continue;
    const date = whenOf(state, row);
    if (date === null) handed.left.push({ key: row.key, names: null, why: "word_unread" });
    happenings.push({
      system: within.at.system.origin,
      key: row.key,
      kind: "meeting",
      status: row.facts.status === "cancelled" ? "canceled" : "scheduled",
      date,
      within: null,
      participants: [],
    });
  }
  return happenings;
}

/** An item something was decided on, as an event within its meeting, with whoever moved and seconded it. */
async function itemRows(
  state: FollowingState,
  ctx: CallContext,
  within: Within,
  rows: readonly LegistarRow[],
  meeting: number | undefined,
  day: string,
  handed: Handed,
): Promise<readonly Happening[]> {
  const happenings: Happening[] = [];
  for (const { key, facts, ids } of rows) {
    if (facts.passed === null && facts.mover === null && facts.seconder === null) continue;
    const participants: Taking[] = [];
    for (const [role, who] of [["mover", facts.mover] as const, ["seconder", facts.seconder] as const]) {
      const entity = who == null ? null : await named(state, ctx, within, who, key, day, handed);
      if (entity !== null) participants.push({ entity, role, vote: null });
    }
    const larger = `${LABEL}:${String(ids.EventId ?? meeting)}`;
    happenings.push({
      system: within.at.system.origin,
      key,
      kind: "vote",
      status: "scheduled",
      date: null,
      within: larger,
      participants,
    });
  }
  return happenings;
}

/** An item's votes, as who took part in it and how. */
async function voteRows(
  state: FollowingState,
  ctx: CallContext,
  within: Within,
  rows: readonly LegistarRow[],
  { meeting, item }: Ref,
  day: string,
  handed: Handed,
): Promise<readonly Happening[]> {
  const values = voteValues(state);
  const participants: Taking[] = [];
  for (const { key, facts } of rows) {
    const vote = values.get(text(facts.value)?.toLowerCase() ?? "");
    const entity = await named(state, ctx, within, facts.PersonId, key, day, handed);
    if (vote === undefined) handed.left.push({ key, names: null, why: "word_unread" });
    else if (entity !== null) participants.push({ entity, role: "voted", vote });
  }
  if (participants.length === 0 || item === undefined) return [];
  return [
    {
      system: within.at.system.origin,
      key: `legistar:event_item:${item}`,
      kind: "vote",
      status: "scheduled",
      date: null,
      within: meeting === undefined ? null : `${LABEL}:${meeting}`,
      participants,
    },
  ];
}

/** Hands a body's seats on as lines: each a person whom the source knows by its own number, holding a place on the body
 *  over the days it states. In what capacity it does not say in words the profiles tell. */
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
async function handSeats(
  state: FollowingState,
  ctx: CallContext,
  within: Within,
  rows: readonly LegistarRow[],
  handed: Handed,
): Promise<void> {
  const lines: { readonly key: string }[] = [];
  const day = (value: unknown): string | null => {
    const one = text(value);
    return one !== null && /^\d{4}-\d{2}-\d{2}$/.test(one) ? one : null;
  };
  const { time_zone } = state.given.view();
  const zone = isObject(time_zone) && typeof time_zone.value === "string" ? time_zone.value : "UTC";
  for (const { key, facts } of rows) {
    if (String(facts.BodyId) !== within.at.number) continue;
    const [from, to] = [day(facts.start), day(facts.end)];
    const person =
      typeof facts.PersonId === "number"
        ? await personAt(state, ctx, within, facts.PersonId, from ?? today(state))
        : null;
    if (person === null) {
      const names = facts.PersonId == null ? null : String(facts.PersonId);
      handed.left.push({ key, names, why: names === null ? "no_identifier" : "nobody_registered" });
      continue;
    }
    const line = {
      kind: "holds",
      from: person.entity,
      to: within.body,
      role: null,
      capacity: "other",
      valid: { valid: { from, to, precision: "day", zone } },
      system: person.space,
      key: `${within.at.system.origin}:${key}`,
      identifier: person.value,
    };
    lines.push(line);
  }
  for (const some of inBatches(eachOnce(lines, handed), ROWS)) {
    const answer = await call(state.given.ops, ctx, importSourceLines, { rows: some });
    if (!answer.ok) throw new TypeError(`following: a body's seats were not taken (${answer.code})`);
    for (const one of answer.value.written) {
      if ("written" in one || "corrected" in one) handed.lines += 1;
      else if ("refused" in one) handed.left.push({ key: one.key, names: null, why: "refused" });
    }
  }
}

/** Hands on one page of a body's records. */
async function handBody(
  state: FollowingState,
  ctx: CallContext,
  row: Row,
  { document, address, ref, what }: Source,
  handed: Handed,
): Promise<void> {
  const subject = subjectOf(row);
  // A matter's record is a version at its address, and states nothing that is handed on.
  if (subject.of !== "body" || what === "matters" || what === "matter") return;
  const at = bodyAt(state, ctx, subject.body);
  const page = at === null ? null : await pageIn(state, ctx, document, address);
  if (at === null || page === null || typeof page === "string") return void handed.left.push(UNREAD);
  const within: Within = { at, body: subject.body, period: subject.period };
  const { endpoint, rows } = page.reading;
  const day = ref?.day !== undefined && /^\d{4}-\d{2}-\d{2}$/.test(ref.day) ? ref.day : today(state);
  if (endpoint === "officerecords") return await handSeats(state, ctx, within, rows, handed);
  const happenings =
    endpoint === "events"
      ? await meetingRows(state, within, rows, handed)
      : endpoint === "eventitems"
        ? await itemRows(state, ctx, within, rows, ref?.meeting, day, handed)
        : endpoint === "votes"
          ? await voteRows(state, ctx, within, rows, ref ?? {}, day, handed)
          : [];
  await handRows(state, ctx, subject.body, subject.period.from, happenings, handed);
}

// ---- a proceeding's register ----

/** Hands a register's entries on, each that carries the register's own number as an event of the proceeding: a filing
 *  where the register names who filed it, and otherwise of no kind it says in words the profiles tell. */
// canon:dnexe7 — The member follows the court's register
// canon:xpkmpa — Register, of a proceeding
async function handRegister(
  state: FollowingState,
  ctx: CallContext,
  proceeding: string,
  { document, address }: Source,
  handed: Handed,
): Promise<void> {
  const reading = await registerIn(state, ctx, document, address);
  if (typeof reading === "string") return void handed.left.push(UNREAD);
  const read = matchersOf(state.given.view());
  const dayOf = (written: string | null): string | null => {
    if (written === null) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(written.trim())) return written.trim();
    const [date, ...others] = read.ok ? read.matchers.dates(written) : [];
    return others.length === 0 ? (date?.date ?? null) : null;
  };
  const happenings = new Map<string, Happening>();
  for (const { entryId, key, date: writtenDate, filer } of reading.rows) {
    if (entryId === null) {
      handed.left.push({ key, names: null, why: "no_identifier" });
      continue;
    }
    const date = dayOf(writtenDate);
    if (date === null) handed.left.push({ key, names: null, why: "word_unread" });
    const own = `${proceeding}:${entryId}`;
    if (!happenings.has(own))
      happenings.set(own, {
        system: `register:${reading.kind}`,
        key: own,
        kind: filer === null ? "other" : "filing",
        status: "scheduled",
        date,
        within: null,
        participants: [],
      });
  }
  await handRows(state, ctx, proceeding, today(state), [...happenings.values()], handed);
}

// ---- a reading ----

type Source = {
  readonly look: number;
  readonly document: string;
  readonly address: string;
  readonly key: string;
  readonly ref: Ref | null;
  readonly what: string;
};

/** The documents a reading hands on: those it found new or otherwise, a body's meetings before their items and those
 *  before their votes; and those of which rows were left out, while no later version was served at their address. */
// canon:e7asd4 — How a follow's reads are taken and handed on
function sourcesOf(state: FollowingState, reading: number, followed: string): readonly Source[] {
  return state
    .rows(
      sql`SELECT l.look, l.document, l.address, l.address_key, s.ref, s.what FROM ${LOOK} l JOIN ${STEP} s ON s.reading = l.reading AND s.place = l.place WHERE l.document IS NOT NULL AND ((l.reading = ${reading} AND l.settled = 1 AND l.word IN ('first', 'changed', 'unchanged') AND (l.word <> 'unchanged' OR NOT EXISTS (SELECT 1 FROM ${HANDED} h WHERE h.document = l.document AND h.followed = l.followed))) OR (l.look IN (SELECT look FROM ${LEFT_OUT} WHERE followed = ${followed}) AND NOT EXISTS (SELECT 1 FROM ${LOOK} n WHERE n.followed = l.followed AND n.address_key = l.address_key AND n.look > l.look AND n.document IS NOT NULL AND n.document <> l.document))) ORDER BY CASE s.what WHEN 'meetings' THEN 0 WHEN 'items' THEN 1 WHEN 'votes' THEN 2 ELSE 3 END, l.look`,
    )
    .map(({ look, document, address, address_key, ref, what }) => ({
      look: Number(look),
      document: String(document),
      address: String(address),
      key: String(address_key),
      ref: jsonOrNull<Ref>(ref),
      what: String(what),
    }));
}

/** Hands on what a reading found, and settles the reading last. Run again after a stop it writes nothing twice: a row is
 *  known by the source's own identifier. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:rmtktn — The consequences of a change are written before the record of the change
export async function handOn(state: FollowingState, ctx: CallContext, reading: Row, until: number): Promise<boolean> {
  const [number, followed] = [Number(reading.reading), String(reading.followed)];
  const row = followedRow(state, followed);
  if (row === null) return true;
  const isDone = (document: string): boolean =>
    state.row(sql`SELECT 1 AS done FROM ${HANDED} WHERE reading = ${number} AND document = ${document}`) !== null;
  for (const source of sourcesOf(state, number, followed)) {
    if (isDone(source.document)) continue;
    if (state.now() >= until) return false;
    const handed = none();
    const subject = subjectOf(row);
    if (readable(state, ctx, source.document) !== null) handed.left.push(UNREAD);
    else if (subject.of === "body") await handBody(state, ctx, row, source, handed);
    else if (subject.of === "register" && subject.about?.of === "proceeding")
      await handRegister(state, ctx, subject.about.id, source, handed);
    state.write(null, (tx) => {
      runIn(
        tx,
        sql`DELETE FROM ${LEFT_OUT} WHERE followed = ${followed} AND look IN (SELECT look FROM ${LOOK} WHERE followed = ${followed} AND address_key = ${source.key})`,
      );
      for (const { key, names, why } of handed.left)
        runIn(
          tx,
          sql`INSERT INTO ${LEFT_OUT} (followed, reading, look, document, row, names, why) VALUES (${followed}, ${number}, ${source.look}, ${source.document}, ${key}, ${names}, ${why})`,
        );
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${HANDED} (reading, document, followed, written, moved, lines, left_out) VALUES (${number}, ${source.document}, ${followed}, ${handed.written}, ${handed.moved}, ${handed.lines}, ${handed.left.length})`,
      );
    });
  }
  state.write(null, (tx) => {
    // canon:18rb1g — The marker that says a piece of work is complete is written last
    runIn(
      tx,
      sql`UPDATE ${READING} SET hand_ms = NULL, settled = ${state.instant()} WHERE reading = ${number} AND settled IS NULL`,
    );
    conclude(state, tx, followed);
  });
  return true;
}
