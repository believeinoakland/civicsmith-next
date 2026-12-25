// The readings and the looks as they are told: every figure is of the looks the call may see, so that nothing in them
// tells of a document it may not.
import type { InformationId } from "@civicsmith/intake-capture";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { PositionMalformed } from "@civicsmith/slice-standing-acts";
import type {
  Follow,
  FollowingPage,
  FollowLook,
  FollowReading,
  FollowReadingId,
  FollowUnknown,
  FollowWrote,
  HandedOn,
  NotOfThatKind,
  ReadingUnknown,
  RowCounts,
  RowLeftOut,
  RowsUnread,
} from "../contract.ts";
import { foundOf, instantIn, looksBefore, reachOf, wasReached } from "./counting.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { handsOn } from "./settling.ts";
import { seenFollowed, seesDocument } from "./sight.ts";
import type { FollowingState } from "./state.ts";
import { HANDED, LEFT_OUT, LOOK, READING } from "./tables.ts";
import { isSet, jsonOrNull, pageOf, textOrNull } from "./values.ts";

type Counted = RowCounts | { readonly why: RowsUnread };

/** Whether the call may see every document a look names. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export function seesLook(state: FollowingState, ctx: CallContext, look: Row): boolean {
  const [before, document] = [textOrNull(look.before), textOrNull(look.document)];
  if (before !== null && !seesDocument(state, ctx, before)) return false;
  return document === null || document === before || seesDocument(state, ctx, document);
}

export const lookOf = (look: Row): FollowLook => ({
  at: instantIn(look.at),
  as: String(look.as_member) as Actor,
  because: String(look.because) as FollowLook["because"],
  address: String(look.address),
  movedTo: textOrNull(look.moved_to),
  route: textOrNull<NonNullable<FollowLook["route"]>>(look.route),
  found: foundOf(look),
  before: textOrNull(look.before) as InformationId | null,
  document: textOrNull(look.document) as InformationId | null,
  isNew: isSet(look.is_new),
  wrote: textOrNull<FollowWrote>(look.wrote),
});

/** What the rows of a reading's looks show together: their counts, or else why one has none. */
function rowsOf(looks: readonly Row[]): FollowReading["rows"] {
  const all = looks.map(({ counted }) => jsonOrNull<Counted>(counted)).filter((one) => one !== null);
  if (all.length === 0) return null;
  const why = all.find((one) => "why" in one);
  if (why !== undefined) return why;
  const counts = { added: 0, removed: 0, changed: 0, undetermined: 0 };
  for (const one of all as RowCounts[])
    for (const name of Object.keys(counts) as (keyof RowCounts)[]) counts[name] += one[name];
  return counts;
}

/** What a reading handed on, of the documents the call may see. */
function handedBy(state: FollowingState, ctx: CallContext, row: Row, reading: Row): HandedOn | null {
  if (!handsOn(row) || reading.settled === null) return null;
  const number = Number(reading.reading);
  const total = { written: 0, moved: 0, lines: 0, leftOut: 0 };
  for (const one of state.rows(sql`SELECT * FROM ${HANDED} WHERE reading = ${number}`)) {
    if (!seesDocument(state, ctx, String(one.document))) continue;
    total.written += Number(one.written);
    total.moved += Number(one.moved);
    total.lines += Number(one.lines);
    total.leftOut += Number(one.left_out);
  }
  return total;
}

/** A reading as the call is told it, or `null` where it may see none of its looks. One that has made no look yet names
 *  no document, and is told as it stands. */
// canon:m3nb22 — A count is a disclosure
export function readingOf(state: FollowingState, ctx: CallContext, row: Row, reading: Row): FollowReading | null {
  const made = state.rows(sql`SELECT * FROM ${LOOK} WHERE reading = ${Number(reading.reading)} ORDER BY look`);
  const looks = made.filter((look) => seesLook(state, ctx, look));
  if (looks.length === 0 && made.length > 0) return null;
  const found = new Set(looks.filter((look) => isSet(look.is_new)).map(({ address_key }) => address_key));
  return {
    reading: String(reading.id) as FollowReadingId,
    began: instantIn(reading.began),
    settled: textOrNull(reading.settled) as FollowReading["settled"],
    as: String(reading.as_member) as Actor,
    because: String(reading.because) as FollowReading["because"],
    whole: isSet(reading.whole),
    asked: new Set(looks.map(({ address_key }) => address_key)).size,
    brought: found.size,
    rows: rowsOf(looks),
    handed: handedBy(state, ctx, row, reading),
  };
}

/** How many readings are read from storage at a time. */
const BATCH = 50;

