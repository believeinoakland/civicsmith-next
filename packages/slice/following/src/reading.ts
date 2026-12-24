// Reading what is followed: a reading is begun with the addresses its subject names, each is asked in turn and a look
// written of it, and what an address leads to is asked after it, over as many runs as that takes. A capture that goes on
// by itself is taken up once it has ended.
import { arrivalsOf } from "@civicsmith/intake-capture";
import { askHost, fallbackFigures, readPublicAddress } from "@civicsmith/intake-fetch";
import { type StandingOrder } from "@civicsmith/intake-gathering";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Found } from "@civicsmith/slice-operations";
import type { FollowReading, FollowSettings, NotRead } from "../contract.ts";
import { isClosed, keyOf } from "./address.ts";
import { addSteps, firstSteps, phaseOf, type Step } from "./body.ts";
import { failuresAt, foundOf, removedAs, servedBefore } from "./counting.ts";
import { askUnder, type Came, endOf, requestOf } from "./fetching.ts";
import { note } from "./history.ts";
import { type Judged, judge, only } from "./judging.ts";
import { addressesOf, plan, policyAddress, settingsOf, subjectOf, whyNot } from "./schedule.ts";
import { conclude, settle } from "./settling.ts";
import { followedRow, isPolicy } from "./sight.ts";
import { type FollowingState, runIn } from "./state.ts";
import { FOLLOWED, LOOK, OPEN, READING, STEP } from "./tables.ts";
import { at, bit, DAY, HOUR, idOf, json, MINUTE, msOf, numberOrNull, textOrNull, written } from "./values.ts";

type Because = FollowReading["because"];

/** How long a claim lasts: longer than the platform lets its holder run. */
// canon:amzw46 — A claim carries its time and expires by itself
export const READING_TERM_MS = 15 * MINUTE;
/** The claim under which something is read, by its own turn or by a member there and then. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export const readingClaim = (followed: string): string => `read:${followed}`;

/** The act a fetch for something followed is directed by. */
export const directing = (followed: string): StandingOrder["directedBy"] => ({
  directed: "act",
  kind: "follow",
  act: idOf(followed),
});

const POLICY_SETTINGS: Pick<FollowSettings, "page" | "archiveSave"> = {
  page: "as_served",
  archiveSave: "team_setting",
};

/** From when an archive may be asked for an address, by what is followed's own looks alone; never for a body's records,
 *  of which an archive's copy is of another day. */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
function mayAskArchives(state: FollowingState, row: Row, key: string): boolean {
  if (row.kind === "body") return false;
  const { afterFailures, afterFewerFailures, afterDays } = fallbackFigures(state.given.fetching);
  const failures = failuresAt(state, String(row.followed), key);
  if (failures.length >= afterFailures) return true;
  const first = failures.at(-1);
  return failures.length >= afterFewerFailures && first !== undefined && state.now() - first >= afterDays * DAY;
}

function orderFor(state: FollowingState, row: Row, step: Row): StandingOrder {
  const { page, archiveSave } = isPolicy(row) ? POLICY_SETTINGS : settingsOf(row);
  const followed = String(row.followed);
  return {
    address: String(step.address),
    directedBy: directing(followed),
    look: { kind: "follow", act: idOf(followed) },
    // A body's records are data, which no browser draws.
    page: row.kind === "body" ? "as_served" : page,
    weighing: null,
    purpose: { question: null, project: textOrNull(row.project) as never },
    archiveSave,
    formats: null,
    archives: mayAskArchives(state, row, String(step.address_key)) ? "may" : "not_yet",
  };
}

// ---- beginning ----

/** The addresses a reading begins with, or `null` where none can be told. */
function stepsOf(state: FollowingState, ctx: CallContext, row: Row): readonly Step[] | null {
  if (isPolicy(row)) return [{ what: "page", ref: null, address: policyAddress(row) }];
  const subject = subjectOf(row);
  if (subject.of === "body") return firstSteps(state, ctx, subject.body, subject.period);
  const what = subject.of === "policy_portal" ? "listing" : "page";
  return addressesOf(subject).map((address) => ({ what, ref: null, address }));
}

