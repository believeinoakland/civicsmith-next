// A body's records: what its lists give, which of them a reading asks for and when it has asked for all, how far it has
// come, and how two versions of a page of them differ.
import {
  type LegistarEndpoint,
  type LegistarReading,
  type LegistarRow,
  MAX_REGISTER_BYTES,
  readLegistar,
  readLegistarAddress,
} from "@civicsmith/found-readers-civic";
import type { RowChanged } from "@civicsmith/found-row-changes";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { addressKey } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { bytesOf, markupOf, over, type Unread, unread } from "./files.ts";
import type { LookKept } from "./looks.ts";
import { jurisdictionOf, runIn, type State } from "./state.ts";
import { LOST } from "./states.ts";
import { addressesOf, formOf } from "./subjects.ts";
import { ADDRESS, LOOK, READING, RECORD } from "./tables.ts";
import { addressRow } from "./turns.ts";
import { atOf, msOf } from "./values.ts";

// ---- a page of records ----

/** Reads a page of a body's records, or says why none is read of it: an error page served in its place holds none. */
export async function recordsOf(
  state: State,
  ctx: CallContext,
  address: string,
  document: string,
): Promise<{ readonly ok: true; readonly reading: LegistarReading } | Unread> {
  const read = await bytesOf(state, ctx, document, MAX_REGISTER_BYTES);
  if (!read.ok) return read;
  const reading = readLegistar({ locator: address, text: read.bytes }, jurisdictionOf(state));
  if (reading.ok) return { ok: true, reading };
  return "size" in reading
    ? over(reading.size, reading.limit)
    : unread(reading.code === "record_mismatch" ? "not_the_same_list" : "no_rows");
}

/** What an address of a body's asks for: a list, or one record. */
type Page = { readonly endpoint: LegistarEndpoint; readonly isList: boolean };
export function pageOf(address: string): Page | null {
  const read = readLegistarAddress(address);
  return read.ok ? { endpoint: read.endpoint, isList: read.record === null } : null;
}

const isSaid = (value: unknown): boolean => value !== null && value !== undefined && value !== "";
/** Whether something was moved, decided or filed on an item, without which it has no votes to ask for. */
const hasVotes = ({ facts }: LegistarRow): boolean =>
  ["action", "passed", "mover", "seconder", "MatterId", "MatterFile"].some((field) => isSaid(facts[field]));

/** What a list's row gives to be read by itself, and at which address. */
const GIVES: Partial<
  Record<
    LegistarEndpoint,
    { readonly id: string; readonly at: (id: number) => string; readonly if?: (row: LegistarRow) => boolean }
  >
> = {
  events: { id: "EventId", at: (id) => `events/${id}/eventitems` },
  eventitems: { id: "EventItemId", at: (id) => `eventitems/${id}/votes`, if: hasVotes },
  matters: { id: "MatterId", at: (id) => `matters/${id}` },
};

/** Reads what a new version of a list gives, and answers what writes it in the transaction that judges the look; `null`
 *  where it gives nothing. A list emptied takes nothing away, since an outage looks the same; and a record read since the
 *  list was asked is no older than what that says. */
