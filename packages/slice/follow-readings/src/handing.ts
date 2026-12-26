// Handing on what a source's own rows state: a body's meetings, votes and enactments and a proceeding's register to the
// events, a body's seats to the lines; and the rows left out, with why. What a document states is handed on whole, as
// often as it is asked for: the packages that hold it know a row by the source's own identifier, and write it once.
import { joinLocal } from "@civicsmith/found-civil-time";
import { joinLegistarPages, type LegistarRow, type RegisterRow, readBodyName } from "@civicsmith/found-readers-civic";
import { matchersOf } from "@civicsmith/found-recognisers";
import { keptFrom } from "@civicsmith/intake-text";
import { type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { documentWaits } from "@civicsmith/slice-operations";
import { OPERATIONS_PAGE_MAX } from "@civicsmith/slice-standing-acts";
import { entityByIdentifier, entityOf } from "@civicsmith/substrate-entities";
import { importSourceLines, type SourceLineRow } from "@civicsmith/substrate-organisations";
import { importSourceRows, type SourceRowGiven } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { pageOf, recordsOf } from "./bodies.ts";
import { whileReadable } from "./files.ts";
import { isHeld, isSame } from "./looks.ts";
import { registerOf } from "./registers.ts";
import {
  followedSeen,
  jurisdictionOf,
  pauseNow,
  placeAfter,
  positionAt,
  runIn,
  type State,
  standingOf,
} from "./state.ts";
import { DUE } from "./states.ts";
import { type BodySystem, identifierOf, systemOf } from "./subjects.ts";
import { ADDRESS, LEFT_OUT, LOOK, READING, RECORD } from "./tables.ts";
import { handedOf } from "./told.ts";
import { claim, holds, letGo } from "./turns.ts";
import { accept, limitOf, pieces, refuse } from "./values.ts";

/** Whether rows are handed on of what is followed, as it is followed now. */
// canon:e7asd4 — How a follow's reads are taken and handed on
export const handsOn = ({ reads }: C.Followed): boolean =>
  reads.of === "body" || (reads.of === "register" && reads.about?.of === "proceeding");

// ---- what a document states ----

/** A row left out: its place in its document, `null` for the document whole; which of those whom it names it is about,
 *  `null` for the row itself; and why. */
type Left = { readonly place: number | null; readonly part: Part | null; readonly why: C.LeftOut };
type Part = "mover" | "seconder" | "voter" | "holder" | "seat" | "filer";
type Event = { readonly place: number; readonly row: SourceRowGiven };
type Line = { readonly place: number; readonly part: Part; readonly row: SourceLineRow };
/** What a document states, made ready to be handed on: of whom the events are, and what is left out already. */
type Stated = {
  readonly of: string;
  readonly events: readonly Event[];
  readonly lines: readonly Line[];
  readonly left: readonly Left[];
};
const unreadWhole = (of: string): Stated => ({
  of,
  events: [],
  lines: [],
  left: [{ place: null, part: null, why: "document_unread" }],
});

/** Whom the source's numbers name on a day, asked once each while one run of handing on lasts. */
type Known = Map<string, string | null>;

type Vocabulary = Readonly<Record<string, readonly Readonly<Record<string, unknown>>[] | undefined>>;
const wordsOf = (state: State): Vocabulary => (state.given.view().vocabulary ?? {}) as Vocabulary;
const fold = (word: unknown): string => String(word).trim().replace(/\s+/g, " ").toLowerCase();

/** Reads of a body's records what is handed on of one page of them. */
class BodyRows {
  readonly events: Event[] = [];
  readonly lines: Line[] = [];
  readonly left: Left[] = [];
  readonly state: State;
  readonly ctx: CallContext;
  readonly known: Known;
  readonly one: C.Followed;
  readonly body: string;
  readonly period: C.FollowPeriod;
  readonly from: BodySystem;

  constructor(
    { state, ctx, known }: { readonly state: State; readonly ctx: CallContext; readonly known: Known },
    one: C.Followed,
    subject: Extract<C.FollowSubject, { of: "body" }>,
    from: BodySystem,
  ) {
    this.state = state;
    this.ctx = ctx;
    this.known = known;
    this.one = one;
    this.body = subject.body;
    this.period = subject.period;
    this.from = from;
  }

  leave({ source: place }: LegistarRow, part: Part | null, why: C.LeftOut): void {
    this.left.push({ place, part, why });
  }
  /** Whether a day is of the period followed. One outside it isn't followed, and isn't said to be left out. */
  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  isFollowed(day: string): boolean {
    return day >= this.period.from && (this.period.until === null || day <= this.period.until);
  }
  event({ source: place }: LegistarRow, row: Omit<SourceRowGiven, "system">): void {
    this.events.push({ place, row: { system: this.from.system.origin, ...row } });
  }

  /** Who holds a number that the system gives a person or an office, on a day; `null` for nobody. */
  // canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
  async who(kind: "person" | "office", number: number, day: string): Promise<string | null> {
    const written = identifierOf(this.state, this.from.system, kind, number);
    if (written === null) return null;
    const key = `${written.space} ${written.value} ${day}`;
    const held = this.known.get(key);
    if (held !== undefined) return held;
    const found = await call(this.state.given.ops, this.ctx, entityByIdentifier, { ...written, at: day });
    const entity = found.ok && found.value.found === "entity" ? found.value.entity : null;
    this.known.set(key, entity);
    return entity;
  }
  /** The entity that a row names in one part, or `null` where it is left out, with why. */
  async named(row: LegistarRow, part: Part, given: JsonValue | undefined, day: string): Promise<string | null> {
    if (given === null || given === undefined) return null;
    const number = (given as { readonly PersonId?: number }).PersonId;
    if (number === undefined || number === null) {
      this.leave(row, part, "name_alone");
      return null;
    }
    const entity = await this.who("person", number, day);
    if (entity === null) this.leave(row, part, "nobody_registered");
    return entity;
  }

  meeting(row: LegistarRow): void {
    const { date, time, status } = row.facts;
    if (typeof date !== "string") return this.leave(row, null, "word_unread");
    if (!this.isFollowed(date)) return;
    let when = date;
    if (typeof time === "string" && time.trim() !== "") {
      const joined = joinLocal(date, time.trim().replace(/\s+/g, " "), zoneOf(this.state));
      if ("value" in joined && !("refused" in joined)) when = String(joined.value);
      // The meeting is handed on by its day, and its hour is left out.
      else if ("refused" in joined) this.leave(row, null, "word_unread");
    }
    const isOff = status === "cancelled";
    this.event(row, { key: row.key, kind: "meeting", date: when, status: isOff ? "canceled" : "scheduled" });
  }

  /** The meeting that an item stands under, as the list of meetings gave it, its day `null` where that can't be read;
   *  or `null` for none that the lists give now, which isn't followed. */
  meetingOf(item: number, event: number | null): { readonly key: string; readonly day: string | null } | null {
    const [row] = this.state.rows(
      event !== null
        ? sql`SELECT key, day FROM ${RECORD} WHERE followed = ${this.one.followed} AND kind = 'event' AND key = ${event}`
        : sql`SELECT e.key, e.day FROM ${RECORD} i JOIN ${ADDRESS} a ON a.followed = i.followed AND a.form = i.list JOIN ${RECORD} e ON e.address = a.n
              WHERE i.followed = ${this.one.followed} AND i.kind = 'event_item' AND i.key = ${item} AND e.kind = 'event'`,
    );
    if (row === undefined) return null;
    return { key: `legistar:event:${row.key}`, day: row.day === null ? null : String(row.day) };
  }
  /** An item that was moved or put to a vote is an event within its meeting. */
  async item(row: LegistarRow): Promise<void> {
    const { passed, mover, seconder } = row.facts;
    if ([passed, mover, seconder].every((stated) => stated === null || stated === undefined)) return;
    const within = this.meetingOf(Number(row.ids.EventItemId), Number(row.ids.EventId));
    if (within === null) return;
    if (within.day === null) return this.leave(row, null, "word_unread");
    if (!this.isFollowed(within.day)) return;
    const participants: { entity: never; role: "mover" | "seconder" }[] = [];
    for (const [role, given] of [
      ["mover", mover],
      ["seconder", seconder],
    ] as const) {
      const entity = await this.named(row, role, given, within.day);
      if (entity !== null) participants.push({ entity: entity as never, role });
    }
    this.event(row, { key: row.key, kind: "vote", date: within.day, within: within.key, participants });
  }
  /** The votes on one item are its event's participants. */
  async votes(rows: readonly LegistarRow[]): Promise<void> {
    const words = wordsOf(this.state).vote_values ?? [];
    for (const item of new Set(rows.map(({ ids }) => Number(ids.EventItemId)))) {
      const cast = rows.filter(({ ids }) => Number(ids.EventItemId) === item);
      const [first] = cast;
      const within = this.meetingOf(item, null);
      if (first === undefined || within === null) continue;
      if (within.day === null) {
        for (const row of cast) this.leave(row, null, "word_unread");
        continue;
      }
      if (!this.isFollowed(within.day)) continue;
      const participants: { entity: never; role: "voted"; vote: string | null }[] = [];
      for (const row of cast) {
        const { PersonId, value } = row.facts;
        const said = words.find(({ value: code, label }) => fold(label) === fold(value) || fold(code) === fold(value));
        if (said === undefined && value !== null) {
          this.leave(row, "voter", "word_unread");
          continue;
        }
        const entity = await this.named(row, "voter", { PersonId: PersonId ?? null }, within.day);
        const vote = said === undefined ? null : String(said.value);
        if (entity !== null) participants.push({ entity: entity as never, role: "voted", vote });
      }
      const key = `legistar:event_item:${item}`;
      this.event(first, { key, kind: "vote", date: within.day, within: within.key, participants });
    }
  }
  /** A matter that was enacted is an event on the day of its enactment. */
  enactment(row: LegistarRow): void {
    const { enactment_number: number, enactment_date: date } = row.facts;
    if (number === null || typeof date !== "string" || !this.isFollowed(date)) return;
    this.event(row, { key: row.key, kind: "enactment", date });
  }
  /** A seat is an office on the body, and a person holds it, in the capacity that the profiles give its kind. */
  async seat(row: LegistarRow): Promise<void> {
    const { role, start, end, PersonId } = row.facts;
    const { from: first, until } = this.period;
    if ((typeof end === "string" && end < first) || (typeof start === "string" && until !== null && start > until))
      return;
    const number = Number(row.ids.OfficeRecordId);
    const written = identifierOf(this.state, this.from.system, "office", number);
    const day = typeof start === "string" ? start : first;
    const office = await this.who("office", number, day);
    if (office === null) this.leave(row, "seat", "nobody_registered");
    const holder = await this.named(row, "holder", { PersonId: PersonId ?? null }, day);
    if (office === null || written === null) return;
    // The registry knows the identifier that backs a line by its space, so the row's key says whose system it is.
    const { space: system, value: identifier } = written;
    const stated = { from: start ?? null, to: end ?? null, precision: "day", zone: zoneOf(this.state) };
    const line = (
      part: Part,
      over: Pick<SourceLineRow, "kind" | "from" | "to" | "role" | "capacity">,
      key: string,
    ): void =>
      void this.lines.push({
        place: row.source,
        part,
        row: {
          ...over,
          valid: { valid: stated } as never,
          system,
          key: `${this.from.system.origin}:${key}`,
          identifier,
        },
      });
    line(
      "seat",
      { kind: "seat_on", from: office as never, to: this.body as never, role: null, capacity: null },
      `${row.key}:seat`,
    );
    if (holder === null) return;
    const capacity = capacityOf(this.state, this.ctx, this.body, role);
    if (capacity === null) return this.leave(row, "holder", "word_unread");
    const held = { kind: "holds", from: holder as never, to: office as never, role: null, capacity } as const;
    line("holder", held, row.key);
  }
}

const zoneOf = (state: State): string => {
  const stated = state.given.view().time_zone as { readonly value?: string } | undefined;
  return stated?.value ?? state.given.zone() ?? "UTC";
};
/** The capacity in which a kind of member holds a seat on a body, by the profiles: what they say of that body's own
 *  kind first; `null` where they tell none. */
function capacityOf(state: State, ctx: CallContext, body: string, role: unknown): SourceLineRow["capacity"] {
  const held = entityOf(state.given.entities, ctx, body);
  const { organization } = readBodyName(held.ok ? held.value.label : "", jurisdictionOf(state));
  const told = (wordsOf(state).member_types ?? []).filter(({ member_type }) => fold(member_type) === fold(role));
  const own = told.find(({ organisation }) => organisation !== undefined && organisation === organization);
  const said = own ?? told.find(({ organisation }) => organisation === undefined);
  return (said?.capacity ?? null) as SourceLineRow["capacity"];
}

type Reads = { readonly state: State; readonly ctx: CallContext; readonly known: Known };

async function bodyStates(
  reads: Reads,
  one: C.Followed,
  subject: Extract<C.FollowSubject, { of: "body" }>,
  address: string,
  document: string,
): Promise<Stated> {
  const { state, ctx } = reads;
  const page = pageOf(address);
  // The list of matters does no more than name them; each is handed on from its own record.
  if (page?.endpoint === "matters" && page.isList) return { of: subject.body, events: [], lines: [], left: [] };
  const from = systemOf(state, subject.body);
  const read = await recordsOf(state, ctx, address, document);
  if (from === null || !read.ok) return unreadWhole(subject.body);
  const rows = new BodyRows(reads, one, subject, from);
  const joined = joinLegistarPages([read.reading]);
  const twice = new Set(joined.conflicts.map(({ key }) => key));
  const votes: LegistarRow[] = [];
  for (const row of joined.rows) {
    if (twice.has(row.key)) rows.leave(row, null, "refused");
    else if (row.kind === "event") rows.meeting(row);
    else if (row.kind === "event_item") await rows.item(row);
    else if (row.kind === "vote") votes.push(row);
    else if (row.kind === "matter") rows.enactment(row);
    else if (row.kind === "seat") await rows.seat(row);
  }
  await rows.votes(votes);
  return { of: subject.body, events: rows.events, lines: rows.lines, left: rows.left };
}

/** What kind of event an entry of a register is, by the kind the register writes for it, or by its text where it writes
 *  none; `null` where the profiles tell none. */
function entryKind(state: State, system: string, row: RegisterRow): SourceRowGiven["kind"] | null {
  const uses = { entry_filing: "filing", entry_order: "order", entry_hearing: "hearing" } as const;
  const words = row.kindAsWritten ?? row.text ?? "";
  for (const entry of wordsOf(state).register_words ?? []) {
    const kind = uses[entry.use as keyof typeof uses];
    if (kind === undefined || (entry.system !== undefined && entry.system !== system)) continue;
    const { re, flags } = entry.pattern as { readonly re: string; readonly flags?: string };
    if (new RegExp(re, flags).test(words)) return kind;
  }
  return null;
}
// canon:xpkmpa — Register, of a proceeding
async function registerStates(
  { state, ctx }: Reads,
  proceeding: string,
  address: string,
  document: string,
): Promise<Stated> {
  const read = await registerOf(state, ctx, document, address);
  if (!read.ok) return unreadWhole(proceeding);
  const { kind: system, rows } = read.reading;
  const matchers = matchersOf(state.given.view());
  const dayOf = (written: string | null): string | null =>
    written === null || !matchers.ok ? null : (matchers.matchers.dates(written)[0]?.date ?? null);
  const events: Event[] = [];
  const left: Left[] = [];
  /** What each number stands for: one that stands on two rows saying two things names neither. */
  const wordsOfRow = (row: RegisterRow) => JSON.stringify([row.date, row.text, row.filer, row.kindAsWritten]);
  const said = new Map<string, Set<string>>();
  for (const row of rows)
    if (row.entryId !== null) said.set(row.entryId, (said.get(row.entryId) ?? new Set()).add(wordsOfRow(row)));
  const handed = new Set<string>();
  for (const [place, row] of rows.entries()) {
    const leave = (part: Part | null, why: C.LeftOut) => left.push({ place, part, why });
    const { entryId, filer } = row;
    if (entryId === null) {
      leave(null, "no_identifier");
      continue;
    }
    if ((said.get(entryId)?.size ?? 0) > 1) {
      leave(null, "refused");
      continue;
    }
    if (handed.has(entryId)) continue;
    handed.add(entryId);
    const [date, kind] = [dayOf(row.date), entryKind(state, system, row)];
    if (date === null || kind === null) {
      leave(null, "word_unread");
      continue;
    }
    if (filer !== null) leave("filer", "name_alone");
    events.push({ place, row: { system, key: `${proceeding}:${entryId}`, kind, date } });
  }
  return { of: proceeding, events, lines: [], left };
}

// ---- handing it on ----

/** What handing one document on came to, with the rows left out. */
type Handed = { readonly handed: C.HandedOn; readonly left: readonly Left[]; readonly isNone: boolean };

/** The most rows given in one call. */
const ROWS_MOST = 200;

/** One handing on of one document: what tells it from every other, the same whenever it is done again after a stop, so
 *  that what was written before the stop is told then; and what was written under it, each event and line once. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
type Handing = {
  readonly mark: string;
  readonly written: Set<string>;
  readonly moved: Set<string>;
  readonly lines: Set<string>;
};
/** A handing on begun or done again: by a look or in a whole reading (`by`), of an address and a document. */
const handingOf = (
  by: readonly [kind: "look" | "reading", id: string],
  address: number,
  document: string,
): Handing => ({
  mark: sha256(JSON.stringify([...by, address, document])),
  written: new Set(),
  moved: new Set(),
  lines: new Set(),
});

/** Writes events from the rows; a row that is refused is left out alone. */
async function handEvents(
  reads: Reads,
  handing: Handing,
  of: string,
  events: readonly Event[],
  left: Left[],
): Promise<"done" | "later"> {
  const { state, ctx } = reads;
  for (const some of pieces(events, ROWS_MOST)) {
    const days = some.map(({ row }) => String(row.date).slice(0, 10)).sort();
    const rows = some.map(({ row }) => row);
    const done = await call(state.given.ops, ctx, importSourceRows, {
      body: of,
      from: days[0] ?? "",
      to: days.at(-1) ?? "",
      rows,
      mark: handing.mark,
    });
    if (done.ok) {
      const { written, moved, corrected } = done.value.written;
      for (const event of written) handing.written.add(event);
      for (const event of [...moved, ...corrected]) handing.moved.add(event);
      continue;
    }
    if (done.code === "body_not_followed" || done.code === "follows_unreadable") return "later";
    const [only, ...others] = some;
    if (only === undefined) continue;
    if (others.length === 0) {
      left.push({ place: only.place, part: null, why: "refused" });
      continue;
    }
    const half = Math.ceil(some.length / 2);
    for (const part of [some.slice(0, half), some.slice(half)]) {
      if ((await handEvents(reads, handing, of, part, left)) === "later") return "later";
    }
  }
  return "done";
}
/** Writes lines from the rows, one that corrects an earlier line among them; a row that is refused is left out alone. */
async function handLines({ state, ctx }: Reads, handing: Handing, lines: readonly Line[], left: Left[]): Promise<void> {
  for (const some of pieces(lines, ROWS_MOST)) {
    const rows = some.map(({ row }) => row);
    const done = await call(state.given.ops, ctx, importSourceLines, { rows, mark: handing.mark });
    // One row may be answered more than once: by what was written of it before a stop, and by what it states now.
    const told = done.ok ? done.value.written : [];
    for (const came of told) {
      if ("written" in came) handing.lines.add(came.written);
      else if ("corrected" in came) handing.lines.add(came.corrected);
    }
    const refused = new Set(told.filter((came) => "refused" in came).map(({ key }) => key));
    const answered = new Set(told.map(({ key }) => key));
    for (const { place, part, row } of some)
      if (!answered.has(row.key) || refused.has(row.key)) left.push({ place, part, why: "refused" });
  }
}

/** Hands on what one document states, whole. */
async function handDocument(
  reads: Reads,
  handing: Handing,
  one: C.Followed,
  address: string,
  document: string,
): Promise<Handed | "later"> {
  const { state, ctx } = reads;
  const subject = one.reads;
  const of = subject.of === "body" ? subject.body : subject.of === "register" ? (subject.about?.id ?? "") : "";
  // One that is out of use for the moment is left out whole, and handed on again as any row is.
  const stated =
    documentWaits(state.given.operating, ctx, document as Id<string>) !== null
      ? unreadWhole(of)
      : await whileReadable(() =>
          subject.of === "body"
            ? bodyStates(reads, one, subject, address, document)
            : registerStates(reads, of, address, document),
        );
  if (stated === "later") return "later";
  const left = [...stated.left];
  if ((await handEvents(reads, handing, stated.of, stated.events, left)) === "later") return "later";
  await handLines(reads, handing, stated.lines, left);
  const isNone = stated.events.length + stated.lines.length + left.length === 0;
  const { written, moved, lines } = handing;
  return {
    handed: { written: written.size, moved: moved.size, lines: lines.size, leftOut: left.length },
    left,
    isNone,
  };
}

const NOTHING: C.HandedOn = { written: 0, moved: 0, lines: 0, leftOut: 0 };
const sum = (a: C.HandedOn, b: C.HandedOn): C.HandedOn => ({
  written: a.written + b.written,
  moved: a.moved + b.moved,
  lines: a.lines + b.lines,
  leftOut: a.leftOut + b.leftOut,
});
/** The last whole reading of something followed that is settled, whose rows left out are told. */
const lastWhole = (rows: readonly Row[]): string | null => (rows[0] === undefined ? null : String(rows[0].reading));
const lastWholeOf = (followed: string) =>
  sql`SELECT reading FROM ${READING} WHERE followed = ${followed} AND whole = 1 AND settled IS NOT NULL ORDER BY taken DESC, n DESC LIMIT 1`;
/** Lets go of rows left out that another reading takes the place of. Those of the last whole one are told until the next
 *  is settled. */
function letGoLeft(tx: Transaction, followed: string, reading: string, documents: readonly string[]): void {
  const last = lastWhole(runIn(tx, lastWholeOf(followed)));
  const of = JSON.stringify(documents);
  runIn(
    tx,
    sql`UPDATE ${LEFT_OUT} SET replaced = 1 WHERE followed = ${followed} AND document IN (SELECT value FROM json_each(${of})) AND reading = ${last} AND reading <> ${reading}`,
  );
  runIn(
    tx,
    sql`DELETE FROM ${LEFT_OUT} WHERE followed = ${followed} AND document IN (SELECT value FROM json_each(${of})) AND replaced = 0`,
  );
}
/** Has the rows left out be those of a whole reading, as it is settled: what others took the place of goes, and what was
 *  handed on by none since is left out still. */
export function leftOutNow(tx: Transaction, followed: string, reading: string): void {
  runIn(tx, sql`DELETE FROM ${LEFT_OUT} WHERE followed = ${followed} AND replaced = 1`);
  runIn(tx, sql`UPDATE ${LEFT_OUT} SET reading = ${reading} WHERE followed = ${followed}`);
}
/** Writes which rows of a document were left out, in the place of what was of any version served at its address. */
function writeLeft(
  tx: Transaction,
  followed: string,
  reading: string,
  address: number,
  document: string,
  left: readonly Left[],
): void {
  const served = runIn(
    tx,
    sql`SELECT DISTINCT document FROM ${LOOK} WHERE address = ${address} AND document IS NOT NULL`,
  ).map((row) => String(row.document));
  letGoLeft(tx, followed, reading, [document, ...served]);
  for (const { place, part, why } of left)
    runIn(
      tx,
      sql`INSERT INTO ${LEFT_OUT} (followed, reading, document, place, part, why) VALUES (${followed}, ${reading}, ${document}, ${place}, ${part}, ${why})`,
    );
}

type At = { readonly n: number; readonly address: string };
/** The version that an address served last, of those held. */
function currentAt(state: State, n: number): string | null {
  const [row] = state.rows(
    sql`SELECT document FROM ${LOOK} WHERE address = ${n} AND state = 'judged' AND came IN ('first', 'unchanged', 'changed') AND document IS NOT NULL ORDER BY at DESC, n DESC LIMIT 1`,
  );
  const document = row === undefined ? null : String(row.document);
  return document !== null && isHeld(state, document) ? document : null;
}

/** Whether an address serves a document's bytes still, by the last version met there. */
function isServedNow(state: State, ctx: CallContext, n: number, document: string): boolean {
  const current = currentAt(state, n);
  return current !== null && isSame(state, ctx, current, document);
}
/** Whether a body's lists give the record read at an address, as of its lists themselves. */
const isGiven = (state: State, n: number): boolean =>
  state.rows(
    sql`SELECT n FROM ${ADDRESS} a WHERE n = ${n} AND (role <> 'record' OR EXISTS (SELECT 1 FROM ${RECORD} r WHERE r.address = a.n))`,
  ).length > 0;

/** The pages of the items and votes of those meetings that a list now gives another day, since each of these is an event
 *  of its meeting's day and its own page says nothing new. */
async function movedWith(
  reads: Reads,
  one: C.Followed,
  address: string,
  document: string,
  before: string | null,
): Promise<readonly At[]> {
  const { state, ctx } = reads;
  const page = pageOf(address);
  if (page?.endpoint !== "events" || !page.isList || before === null || !isHeld(state, before)) return [];
  const read = async (of: string) => {
    const held = await recordsOf(state, ctx, address, of);
    return new Map(held.ok ? held.reading.rows.map(({ ids, facts }) => [Number(ids.EventId), facts.date]) : []);
  };
  if (documentWaits(state.given.operating, ctx, before as Id<string>) !== null) return [];
  const [was, now] = [await read(before), await read(document)];
  const moved = [...now].filter(([event, date]) => was.has(event) && was.get(event) !== date).map(([event]) => event);
  return moved.flatMap((event) =>
    state
      .rows(
        sql`WITH its AS (SELECT a.form FROM ${RECORD} e JOIN ${ADDRESS} a ON a.n = e.address WHERE e.followed = ${one.followed} AND e.kind = 'event' AND e.key = ${event})
            SELECT n, address FROM ${ADDRESS} WHERE followed = ${one.followed} AND form IN (SELECT form FROM its)
            UNION SELECT a.n, a.address FROM ${RECORD} i JOIN ${ADDRESS} a ON a.n = i.address WHERE i.followed = ${one.followed} AND i.kind = 'event_item' AND i.list IN (SELECT form FROM its)
            ORDER BY 1`,
      )
      .map((row) => ({ n: Number(row.n), address: String(row.address) })),
  );
}

/** How long one run hands on here; what is left has the alarm at once. */
const HANDS_FOR = 45_000;
/** What a run of handing on came to: `done`; `more`, where its time was over; or `later`, where a package that holds
 *  such facts, or another call that hands on, has to be waited for. */
export type HandedNow = "done" | "more" | "later";

/** Does the work of handing on under a claim of its own, so that what one call writes no other counts. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function underClaim(
  state: State,
  ctx: CallContext,
  followed: string,
  work: (mark: string) => Promise<HandedNow>,
): Promise<HandedNow> {
  const taken = state.transact(ctx.caller, (tx) => {
    const mark = claim(state, tx, followed, "hand_on");
    return mark === null ? refuse("in_hand") : accept(mark);
  });
  if (!taken.ok) return "later";
  try {
    return await work(taken.value);
  } finally {
    state.transact(ctx.caller, (tx) => accept(letGo(tx, followed, taken.value)));
  }
}

/** Hands on what each judged look brought that wasn't yet, in the order the looks were made. Nothing is handed on of what
 *  isn't followed now: it is once it is set going again. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:18rb1g — The marker that says a piece of work is complete is written last
export async function handDue(state: State, ctx: CallContext, followed: C.FollowedId): Promise<HandedNow> {
  const due = () =>
    state.rows(
      sql`SELECT l.*, a.address AS asked FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.followed = ${followed} AND l.handed = ${DUE} ORDER BY l.at, l.n LIMIT 1`,
    )[0];
  if (due() === undefined) return "done";
  return underClaim(state, ctx, followed, async (mark) => {
    const reads: Reads = { state, ctx, known: new Map() };
    const began = state.given.clock.now();
    for (let row = due(); row !== undefined; row = due()) {
      if (state.given.clock.now() - began > HANDS_FOR) return "more";
      const one = standingOf(state, [followed])[0] ?? null;
      if (one === null || one.stands !== "standing") return "done";
      const [document, address, n] = [String(row.document), String(row.asked), Number(row.n)];
      const isGone = !handsOn(one) || !isHeld(state, document);
      // One judged after a later version was met states nothing any longer.
      const isCurrent = !isGone && isServedNow(state, ctx, Number(row.address), document);
      const all: { readonly at: At; readonly document: string; readonly came: Handed }[] = [];
      if (!isGone) {
        const own = { n: Number(row.address), address };
        const with_ = await whileReadable(() => movedWith(reads, one, address, document, row.before as string | null));
        if (with_ === "later") return "later";
        for (const at of [own, ...with_]) {
          const of = at !== own ? currentAt(state, at.n) : isCurrent ? document : null;
          if (of === null) continue;
          const handing = handingOf(["look", `${row.reading} ${n}`], at.n, of);
          const came = await handDocument(reads, handing, one, at.address, of);
          if (came === "later") return "later";
          all.push({ at, document: of, came });
        }
      }
      const written = state.transact(ctx.caller, (tx) => {
        if (!holds(tx, followed, mark)) return refuse("not_in_hand");
        for (const { at, document: of, came } of all) writeLeft(tx, followed, String(row.reading), at.n, of, came.left);
        const isNone = all.every(({ came }) => came.isNone);
        const handed = isNone ? null : JSON.stringify(all.reduce((so, { came }) => sum(so, came.handed), NOTHING));
        runIn(tx, sql`UPDATE ${LOOK} SET handed = ${handed} WHERE n = ${n} AND handed = ${DUE}`);
        if (isCurrent) runIn(tx, sql`UPDATE ${ADDRESS} SET again = 0 WHERE n = ${Number(row.address)}`);
        return accept(true);
      });
      if (!written.ok) return "later";
    }
    return "done";
  });
}

/** Hands on again, as a whole reading is settled, each document of which rows were left out before, as whom they name may
 *  be registered by now; and a register whole, where it was followed for something else before. What it comes to is told
 *  of the look by which that reading met the document, or, where it took it as it was read, of its first. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
export async function handAgain(state: State, ctx: CallContext, one: C.Followed, reading: string): Promise<HandedNow> {
  const { followed } = one;
  const next = (): Row | undefined =>
    state.rows(
      sql`SELECT o.document, l.address, a.address AS asked FROM ${LEFT_OUT} o JOIN ${LOOK} l ON l.document = o.document AND l.followed = o.followed JOIN ${ADDRESS} a ON a.n = l.address
          WHERE o.followed = ${followed} AND o.reading <> ${reading} AND o.replaced = 0 ORDER BY o.document, l.at DESC, l.n DESC LIMIT 1`,
    )[0] ??
    state.rows(
      sql`SELECT l.document, l.address, a.address AS asked FROM ${ADDRESS} a JOIN ${LOOK} l ON l.address = a.n
          WHERE a.followed = ${followed} AND a.again = 1 AND l.state = 'judged' AND l.came IN ('first', 'unchanged', 'changed') AND l.document IS NOT NULL ORDER BY l.at DESC, l.n DESC LIMIT 1`,
    )[0];
  if (next() === undefined) return "done";
  return underClaim(state, ctx, followed, async (mark) => {
    const reads: Reads = { state, ctx, known: new Map() };
    const began = state.given.clock.now();
    for (let row = next(); row !== undefined; row = next()) {
      if (state.given.clock.now() - began > HANDS_FOR) return "more";
      const [document, n] = [String(row.document), Number(row.address)];
      // A version that another took the place of states nothing any longer.
      const isCurrent = isServedNow(state, ctx, n, document) && isGiven(state, n);
      const came = isCurrent
        ? await handDocument(reads, handingOf(["reading", reading], n, document), one, String(row.asked), document)
        : { handed: NOTHING, left: [], isNone: true };
      if (came === "later") return "later";
      const written = state.transact(ctx.caller, (tx) => {
        if (!holds(tx, followed, mark)) return refuse("not_in_hand");
        if (isCurrent) writeLeft(tx, followed, reading, n, document, came.left);
        else letGoLeft(tx, followed, reading, [document]);
        const [look] = runIn(
          tx,
          sql`SELECT n, handed FROM ${LOOK} WHERE reading = ${reading} AND state = 'judged' ORDER BY address <> ${n}, n LIMIT 1`,
        );
        if (!came.isNone && look !== undefined) {
          const all = sum(handedOf(look.handed) ?? NOTHING, came.handed);
          runIn(tx, sql`UPDATE ${LOOK} SET handed = ${JSON.stringify(all)} WHERE n = ${Number(look.n)}`);
        }
        runIn(tx, sql`UPDATE ${ADDRESS} SET again = 0 WHERE n = ${n}`);
        return accept(true);
      });
      if (!written.ok) return "later";
    }
    return "done";
  });
}

// ---- the rows left out, as a call is told of them ----

type LeftAsked = { readonly follow: string; readonly after: string | null; readonly limit: number };
type Names = (place: number, part: string | null) => { readonly key: string | null; readonly names: string | null };

/** Reads in a document the key of each of its rows, and the source's identifiers of whom they name. */
async function namesIn(
  state: State,
  ctx: CallContext,
  one: C.Followed,
  address: string,
  document: string,
): Promise<Names> {
  const none: Names = () => ({ key: null, names: null });
  const read = await whileReadable(async (): Promise<Names> => {
    if (one.reads.of !== "body") {
      const register = await registerOf(state, ctx, document, address);
      return register.ok ? (place) => ({ key: register.reading.rows[place]?.entryId ?? null, names: null }) : none;
    }
    const page = await recordsOf(state, ctx, address, document);
    if (!page.ok) return none;
    const rows = new Map(page.reading.rows.map((row) => [row.source, row]));
    return (place, part) => {
      const row = rows.get(place);
      if (row === undefined) return { key: null, names: null };
      const whom =
        part === "mover" || part === "seconder"
          ? (row.facts[part] as { readonly PersonId?: number } | null)?.PersonId
          : part === "seat"
            ? row.ids.OfficeRecordId
            : row.ids.PersonId;
      return { key: row.key, names: whom === null || whom === undefined ? null : String(whom) };
    };
  });
  return read === "later" ? none : read;
}

// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
export async function leftOutRun(state: State, ctx: CallContext, { follow, after, limit }: LeftAsked) {
  const one = followedSeen(state, ctx, follow);
  if (one === null) return refuse("follow_unknown");
  if (!handsOn(one)) return refuse("not_of_that_kind");
  const list = `left_out\n${follow}`;
  const from = placeAfter(state, list, after);
  if (!from.ok) return from;
  const last = lastWhole(state.rows(lastWholeOf(follow)));
  const [document, place, part] =
    from.value === null ? ["", -1, ""] : (JSON.parse(from.value) as [string, number, string]);
  const most = limitOf(limit, OPERATIONS_PAGE_MAX);
  const rows: Row[] = [];
  const sees = new Map<string, boolean>();
  for (const row of state.rows(
    sql`SELECT document, coalesce(place, -1) AS place, coalesce(part, '') AS part, why FROM ${LEFT_OUT}
        WHERE followed = ${follow} AND reading = ${last}
        AND (${from.value} IS NULL OR (document, coalesce(place, -1), coalesce(part, '')) > (${document}, ${place}, ${part}))
        ORDER BY document, coalesce(place, -1), coalesce(part, ''), n`,
  )) {
    const of = String(row.document);
    const isSeen = sees.get(of) ?? heldAndVisible(state.given.record, ctx, of as Id<string>).ok;
    sees.set(of, isSeen);
    if (isSeen) rows.push(row);
    if (rows.length > most) break;
  }
  const page = rows.slice(0, most);
  const names = new Map<string, Names>();
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  const keptIn = keptFrom(state.given.text, ctx);
  let isLeftOut = false;
  for (const of of new Set(page.map((row) => String(row.document)))) {
    if (keptIn(of) !== null) {
      isLeftOut = true;
      continue;
    }
    const [at] = state.rows(
      sql`SELECT a.address FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.followed = ${follow} AND l.document = ${of} ORDER BY l.at DESC, l.n DESC LIMIT 1`,
    );
    names.set(of, await namesIn(state, ctx, one, String(at?.address ?? ""), of));
  }
  const items: C.RowLeftOut[] = page.map((row) => {
    const told = names.get(String(row.document))?.(Number(row.place), String(row.part) || null);
    const why = String(row.why) as C.LeftOut;
    return {
      document: String(row.document) as C.RowLeftOut["document"],
      key: told?.key ?? null,
      names: why === "nobody_registered" ? (told?.names ?? null) : null,
      why,
    };
  });
  const end = page.at(-1);
  const next =
    rows.length > most && end !== undefined
      ? positionAt(state, list, JSON.stringify([end.document, end.place, end.part]))
      : null;
  const said = { items, next, paused: pauseNow(state) };
  return accept(isLeftOut ? { ...said, membersOnly: true as const } : said);
}