/** The reading of something followed that still has an address to ask, or captures or a body's pages under way, so that
 *  no other is begun beside it. */
export const underWay = (state: FollowingState, row: Row): Row | null =>
  state.row(
    sql`SELECT * FROM ${READING} r WHERE followed = ${String(row.followed)} AND settled IS NULL AND cut = 0 AND (${bit(row.kind === "body")} = 1 OR EXISTS (SELECT 1 FROM ${STEP} s WHERE s.reading = r.reading AND s.state IN ('todo', 'open'))) ORDER BY reading DESC LIMIT 1`,
  );

/** Whether a reading has an address left to ask. */
export const hasMore = (state: FollowingState, reading: number): boolean =>
  state.row(sql`SELECT 1 AS more FROM ${STEP} WHERE reading = ${reading} AND state = 'todo' LIMIT 1`) !== null;

/** Begins a reading, answering its number, or `null` where its subject has no address to ask. */
export function begin(
  state: FollowingState,
  ctx: CallContext,
  row: Row,
  by: string,
  because: Because,
  when = state.now(),
): number | null {
  const steps = because === "member_gave" ? [] : stepsOf(state, ctx, row);
  if (steps === null) return null;
  const followed = String(row.followed);
  return state.write(null, (tx) => {
    const [made] = runIn(
      tx,
      sql`INSERT INTO ${READING} (id, followed, began, began_ms, as_member, because) VALUES (${state.newId("reading")}, ${followed}, ${at(when)}, ${when}, ${by}, ${because}) RETURNING reading`,
    );
    const reading = Number(made?.reading);
    addSteps(
      tx,
      followed,
      reading,
      steps.map((one) => ({ ...one, key: keyOf(one.address) })),
    );
    return reading;
  });
}

/** Ends a reading under way, not whole: what it has not asked is not asked, nor, of a body, what its pages would lead
 *  to. */
export function cutShort(state: FollowingState, tx: Transaction, followed: string): void {
  const isBody = followedRow(state, followed)?.kind === "body";
  for (const { reading } of runIn(
    tx,
    sql`UPDATE ${READING} SET cut = 1 WHERE followed = ${followed} AND settled IS NULL AND cut = 0 AND (${bit(isBody)} = 1 OR EXISTS (SELECT 1 FROM ${STEP} s WHERE s.reading = ${READING}.reading AND s.state = 'todo')) RETURNING reading`,
  ))
    runIn(tx, sql`DELETE FROM ${STEP} WHERE reading = ${Number(reading)} AND state = 'todo'`);
  conclude(state, tx, followed);
}

/** Takes out of what is being read the addresses that are followed no longer and were not asked yet. */
export function dropSteps(state: FollowingState, tx: Transaction, followed: string, kept: readonly string[]): void {
  runIn(
    tx,
    sql`DELETE FROM ${STEP} WHERE followed = ${followed} AND state = 'todo' AND address_key NOT IN (SELECT value FROM json_each(${written(kept)})) AND reading IN (SELECT reading FROM ${READING} WHERE followed = ${followed} AND settled IS NULL)`,
  );
  conclude(state, tx, followed);
}

// ---- writing a look ----

type Made = { readonly by: string; readonly because: Because; readonly step: Row; readonly came: Came };

/** Writes a look that was made, not settled, answering its row; and has its address wait for it to be settled, unless
 *  `stays` says that the address goes on being asked by a capture under way. */