export async function takeRecords(
  state: State,
  ctx: CallContext,
  one: C.Followed,
  look: LookKept,
  document: string,
): Promise<((tx: Transaction) => void) | null> {
  const { address } = look.look;
  const page = pageOf(address);
  const gives = page === null ? undefined : GIVES[page.endpoint];
  if (page === null || !page.isList) return null;
  const read = await recordsOf(state, ctx, address, document);
  if (!read.ok || read.reading.rows.length === 0) return null;
  const { rows, client, page: placed } = read.reading;
  const { followed } = one;
  const list = formOf(one, address);
  const raw = gives === undefined ? [] : await saidOf(state, ctx, document);
  return (tx) => {
    const [asked] = runIn(tx, sql`SELECT role FROM ${ADDRESS} WHERE n = ${look.address}`);
    const role = asked?.role === "record" ? "record" : "named";
    const next = placed?.next == null ? null : addressRow(tx, one, placed.next, role);
    runIn(tx, sql`UPDATE ${ADDRESS} SET next = ${next} WHERE n = ${look.address}`);
    if (gives === undefined) return;
    // An item's day is its meeting's, which the list of meetings states.
    const [meeting] = runIn(
      tx,
      sql`SELECT e.day FROM ${ADDRESS} a JOIN ${RECORD} e ON e.address = a.n WHERE a.followed = ${followed} AND a.form = ${list} AND e.kind = 'event'`,
    );
    const keys: number[] = [];
    for (const row of rows) {
      const key = Number(row.ids[gives.id]);
      if (gives.if?.(row) === false) continue;
      keys.push(key);
      const day =
        row.kind === "event" ? String(row.facts.date ?? "") || null : ((meeting?.day ?? null) as string | null);
      const at = addressRow(tx, one, `https://webapi.legistar.com/v1/${client}/${gives.at(key)}`, "record");
      runIn(
        tx,
        sql`INSERT INTO ${RECORD} (followed, kind, key, list, said, day, document, address) VALUES (${followed}, ${row.kind}, ${key}, ${list}, ${raw[row.source] ?? ""}, ${day}, ${document}, ${at})
            ON CONFLICT (followed, kind, key) DO UPDATE SET list = excluded.list, day = excluded.day, document = excluded.document, address = excluded.address,
            read_at = CASE WHEN said = excluded.said OR read_at >= ${look.look.at} THEN read_at END, said = excluded.said`,
      );
      if (row.kind === "event")
        runIn(
          tx,
          sql`UPDATE ${RECORD} SET day = ${day} WHERE followed = ${followed} AND kind = 'event_item' AND day IS NOT ${day}
              AND list = (SELECT form FROM ${ADDRESS} WHERE n = ${at})`,
        );
    }
    // What this page gave in any version before and gives no longer is asked for no longer.
    runIn(
      tx,
      sql`DELETE FROM ${RECORD} WHERE followed = ${followed} AND list = ${list} AND document IN (SELECT document FROM ${LOOK} WHERE address = ${look.address} AND document IS NOT NULL)
          AND key NOT IN (SELECT value FROM json_each(${JSON.stringify(keys)}))`,
    );
  };
}
/** The digest of what a list says of each of its rows, all it says, so that a record is read again whenever it says
 *  otherwise. */
async function saidOf(state: State, ctx: CallContext, document: string): Promise<readonly string[]> {
  const read = await markupOf(state, ctx, document, MAX_REGISTER_BYTES);
  if (!read.ok) return [];
  return (JSON.parse(read.text) as readonly unknown[]).map((row) => sha256(JSON.stringify(row)));
}

// ---- what a reading has still to ask ----

/** How long a record that says nothing new is taken as it was read, and for how long after a meeting its records are read
 *  each time. */
// canon:e7asd4 — How a follow's reads are taken and handed on
const TAKEN_FOR = 30 * 24 * 3_600_000;

/** What a body's reading does next: asks an address; nothing until what it asked is judged, or until an instant; or it
 *  has asked for everything. */
export type BodyNext =
  | { readonly does: "asks"; readonly address: string; readonly role: "named" | "record" }
  | { readonly does: "waits"; readonly until: Instant | null }
  | { readonly does: "ends" };

/** The most captures that a body's reading waits for at once: a person opens the next record once the last has come. */
// canon:padczr — Fetches keep no faster than a person's own pace per host, as a courtesy, and learn another party's capacity only by being refused
const OPEN_MOST = 5;

