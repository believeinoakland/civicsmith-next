// A body's records as its legislative system's Web API serves them: what each page leads to next, whether two readings
// of a page differ by more than the source's normal business, and how far a reading of a body has come.

import { compareLegistar, type LegistarReading, type LegistarRow, readLegistar } from "@civicsmith/found-readers-civic";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { BodyProgress, FollowJudged, FollowPeriod } from "../contract.ts";
import { bytesOf } from "./bytes.ts";
import { jurisdictionOf } from "./court.ts";
import {
  bodyAt,
  itemsAddress,
  matterAddress,
  mattersAddress,
  meetingsAddress,
  seatsAddress,
  votesAddress,
} from "./legislative.ts";
import { type FollowingState, runIn } from "./state.ts";
import { READING, SEEN, STEP } from "./tables.ts";
import { decoderOf } from "./text.ts";
import { DAY, isSet, json, jsonOrNull, writtenOrNull } from "./values.ts";

/** What an address of a reading holds: a body's lists of meetings, of a meeting's items, of an item's votes, of its
 *  matters and of its seats, one matter's own record; or the one thing of any other subject. */
export type What = "meetings" | "items" | "votes" | "matters" | "matter" | "seats" | "page" | "listing";

/** What an address was found by, in the source's own identifiers: the meeting with its day, the item or the matter; and
 *  the digest of the record it hangs on, kept once it is read. */
export type Ref = {
  readonly meeting?: number;
  readonly item?: number;
  /** The day of the meeting. */
  readonly day?: string;
  readonly record?: string;
  readonly digest?: string;
};

/** An address a reading asks for. */
export type Step = { readonly what: What; readonly ref: Ref | null; readonly address: string };

/** The first addresses of a reading of a body, or `null` where its records can no longer be asked for. */
// canon:v4vvtc — What is followed, and how each is read
export function firstSteps(
  state: FollowingState,
  ctx: CallContext,
  body: string,
  period: FollowPeriod,
): readonly Step[] | null {
  const at = bodyAt(state, ctx, body);
  if (at === null) return null;
  return [
    { what: "meetings", ref: null, address: meetingsAddress(at, period) },
    { what: "matters", ref: null, address: mattersAddress(at, period) },
    { what: "seats", ref: null, address: seatsAddress(at) },
  ];
}

/** The largest page of a body's records that is read. */
const PAGE_BYTES = 32 * 1024 * 1024;

/** One page read: its rows, and each row as the source wrote it, by its place. */
export type Page = { readonly reading: LegistarReading; readonly digests: readonly string[] };

/** Reads a page of a body's records, `null` where it is none. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
export async function pageIn(
  state: FollowingState,
  ctx: CallContext,
  document: string,
  address: string,
): Promise<Page | "over_limit" | "not_readable" | null> {
  const bytes = await bytesOf(state, ctx, document, PAGE_BYTES);
  if (typeof bytes === "string") return bytes;
  const text = decoderOf().decode(bytes);
  const reading = readLegistar({ locator: address, text, at: state.instant() }, jurisdictionOf(state));
  if (!reading.ok) return reading.code === "over_limit" ? "over_limit" : null;
  const entries = JSON.parse(text) as JsonValue;
  const digests = (Array.isArray(entries) ? entries : [entries]).map((entry) => String(sha256(canonicalJson(entry))));
  return { reading, digests };
}

// ---- what a page leads to ----

/** How long after what hangs on a record was read it is asked for again, though the record reads as it did. */
const ANEW = 30 * DAY;

/** What a page leads to: the addresses to ask next, and how many meetings it lists, with how many of those were read
 *  already and are not asked for again. */
export type Leads = {
  readonly steps: readonly Step[];
  readonly listed: number;
  readonly settled: number;
  /** Whether the list goes on in another page, which then stands for the record it hangs on. */
  readonly goesOn: boolean;
};

const numberIn = (row: LegistarRow, id: string): number | null => {
  const value = row.ids[id];
  return typeof value === "number" ? value : null;
};

/** Whether an item of a meeting is one that something was decided on, so that it may have votes. */
const mayHaveVotes = ({ facts }: LegistarRow): boolean =>
  ["passed", "action", "mover", "seconder", "MatterId"].some((name) => facts[name] !== null && facts[name] !== "");