// canon:sygewt — Every look is recorded, including one that found nothing
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export function writeLook(
  state: FollowingState,
  tx: Transaction,
  { by, because, step, came }: Made,
  { when = state.now(), stays = false }: { readonly when?: number; readonly stays?: boolean } = {},
): Row {
  const document = came.came === "document" ? came.document : null;
  const found: Found = came.came === "document" ? { found: "waiting", for: "reading", since: at(when) } : came.found;
  const [followed, key] = [String(step.followed), String(step.address_key)];
  const [look] = runIn(
    tx,
    sql`INSERT INTO ${LOOK} (followed, reading, place, at, at_ms, as_member, because, address, address_key, moved_to, route, word, found, document, is_new, settled, check_ms) VALUES (${followed}, ${Number(step.reading)}, ${Number(step.place)}, ${at(when)}, ${when}, ${by}, ${because}, ${String(step.address)}, ${key}, ${came.movedTo}, ${came.route}, ${found.found}, ${written(found)}, ${document}, ${bit(came.came === "document" && came.isNew)}, 0, ${state.now() + DAY}) RETURNING *`,
  );
  const row = look as Row;
  runIn(
    tx,
    sql`UPDATE ${LOOK} SET before = ${servedBefore(state, followed, key, Number(row.look))} WHERE look = ${Number(row.look)}`,
  );
  // A reading that was begun and could send nothing is told as whoever then began to be presented.
  runIn(
    tx,
    sql`UPDATE ${READING} SET as_member = ${by} WHERE reading = ${Number(step.reading)} AND NOT EXISTS (SELECT 1 FROM ${LOOK} WHERE reading = ${Number(step.reading)} AND look < ${Number(row.look)})`,
  );
  if (!stays)
    runIn(
      tx,
      sql`UPDATE ${STEP} SET state = 'met' WHERE reading = ${Number(step.reading)} AND place = ${Number(step.place)}`,
    );
  return row;
}

/** What a look that brought no document found, a removal told by the looks before it. */
const withoutDocument = (state: FollowingState, look: Row, found: Found): Judged => {
  const [followed, key] = [String(look.followed), String(look.address_key)];
  const told =
    found.found === "removed" ? removedAs(state, followed, { key, at: Number(look.at_ms) }, found.status) : found;
  return only(told, servedBefore(state, followed, key, Number(look.look)));
};

/** When a capture that goes on by itself is asked about again, if no feed tells of it first. */
const checkAt = (state: FollowingState, until: number | null): number =>
  until === null || until <= state.now() ? state.now() + 10 * MINUTE : until + MINUTE;