export function bodyNext(state: State, one: C.Followed, reading: string): BodyNext {
  const named = addressesOf(state, one.reads);
  const [held] = state.rows(sql`SELECT began FROM ${READING} WHERE reading = ${reading}`);
  if (typeof named === "string" || held === undefined) return { does: "waits", until: null };
  const looks = state.rows(
    sql`SELECT a.address, l.state, l.came, l.found, l.request FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.reading = ${reading}
        AND (a.role <> 'record' OR l.state <> 'judged' OR l.came = 'held_back') AND l.request IS NOT ${LOST}`,
  );
  // One that began in a call cut off before it knew what came of it is asked again, as is one whose capture was lost.
  const begun = looks.filter((row) => row.state !== "asked" || row.request !== null);
  // What the team's own pacing held back outright is asked again too, once that is over.
  const isHeldBack = (row: Row): boolean => row.state === "judged" && row.came === "held_back";
  const until = begun
    .filter(isHeldBack)
    .map((row) => String((JSON.parse(String(row.found)) as { readonly until?: string }).until ?? ""))
    .filter((each) => each > state.now())
    .sort()
    .at(-1);
  if (until !== undefined) return { does: "waits", until: until as Instant };
  const asked = new Set(begun.filter((row) => !isHeldBack(row)).map((row) => addressKey(String(row.address))));
  const address = named.find((each) => !asked.has(addressKey(each)));
  if (address !== undefined) return { does: "asks", address, role: "named" };
  const open = begun.filter((row) => row.state === "asked");
  if (open.length >= OPEN_MOST || open.some((row) => row.came === "held_back")) return { does: "waits", until: null };
  const [more] = unasked(state, one.followed, reading, String(held.began) as Instant, 1);
  if (more !== undefined)
    return { does: "asks", address: String(more.address), role: more.role === "record" ? "record" : "named" };
  return begun.some((row) => row.state !== "judged") ? { does: "waits", until: null } : { does: "ends" };
}

/** What is left to ask of a reading's further pages and records, the latest meeting first and matters last. A record is
 *  read again where its list says otherwise than when it was last read, where its meeting is recent or to come, and else
 *  once in a while. */
// canon:e7asd4 — How a follow's reads are taken and handed on
function unasked(state: State, followed: string, reading: string, began: Instant, limit: number): readonly Row[] {
  const { recent, old } = since(began);
  const pages = state.rows(
    sql`SELECT b.address, b.role FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address JOIN ${ADDRESS} b ON b.n = a.next
        WHERE l.reading = ${reading} AND l.state = 'judged' AND l.came IN ('first', 'unchanged', 'changed')
        AND NOT EXISTS (SELECT 1 FROM ${LOOK} d WHERE d.reading = ${reading} AND d.address = b.n AND (d.state <> 'asked' OR d.request IS NOT NULL) AND NOT (d.state = 'judged' AND d.came = 'held_back') AND d.request IS NOT ${LOST})
        ORDER BY b.n LIMIT ${limit}`,
  );
  if (pages.length >= limit) return pages;
  const records = state.rows(
    sql`SELECT a.address, a.role FROM ${RECORD} r JOIN ${ADDRESS} a ON a.n = r.address
        WHERE r.followed = ${followed} AND (r.read_at IS NULL OR (r.read_at < ${began} AND (r.day >= ${recent} OR r.read_at < ${old})))
        AND NOT EXISTS (SELECT 1 FROM ${LOOK} d WHERE d.reading = ${reading} AND d.address = r.address AND (d.state <> 'asked' OR d.request IS NOT NULL) AND NOT (d.state = 'judged' AND d.came = 'held_back') AND d.request IS NOT ${LOST})
        AND (EXISTS (SELECT 1 FROM ${ADDRESS} x WHERE x.followed = ${followed} AND x.form = r.list AND x.role = 'named')
          OR EXISTS (SELECT 1 FROM ${ADDRESS} y JOIN ${RECORD} e ON e.address = y.n JOIN ${ADDRESS} x ON x.followed = ${followed} AND x.form = e.list AND x.role = 'named'
                     WHERE y.followed = ${followed} AND y.form = r.list AND e.kind = 'event'))
        ORDER BY r.kind = 'matter', r.day DESC, r.n LIMIT ${limit}`,
  );
  return [...pages, ...records];
}
const since = (began: Instant) => {
  const old = atOf(msOf(began) - TAKEN_FOR);
  return { old, recent: old.slice(0, 10) };
};