/** What a page of a body's records leads to. What hangs on a record is asked for where the record reads otherwise than
 *  when it was last read, where it is of a meeting of the last thirty days or one to come, and else once in thirty. */
export function leadsOf(
  state: FollowingState,
  ctx: CallContext,
  followed: string,
  body: string,
  { reading, digests }: Page,
  { ref }: Pick<Step, "ref">,
): Leads {
  const at = bodyAt(state, ctx, body);
  const now = state.now();
  const seen = (record: string, digest: string): boolean => {
    const row = state.row(
      sql`SELECT digest, asked_ms FROM ${SEEN} WHERE followed = ${followed} AND record = ${record}`,
    );
    return row !== null && row.digest === digest && now - Number(row.asked_ms) < ANEW;
  };
  const steps: Step[] = [];
  let settled = 0;
  for (const row of at === null ? [] : reading.rows) {
    const digest = digests[row.source] ?? "";
    const where = at as NonNullable<typeof at>;
    if (reading.endpoint === "events") {
      const meeting = numberIn(row, "EventId");
      if (meeting === null) continue;
      const day = String(row.facts.date);
      const isRecent = !(Date.parse(day) < now - ANEW);
      if (!isRecent && seen(row.key, digest)) settled += 1;
      else
        steps.push({
          what: "items",
          ref: { meeting, day, record: row.key, digest },
          address: itemsAddress(where, meeting),
        });
    } else if (reading.endpoint === "eventitems") {
      const [meeting, item] = [numberIn(row, "EventId") ?? ref?.meeting, numberIn(row, "EventItemId")];
      if (item === null || meeting === undefined || !mayHaveVotes(row) || seen(row.key, digest)) continue;
      const day = ref?.day === undefined ? {} : { day: ref.day };
      steps.push({
        what: "votes",
        ref: { meeting, item, ...day, record: row.key, digest },
        address: votesAddress(where, item),
      });
    } else if (reading.endpoint === "matters" && reading.record === null) {
      const matter = numberIn(row, "MatterId");
      const enacted = String(sha256(canonicalJson(enactmentOf(row))));
      if (matter === null || seen(row.key, enacted)) continue;
      steps.push({ what: "matter", ref: { record: row.key, digest: enacted }, address: matterAddress(where, matter) });
    }
  }
  const next = reading.page?.next ?? null;
  const more: Step[] =
    next === null ? [] : [{ what: WHAT[reading.endpoint] ?? "page", ref: ref ?? null, address: next }];
  const listed = reading.endpoint === "events" ? reading.rows.length : 0;
  return { steps: [...more, ...steps], listed, settled, goesOn: next !== null };
}

const WHAT: Partial<Record<LegistarReading["endpoint"], What>> = {
  events: "meetings",
  eventitems: "items",
  votes: "votes",
  matters: "matters",
  officerecords: "seats",
};

const EMPTY: readonly unknown[] = [null, undefined, ""];

/** The enactment a matter's record states: the only part of it whose change is told. The source gives a matter one
 *  status, which is its enactment's once it states one; until then it moves with the matter's normal business. */
// canon:e7asd4 — How a follow's reads are taken and handed on
const enactmentOf = ({ facts }: LegistarRow): JsonValue => {
  const [number, date] = [facts.enactment_number ?? null, facts.enactment_date ?? null];
  const isEnacted = [number, date].some((one) => !EMPTY.includes(one));
  return { number, date, status: isEnacted ? (facts.status ?? null) : null };
};

/** Notes that what hangs on a record was read, as the record then stood. */
export function noteSeen(tx: Transaction, followed: string, now: number, ref: Ref | null): void {
  if (ref?.record === undefined || ref.digest === undefined) return;
  runIn(
    tx,
    sql`INSERT INTO ${SEEN} (followed, record, digest, asked_ms) VALUES (${followed}, ${ref.record}, ${ref.digest}, ${now}) ON CONFLICT (followed, record) DO UPDATE SET digest = excluded.digest, asked_ms = excluded.asked_ms`,
  );
}