/** The readings of something followed, newest first, from before the one given. */
export function* readingsBefore(state: FollowingState, followed: string, before: number): Generator<Row> {
  for (let from = before; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${READING} WHERE followed = ${followed} AND reading < ${from} ORDER BY reading DESC LIMIT ${BATCH}`,
    );
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined || rows.length < BATCH) return;
    from = Number(last.reading);
  }
}

/** The last reading the call may be told of. */
export function lastReading(state: FollowingState, ctx: CallContext, row: Row): FollowReading | null {
  for (const reading of readingsBefore(state, String(row.followed), Number.MAX_SAFE_INTEGER)) {
    const told = readingOf(state, ctx, row, reading);
    if (told !== null) return told;
  }
  return null;
}

/** Whether the last whole reading found a change. */
export function hasChanged(state: FollowingState, ctx: CallContext, row: Row): boolean {
  const reading = state.row(
    sql`SELECT reading FROM ${READING} WHERE followed = ${String(row.followed)} AND whole = 1 AND settled IS NOT NULL ORDER BY reading DESC LIMIT 1`,
  );
  if (reading === null) return false;
  return state
    .rows(sql`SELECT * FROM ${LOOK} WHERE reading = ${Number(reading.reading)} AND told = 1`)
    .some((look) => seesLook(state, ctx, look));
}

/** When a source was last reached, and how many readings in a row reached nothing that could be read, those the team's
 *  own pacing held back, or its own browser or copy stopped at, counted apart. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function reachedBy(state: FollowingState, ctx: CallContext, row: Row): Pick<Follow, "lastReached" | "failing"> {
  let lastReached: Follow["lastReached"] = null;
  const told = { times: 0, heldBack: 0, since: null as Follow["lastReached"] };
  let isCounting = true;
  let current: { readonly reading: number; at: Row; reaches: ReturnType<typeof reachOf>[] } | null = null;
  const close = (): void => {
    if (current === null || !isCounting) return;
    const { reaches, at } = current;
    if (reaches.includes("read")) isCounting = false;
    else if (reaches.includes("unread")) [told.times, told.since] = [told.times + 1, instantIn(at.at)];
    else if (reaches.includes("held")) [told.heldBack, told.since] = [told.heldBack + 1, instantIn(at.at)];
  };
  for (const look of looksBefore(state, String(row.followed), Number.MAX_SAFE_INTEGER)) {
    if (!seesLook(state, ctx, look)) continue;
    if (current === null || current.reading !== Number(look.reading)) {
      close();
      current = { reading: Number(look.reading), at: look, reaches: [] };
    }
    current.at = look;
    current.reaches.push(reachOf(look));
    if (lastReached === null && wasReached(look)) lastReached = instantIn(look.at);
    if (lastReached !== null && !isCounting) break;
  }
  close();
  const { since, times, heldBack } = told;
  return { lastReached, failing: since === null ? null : { times, since, heldBack } };
}

// ---- reading them ----

type Paged = { readonly followed: string; readonly after: string | null; readonly limit: number };

// canon:sygewt — Every look is recorded, including one that found nothing
export async function followReadings(
  state: FollowingState,
  ctx: CallContext,
  { followed, after, limit }: Paged,
): Promise<Outcome<FollowingPage<FollowReading>, FollowUnknown | PositionMalformed>> {
  const row = seenFollowed(state, ctx, followed);
  if (row === null) return refuse("follow_unknown");
  const from = after === null ? Number.MAX_SAFE_INTEGER : state.orderOf(after);
  if (from === null) return refuse("position_malformed");
  const page = pageOf(
    readingsBefore(state, followed, from),
    limit,
    (reading) => readingOf(state, ctx, row, reading),
    ({ reading }) => state.shown(Number(reading)),
  );
  return accept({ ...page, paused: pauseNow(state) });
}

// canon:sygewt — Every look is recorded, including one that found nothing
export async function followLooks(
  state: FollowingState,
  ctx: CallContext,
  { followed, reading, after, limit }: Paged & { readonly reading: string | null },
): Promise<Outcome<FollowingPage<FollowLook>, FollowUnknown | ReadingUnknown | PositionMalformed>> {
  const row = seenFollowed(state, ctx, followed);
  if (row === null) return refuse("follow_unknown");
  const asked =
    reading === null ? null : state.row(sql`SELECT * FROM ${READING} WHERE id = ${reading} AND followed = ${followed}`);
  if (reading !== null && (asked === null || readingOf(state, ctx, row, asked) === null))
    return refuse("reading_unknown");
  const from = after === null ? Number.MAX_SAFE_INTEGER : state.orderOf(after);
  if (from === null) return refuse("position_malformed");
  const page = pageOf(
    looksBefore(state, followed, from),
    limit,
    (look) =>
      (asked === null || Number(look.reading) === Number(asked.reading)) && seesLook(state, ctx, look)
        ? lookOf(look)
        : null,
    ({ look }) => state.shown(Number(look)),
  );
  return accept({ ...page, paused: pauseNow(state) });
}

// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
export async function rowsLeftOut(
  state: FollowingState,
  ctx: CallContext,
  { follow, after, limit }: { readonly follow: string; readonly after: string | null; readonly limit: number },
): Promise<Outcome<FollowingPage<RowLeftOut>, FollowUnknown | NotOfThatKind | PositionMalformed>> {
  const row = seenFollowed(state, ctx, follow, "follow");
  if (row === null) return refuse("follow_unknown");
  if (!handsOn(row)) return refuse("not_of_that_kind");
  const from = after === null ? 0 : state.orderOf(after);
  if (from === null) return refuse("position_malformed");
  const page = pageOf(
    state.rows(sql`SELECT * FROM ${LEFT_OUT} WHERE followed = ${follow} AND n > ${from} ORDER BY n`),
    limit,
    (one): RowLeftOut | null =>
      seesDocument(state, ctx, String(one.document))
        ? {
            document: String(one.document) as InformationId,
            key: textOrNull(one.row),
            names: textOrNull(one.names),
            why: String(one.why) as RowLeftOut["why"],
          }
        : null,
    ({ n }) => state.shown(Number(n)),
  );
  return accept({ ...page, paused: pauseNow(state) });
}