/** Notes that a record was read, by the look just judged, unless it was looked at again since. */
export const recordRead = (tx: Transaction, look: LookKept): void =>
  void runIn(
    tx,
    sql`UPDATE ${RECORD} SET read_at = ${look.look.at} WHERE followed = ${look.followed} AND address = ${look.address}
        AND NOT EXISTS (SELECT 1 FROM ${LOOK} l WHERE l.address = ${look.address} AND (l.at, l.n) > (${look.look.at}, ${look.n}))`,
  );

// ---- how far a reading has come ----

/** Whether each page of a body's lists, and each record that they give now, was read: what makes its reading whole. */
export function isBodyWhole(state: State, one: C.Followed, reading: string): boolean {
  const lists = listsOf(state, one, reading);
  return lists.every(({ isRead }) => isRead) && meetings(state, one.followed, reading, () => true).unread === 0;
}

/** The lists that a body is read at now, each with whether every page of it was read by a reading. */
function listsOf(state: State, one: C.Followed, reading: string) {
  const named = addressesOf(state, one.reads);
  if (typeof named === "string") return [{ endpoint: null, isRead: false, isAsked: false }];
  const pages = state.rows(
    sql`SELECT a.n, a.address, a.form, a.next, l.state, l.came, l.route FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.reading = ${reading} AND a.role = 'named' ORDER BY l.n`,
  );
  const byRow = new Map(pages.map((row) => [Number(row.n), row]));
  return named.map((address) => {
    const endpoint = pageOf(address)?.endpoint ?? null;
    // One that was held back or lost was asked again.
    let page = pages.findLast((row) => addressKey(String(row.address)) === addressKey(address));
    for (let i = 0; ; i += 1) {
      if (page?.state !== "judged") return { endpoint, isRead: false, isAsked: false };
      if (!isReadAs(page)) return { endpoint, isRead: false, isAsked: true };
      if (page.next === null || i > pages.length) return { endpoint, isRead: true, isAsked: true };
      page = byRow.get(Number(page.next));
    }
  });
}
/** Whether a judged look read its page: what came may be read, or the source said that it is gone. */
const isReadAs = ({ came, route }: Row): boolean =>
  came === "removed" || (route !== "archive" && (came === "first" || came === "unchanged" || came === "changed"));

/** The records that a body's lists give now, by what the call sees of their lists: how many meetings, how many of them
 *  were read with their items' votes, and whether anything of a kind was not read, or is still to be asked. */
function meetings(state: State, followed: string, reading: string, sees: (document: string) => boolean) {
  const [held] = state.rows(sql`SELECT began FROM ${READING} WHERE reading = ${reading}`);
  const began = String(held?.began ?? "") as Instant;
  const { recent, old } = since(began);
  const rows = state.rows(
    sql`WITH given AS (
          SELECT r.kind, r.key, r.document, r.list, a.form AS form,
            (r.read_at IS NULL OR (r.read_at < ${began} AND (r.day >= ${recent} OR r.read_at < ${old}))) AS stale,
            EXISTS (SELECT 1 FROM ${LOOK} d WHERE d.reading = ${reading} AND d.address = r.address AND d.state = 'judged' AND d.came <> 'held_back' AND d.request IS NOT ${LOST}) AS asked
          FROM ${RECORD} r JOIN ${ADDRESS} a ON a.n = r.address WHERE r.followed = ${followed}),
        lists AS (SELECT DISTINCT form FROM ${ADDRESS} WHERE followed = ${followed} AND role = 'named'),
        events AS (SELECT * FROM given WHERE kind = 'event' AND list IN (SELECT form FROM lists)),
        items AS (SELECT list, sum(stale) AS stale, sum(stale AND NOT asked) AS open FROM given WHERE kind = 'event_item' GROUP BY list)
        SELECT 'event' AS kind, e.document, count(*) AS listed, sum(e.stale OR coalesce(i.stale, 0) > 0) AS stale, sum((e.stale AND NOT e.asked) OR coalesce(i.open, 0) > 0) AS open
          FROM events e LEFT JOIN items i ON i.list = e.form GROUP BY e.document
        UNION ALL
        SELECT 'matter', document, count(*), sum(stale), sum(stale AND NOT asked) FROM given WHERE kind = 'matter' AND list IN (SELECT form FROM lists) GROUP BY document`,
  );
  const seen = rows.filter((row) => sees(String(row.document)));
  const sum = (field: string, kind: string | null = null): number =>
    seen.reduce((all, row) => (kind === null || row.kind === kind ? all + Number(row[field]) : all), 0);
  return {
    listed: sum("listed", "event"),
    read: sum("listed", "event") - sum("stale", "event"),
    unread: sum("stale"),
    openMeetings: sum("open", "event") > 0,
    openMatters: sum("open", "matter") > 0,
  };
}