/** Adds addresses to a reading, those it asks for already left as they are. */
export function addSteps(
  tx: Transaction,
  followed: string,
  reading: number,
  steps: readonly (Step & { readonly key: string })[],
): void {
  const [last] = runIn(tx, sql`SELECT COALESCE(MAX(place), 0) AS place FROM ${STEP} WHERE reading = ${reading}`);
  let place = Number(last?.place);
  for (const { what, ref, address, key } of steps) {
    place += 1;
    runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${STEP} (reading, place, followed, what, ref, address, address_key, state) VALUES (${reading}, ${place}, ${followed}, ${what}, ${writtenOrNull(ref)}, ${address}, ${key}, 'todo')`,
    );
  }
}

// ---- judging a change ----

/** How two readings of one page of a body's records differ. A field filled in that was empty, and a row added, are the
 *  source's normal business; of a matter only its enactment counts; and a list of matters says nothing of its own. */
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:k96jgc — Following watches and captures, and never says what a change means
export function judgePages(before: LegistarReading, now: LegistarReading): FollowJudged {
  if (now.endpoint === "matters" && now.record === null) return "routine";
  if (now.endpoint === "matters") {
    const [was, is] = [before.rows[0], now.rows[0]].map((row) =>
      row === undefined ? null : (enactmentOf(row) as Record<string, JsonValue>),
    );
    if (was == null || is == null) return "undetermined";
    return Object.keys(is).some((name) => was[name] !== is[name] && !EMPTY.includes(was[name])) ? "changed" : "routine";
  }
  const compared = compareLegistar(before, now);
  // One of the two holds no rows: a list that was filled is normal business, and one that was emptied can't be told
  // from a failed read.
  if (!compared.ok) return compared.code === "reading_empty" && before.rows.length === 0 ? "routine" : "undetermined";
  const isNormal = ({ change, field, was }: (typeof compared.changes)[number]): boolean => {
    if (["item_added", "scheduled", "possibly_delisted"].includes(change)) return true;
    return change !== "delisted" && field !== null && EMPTY.includes(was);
  };
  return compared.changes.every(isNormal) ? "routine" : "changed";
}

// ---- how far a reading has come ----

const PHASES: readonly { readonly at: "meetings" | "matters" | "seats"; readonly whats: readonly What[] }[] = [
  { at: "meetings", whats: ["meetings", "items", "votes"] },
  { at: "matters", whats: ["matters", "matter"] },
  { at: "seats", whats: ["seats"] },
];

/** The order in which a reading asks for its addresses: a body's meetings first, then its matters, then its seats. */
export const phaseOf = (what: unknown): number =>
  Math.max(
    0,
    PHASES.findIndex(({ whats }) => whats.includes(String(what) as What)),
  );

/** The counts a page of meetings was found to hold, kept with its address. */
export type Meetings = { readonly listed: number; readonly settled: number };

// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export function progressOf(state: FollowingState, followed: string): BodyProgress | null {
  const reading = state.row(
    sql`SELECT * FROM ${READING} WHERE followed = ${followed} AND because <> 'member_gave' ORDER BY reading DESC LIMIT 1`,
  );
  if (reading === null) return null;
  const steps = state.rows(sql`SELECT what, ref, state FROM ${STEP} WHERE reading = ${Number(reading.reading)}`);
  const isOver = (step: Row) => step.state === "read" || step.state === "failed";
  let [listed, read] = [0, 0];
  for (const { what, ref, state: stands } of steps) {
    const counts = what === "meetings" ? jsonOrNull<Partial<Meetings>>(ref) : null;
    listed += counts?.listed ?? 0;
    read += counts?.settled ?? 0;
    if (what === "items" && stands === "read" && json<Ref>(ref).record !== undefined) read += 1;
  }
  const phase = PHASES.find(({ whats }) =>
    steps.some((step) => whats.includes(String(step.what) as What) && !isOver(step)),
  );
  return {
    at: phase === undefined || isSet(reading.cut) ? "done" : phase.at,
    read,
    listed,
    more: steps.some((step) => step.what === "meetings" && !isOver(step)),
    whole: isSet(reading.whole),
  };
}