/** Writes a look and all that follows from it as far as can be told now, answering its row. */
async function record(
  state: FollowingState,
  ctx: CallContext,
  row: Row,
  made: Made,
  stays = made.came.came === "open",
): Promise<Row> {
  const { came, step } = made;
  const look = state.write(null, (tx) => writeLook(state, tx, made, { stays }));
  const number = Number(look.look);
  const judged = came.came === "document" ? await judge(state, ctx, row, look) : null;
  state.write(null, (tx) => {
    if (came.came === "open") {
      const { request, until, found } = came;
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${OPEN} (request, followed, reading, place, address, look, by, because, asked_ms, until_ms, check_ms, state) VALUES (${request}, ${String(row.followed)}, ${Number(step.reading)}, ${Number(step.place)}, ${String(step.address)}, ${found.found === "waiting" ? number : null}, ${made.by}, ${made.because}, ${state.now()}, ${until}, ${checkAt(state, until)}, ${found.found})`,
      );
      runIn(
        tx,
        sql`UPDATE ${STEP} SET state = 'open' WHERE reading = ${Number(step.reading)} AND place = ${Number(step.place)}`,
      );
      if (found.found !== "waiting") settle(state, tx, ctx, number, withoutDocument(state, look, found));
    } else settle(state, tx, ctx, number, judged ?? withoutDocument(state, look, (came as { found: Found }).found));
  });
  return state.row(sql`SELECT * FROM ${LOOK} WHERE look = ${number}`) as Row;
}

// ---- asking ----

/** Why a turn could not be taken at all, by fetch's own judgment of the order. */
export type Stopped = Extract<NotRead, "fetching_paused" | "member_gone" | "browser_unread"> | "not_read";
const STOPS: Readonly<Record<string, Stopped>> = {
  unattended_paused: "fetching_paused",
  member_gone: "member_gone",
  browser_unread: "browser_unread",
  act_not_in_force: "not_read",
  fetch_not_callers: "not_read",
};

/** The next address a reading asks: a body's meetings before its matters, and those before its seats. */
function nextStep(state: FollowingState, reading: number): Row | null {
  const steps = state.rows(
    sql`SELECT * FROM (SELECT *, ROW_NUMBER() OVER (PARTITION BY what ORDER BY place) AS nth FROM ${STEP} WHERE reading = ${reading} AND state = 'todo') WHERE nth = 1`,
  );
  return [...steps].sort((a, b) => phaseOf(a.what) - phaseOf(b.what) || Number(a.place) - Number(b.place))[0] ?? null;
}

/** Until when the host of an address is held back by the team's own pacing, or `null` where it is not. */
// canon:padczr — Fetches keep no faster than a person's own pace per host, as a courtesy, and learn another party's capacity only by being refused
function heldUntil(state: FollowingState, address: string): number | null {
  const read = readPublicAddress(address);
  const host = read.ok ? askHost(state.given.fetching, read.value) : null;
  return host === null || host.admitted ? null : msOf(host.until);
}

/** Asks the addresses a reading has left, one after another, until the time given or until nothing more can be asked
 *  now; and counts the next turn from the last. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export async function goOn(
  state: FollowingState,
  ctx: CallContext,
  followed: string,
  reading: number,
  because: Because,
  until: number,
): Promise<Stopped | null> {
  let stopped: Stopped | null = null;
  let hold: number | null = null;
  for (let asked = 0; hold === null; asked += 1) {
    if (asked > 0 && state.now() >= until) break;
    const [row, step] = [followedRow(state, followed), nextStep(state, reading)];
    if (row === null || step === null) break;
    const address = String(step.address);
    const by = because === "member_asked" ? ctx.caller : String(row.behind);
    if (isClosed(state, address)) {
      const closed: Found = { found: "not_sent", why: "address_closed" };
      await record(state, ctx, row, {
        by,
        because,
        step,
        came: { came: "found", found: closed, movedTo: null, route: null },
      });
      continue;
    }
    // A reading that is under way waits for its host without a look: nothing was asked.
    hold = Number(step.place) > 1 ? heldUntil(state, address) : null;
    if (hold !== null) break;
    const came = await askUnder(state, ctx, orderFor(state, row, step));
    if (came.came === "refused" && because !== "member_asked" && came.code in STOPS) {
      stopped = STOPS[came.code] ?? null;
      break;
    }
    const told: Came =
      came.came === "refused"
        ? { came: "found", found: { found: "not_sent", why: came.code }, movedTo: null, route: null }
        : came;
    const look = await record(state, ctx, followedRow(state, followed) ?? row, { by, because, step, came: told });
    const found = foundOf(look);
    if (found.found === "held_back") hold = msOf(found.until);
  }
  const isBehind = because !== "member_asked" || followedRow(state, followed)?.behind === ctx.caller;
  finish(state, followed, reading, { stopped, hold, isBehind });
  return stopped;
}

/** Counts the next turn from the one just taken. That the browser of the member behind it was never read ends only as
 *  they themselves are presented. */
function finish(
  state: FollowingState,
  followed: string,
  reading: number,
  {
    stopped,
    hold,
    isBehind,
  }: { readonly stopped: Stopped | null; readonly hold: number | null; readonly isBehind: boolean },
): void {
  const now = state.now();
  state.write(null, (tx) => {
    // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
    if (stopped === "browser_unread")
      runIn(tx, sql`UPDATE ${FOLLOWED} SET blocked = ${now} WHERE followed = ${followed}`);
    // An order that nobody let out, for no reason known here, is not asked again at once.
    const wait = hold ?? (stopped === "not_read" ? now + HOUR : null);
    if (stopped === null)
      runIn(
        tx,
        sql`UPDATE ${FOLLOWED} SET blocked = CASE WHEN ${bit(isBehind)} = 1 THEN NULL ELSE blocked END, read_ms = ${now} WHERE followed = ${followed}`,
      );
    runIn(tx, sql`UPDATE ${FOLLOWED} SET hold_ms = ${wait} WHERE followed = ${followed}`);
    if (!hasMore(state, reading)) conclude(state, tx, followed);
    plan(state, tx, followed);
  });
}

// ---- turns that passed ----

type Idle = { readonly why: readonly NotRead[] };

/** Whether a reason why something is not read is noted already. */
export const isNoted = (row: Row, why: NotRead): boolean => row.idle !== null && json<Idle>(row.idle).why.includes(why);

/** Notes why something whose turn has come is not read, for its history once it is. */
export function noteIdle(tx: Transaction, row: Row, why: readonly NotRead[]): void {
  const held = row.idle === null ? [] : json<Idle>(row.idle).why;
  const all = [...new Set([...held, ...why])];
  if (all.length > held.length)
    runIn(tx, sql`UPDATE ${FOLLOWED} SET idle = ${written({ why: all })} WHERE followed = ${String(row.followed)}`);
}

/** Writes, as something is read again, the turns that passed since its last was due, with every reason that held; `now`
 *  is when it is read, or when the copy given of it was taken. */
// canon:sygewt — Every look is recorded, including one that found nothing
export function noteMissed(state: FollowingState, tx: Transaction, row: Row, now = state.now()): void {
  const due = numberOrNull(row.due);
  if (due === null || row.idle === null) return;
  const turns = Math.floor((now - due) / Number(row.every_ms));
  const [first, ...more] = json<Idle>(row.idle).why;
  if (turns >= 1 && first !== undefined)
    note(state, tx, String(row.followed), null, {
      did: "not_read",
      from: at(due),
      until: at(now),
      turns,
      why: [first, ...more],
    });
  runIn(tx, sql`UPDATE ${FOLLOWED} SET idle = NULL WHERE followed = ${String(row.followed)}`);
}

/** Writes the turns that passed before a member's own act reads something again, with what holds as they do. */
export function noteReadAgain(state: FollowingState, ctx: CallContext, row: Row, when = state.now()): void {
  if (row.due === null || Number(row.due) > when) return;
  state.write(null, (tx) => {
    noteIdle(tx, row, whyNot(state, row, ctx));
    const now = followedRow(state, String(row.followed));
    if (now !== null) noteMissed(state, tx, now, when);
  });
}

// ---- what waited ----

/** Judges anew a look whose document waited for its safety check or its reading. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export async function judgeAgain(state: FollowingState, ctx: CallContext, look: Row): Promise<void> {
  const row = followedRow(state, String(look.followed));
  if (row === null || look.document === null) return;
  const judged = await judge(state, ctx, row, look);
  state.write(null, (tx) => {
    settle(state, tx, ctx, Number(look.look), judged);
    plan(state, tx, String(look.followed));
  });
}

/** Whom what a capture that went on by itself came to was fetched as: by what capture notes of the document's arrival,
 *  and where nothing arrived, as the mandate in the scheduler's call has it. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
function presentedAs(state: FollowingState, row: Row, open: Row, came: Came | null): string {
  const [asker, behind] = [String(open.by), String(row.behind)];
  if (came?.came === "document") {
    const by = arrivalsOf(state.given.capturing, came.document)
      .filter((one) => msOf(one.at) >= Number(open.asked_ms))
      .map((one) => String(one.by))
      .findLast((one) => one === asker || one === behind);
    if (by !== undefined) return by;
  }
  return open.because === "member_asked" && whyNot(state, row, null).length > 0 ? asker : behind;
}

const openStep = (state: FollowingState, open: Row): Row | null =>
  state.row(sql`SELECT * FROM ${STEP} WHERE reading = ${Number(open.reading)} AND place = ${Number(open.place)}`);

/** Takes up a capture that went on by itself, once it has ended or its source failed again. */
export async function takeUp(state: FollowingState, ctx: CallContext, open: Row): Promise<void> {
  const followed = String(open.followed);
  const request = requestOf(state, directing(followed), String(open.request));
  const [row, step] = [followedRow(state, followed), openStep(state, open)];
  const gone = () =>
    state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${OPEN} WHERE request = ${String(open.request)}`));
  if (row === null || step === null) return void gone();
  const ended: Came | null =
    request === null
      ? { came: "found", found: { found: "not_sent", why: "act_not_in_force" }, movedTo: null, route: null }
      : endOf(state, ctx, request, Number(open.asked_ms));
  if (ended === null) return again(state, ctx, row, step, open, request?.until ?? null);
  const by = presentedAs(state, row, open, ended);
  const because = String(open.because) as Because;
  if (open.look === null) await record(state, ctx, row, { by, because, step, came: ended });
  else await answer(state, ctx, row, { number: Number(open.look), step, by, came: ended });
  gone();
  state.write(null, (tx) => {
    const isUnderWay = hasMore(state, Number(open.reading));
    runIn(
      tx,
      sql`UPDATE ${FOLLOWED} SET hold_ms = NULL, read_ms = ${isUnderWay ? numberOrNull(row.read_ms) : state.now()} WHERE followed = ${followed}`,
    );
    conclude(state, tx, followed);
    plan(state, tx, followed);
  });
}

/** Settles a look that waited for its capture, by what that came to. */
async function answer(
  state: FollowingState,
  ctx: CallContext,
  row: Row,
  { number, step, by, came }: { readonly number: number; readonly step: Row; readonly by: string; readonly came: Came },
): Promise<void> {
  const document = came.came === "document" ? came.document : null;
  const [look] = state.write(null, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${STEP} SET state = 'met' WHERE reading = ${Number(step.reading)} AND place = ${Number(step.place)} AND state = 'open'`,
    );
    return runIn(
      tx,
      sql`UPDATE ${LOOK} SET as_member = ${by}, moved_to = ${came.movedTo}, route = ${came.route}, document = ${document}, is_new = ${bit(came.came === "document" && came.isNew)} WHERE look = ${number} AND settled = 0 RETURNING *`,
    );
  });
  if (look === undefined) return;
  const judged =
    came.came === "document" ? await judge(state, ctx, row, look) : withoutDocument(state, look, came.found);
  state.write(null, (tx) => settle(state, tx, ctx, number, judged));
}

/** Notes that a capture which waits after a failure was tried once more and failed: another look, which capture made by
 *  itself. */
async function again(
  state: FollowingState,
  ctx: CallContext,
  row: Row,
  step: Row,
  open: Row,
  until: string | null,
): Promise<void> {
  const now = state.now();
  const next = until === null ? null : msOf(until);
  const before = numberOrNull(open.until_ms);
  if (open.state === "unreachable" && next !== null && before !== null && next > before + MINUTE) {
    const last = state.row(
      sql`SELECT found FROM ${LOOK} WHERE followed = ${String(row.followed)} AND address_key = ${String(step.address_key)} AND word = 'unreachable' ORDER BY look DESC LIMIT 1`,
    );
    if (last !== null)
      await record(
        state,
        ctx,
        row,
        {
          by: presentedAs(state, row, open, null),
          because: String(open.because) as Because,
          step,
          came: { came: "found", found: foundOf(last), movedTo: null, route: null },
        },
        true,
      );
  }
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${OPEN} SET until_ms = ${next ?? before}, check_ms = ${next === null || next <= now ? now + 10 * MINUTE : next + MINUTE} WHERE request = ${String(open.request)}`,
    ),
  );
}