/** How far a body's reading has come, for a call: worked out from what its lists give and what was read of it, and kept
 *  nowhere. */
// canon:m3nb22 — A count is a disclosure
export function progressOf(
  state: State,
  one: C.Followed,
  sees: (document: string) => boolean,
  held: { readonly reading: string; readonly state: string; readonly whole: boolean },
): C.BodyProgress {
  const { listed, read, openMeetings, openMatters } = meetings(state, one.followed, held.reading, sees);
  const lists = listsOf(state, one, held.reading);
  const isOpen = (endpoint: LegistarEndpoint): boolean =>
    lists.some((list) => (list.endpoint === endpoint || list.endpoint === null) && !list.isAsked);
  const isOver = held.state === "waiting" || held.state === "settled";
  const at = isOver
    ? "done"
    : isOpen("events") || openMeetings
      ? "meetings"
      : isOpen("matters") || openMatters
        ? "matters"
        : isOpen("officerecords")
          ? "seats"
          : "done";
  const more = lists.some(({ endpoint, isRead }) => (endpoint === "events" || endpoint === null) && !isRead);
  return { at, read, listed, more, whole: held.whole };
}

// ---- how two versions of a page differ ----

/** Whether a page does no more than list records that are each read at an address of their own. The list of seats states
 *  the seats themselves. */
const isMereList = ({ endpoint, isList }: Page): boolean => isList && (endpoint === "events" || endpoint === "matters");

/** The fields of a matter's enactment that may change by its normal business no longer: its number and its date, and its
 *  status once it has either. */
const ENACTMENT = ["enactment_number", "enactment_date"] as const;

/** How the change between two versions of a page of records is judged, by the rows that differ, field by field; `null`
 *  where none does. A field that was empty is only added to. */
// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:e7asd4 — How a follow's reads are taken and handed on
export function judgeRecords(
  address: string,
  before: LegistarReading,
  changed: readonly RowChanged[],
): C.FollowJudged | null {
  if (changed.length === 0) return null;
  const page = pageOf(address);
  const isUntold = changed.some(({ became }) => became === "undetermined");
  if (page !== null && isMereList(page)) return isUntold ? "undetermined" : "routine";
  const isMatter = page?.endpoint === "matters";
  const wasEnacted = isMatter && before.rows.some(({ facts }) => ENACTMENT.some((field) => isSaid(facts[field])));
  const counted = new Set<string>([...ENACTMENT, ...(wasEnacted ? ["status"] : [])]);
  const isChanged = changed.some(
    ({ became, fields }) =>
      became === "removed" ||
      (became === "changed" && fields.some(({ field, was }) => isSaid(was) && (!isMatter || counted.has(field)))),
  );
  return isChanged ? "changed" : isUntold ? "undetermined" : "routine";
}
