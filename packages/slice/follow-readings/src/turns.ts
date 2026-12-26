// When a thing is read: its next turn, whether it is read or every reason why not, what a move of it does here, the
// claim by which one call at a time reads it, and what a turn came to. Every list, item, consumer and mandate asks here.
import { dayRange } from "@civicsmith/found-civil-time";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import { INTERVAL_HOURS } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { ASKED_MOST, isTeamWide, kindOf, pauseNow, runIn, State, standingIn, standingOf } from "./state.ts";
import { LOST, MOVES } from "./states.ts";
import { addressesOf, followingAddress, formOf, isPolicyOf, unreadable } from "./subjects.ts";
import { ADDRESS, CLAIM, LOOK, MISSED, PORTAL, READING, SETTLED, TURN } from "./tables.ts";
import { accept, atOf, msOf, refuse } from "./values.ts";

/** How long one cadence lasts. A word that is none of them, met in a damaged record, is read as monthly. */
// canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
export const lastsFor = (every: C.FollowCadence): number =>
  (Object.hasOwn(INTERVAL_HOURS, every) ? INTERVAL_HOURS[every] : INTERVAL_HOURS.monthly) * 3_600_000;
export const cadenceOf = (one: C.Followed): number => lastsFor(one.settings.every);

/** Turns put by at a move, which the next reading tells: from when until when, and how many. */
type PutBy = { readonly from: Instant; readonly until: Instant; readonly turns: number };

type Turn = {
  readonly next: Instant | null;
  readonly until: Instant | null;
  readonly unreadBy: string | null;
  readonly unreadSince: string | null;
  readonly unreadAgain: Instant | null;
  readonly passed: PutBy | null;
};
const orNull = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));
function turnsOf(state: State, ids: readonly string[]): ReadonlyMap<string, Turn> {
  const rows = state.rows(
    sql`SELECT * FROM ${TURN} WHERE followed IN (SELECT value FROM json_each(${JSON.stringify(ids)}))`,
  );
  return new Map(
    rows.map((row) => [
      String(row.followed),
      {
        next: orNull(row.next) as Instant | null,
        until: endOf(state, orNull(row.until)),
        unreadBy: orNull(row.unread_by),
        unreadSince: orNull(row.unread_since),
        unreadAgain: orNull(row.unread_again) as Instant | null,
        passed: row.passed === null ? null : (JSON.parse(String(row.passed)) as PutBy),
      },
    ]),
  );
}

// ---- whether it is read ----

const turnOf = (state: State, followed: string): Turn | undefined => turnsOf(state, [followed]).get(followed);
/** Why something has no turn to come, or `null` where it stands: the one place that says so. A last day that has passed
 *  ends it at once, whether or not that is recorded yet. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export function noTurnOf(
  state: State,
  one: C.Followed,
  turn: Turn | undefined = turnOf(state, one.followed),
): "stopped" | "ended" | "policy_over" | null {
  if (one.stands === "over") return "policy_over";
  const end = one.until === null ? null : (turn?.until ?? endOf(state, one.until));
  if (one.stands === "ended" || (end !== null && end <= state.now())) return "ended";
  return one.stands === "stopped" ? "stopped" : null;
}

/** Every reason why something isn't read now, those by which it has no turn to come first. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
function reasonsOf(state: State, one: C.Followed, turn: Turn | undefined, pause: () => C.NotRead | null): C.NotRead[] {
  const { project, behind, settings } = one;
  const isOpen = settings.access === "open";
  const cannot = unreadable(state, one);
  return [
    noTurnOf(state, one, turn),
    // canon:r449qm — A register behind a member's account or a fee is read only at that member's act
    isOpen ? pause() : "act_required",
    behind.active === true ? null : "member_gone",
    isOpen && turn?.unreadBy === behind.member && turn.unreadSince === behind.since ? "browser_unread" : null,
    project === null || state.given.activeProject(project) ? null : "project_deactivated",
    cannot,
  ].filter((why): why is C.NotRead => why !== null);
}

/** What is told of the turn of each, `null` for one not held: `runningOf` over what stands, which the caller has. */
export function runningAs(
  state: State,
  ids: readonly string[],
  standing: readonly (C.Followed | null)[],
): readonly (C.FollowRunning | null)[] {
  const now = state.now();
  const turns = turnsOf(state, ids);
  let paused: { readonly why: C.NotRead | null } | undefined;
  const pause = (): C.NotRead | null => {
    if (paused === undefined) {
      const is = pauseNow(state);
      paused = { why: is === null ? null : is === "pause_unread" ? is : "fetching_paused" };
    }
    return paused.why;
  };
  return standing.map((one) => {
    if (one === null) return null;
    const turn = turns.get(one.followed);
    const [first, ...others] = reasonsOf(state, one, turn, pause);
    // Without a row, as after a write that was lost, a turn is told as due: the next move or rebuild makes the row.
    const isStanding = noTurnOf(state, one, turn) === null;
    const next = !isStanding ? null : turn === undefined ? now : placeOf(turn.next, turn.until);
    const due = next !== null && next <= now;
    const overdue = next !== null && msOf(next) + cadenceOf(one) < msOf(now);
    const when = { next, due, overdue };
    return first === undefined ? { ...when, runs: true } : { ...when, runs: false, why: [first, ...others] };
  });
}
export const runningOf: typeof C.runningOf = (handle, followed) => {
  const state = State.of(handle);
  return runningAs(state, followed, standingOf(state, followed));
};

/** From when a consumer may ask for something: now where it is read; where a browser that was never read alone keeps it,
 *  once that is asked of again, since nothing tells that it was read; `null` where anything else keeps it. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
function asksFrom(running: C.FollowRunning | null | undefined, turn: Turn | undefined, now: Instant): Instant | null {
  if (!running) return null;
  if (running.runs) return now;
  if (running.why.some((why) => why !== "browser_unread")) return null;
  const again = turn?.unreadAgain ?? now;
  return again > now ? again : now;
}
export const mayAskFrom = (state: State, one: C.Followed): Instant | null =>
  asksFrom(runningAs(state, [one.followed], [one])[0], turnOf(state, one.followed), state.now());

/** Whether something followed looks at an address for the whole team already. One that only the pause keeps from it
 *  counts, since it goes on by itself, as a watch would; one that nobody would fetch then does not. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export function isFollowedForAll(state: State, address: string): boolean {
  const ids = followingAddress(state, address);
  const standing = standingOf(state, ids);
  const running = runningAs(state, ids, standing);
  return standing.some((one, i) => {
    const turn = running[i];
    if (one === null || turn === null || turn === undefined || !isTeamWide(one)) return false;
    const named = addressesOf(state, one.reads);
    return (
      (turn.runs || turn.why.every((why) => why === "fetching_paused" || why === "pause_unread")) &&
      typeof named !== "string" &&
      named.some((other) => formOf(one, other) === formOf(one, address))
    );
  });
}

// ---- its next turn ----

/** A turn's place in the order of a list: the turn, where it comes before the end of the last day, else none. */
export const placeOf = (next: Instant | null, until: Instant | null): Instant | null =>
  next !== null && (until === null || next < until) ? next : null;

/** The first instant after a last day in the team's zone, which is UTC while it has stated none. The day is what is kept,
 *  never this instant, since the zone may be stated or corrected later. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export function endOf(state: State, day: string | null): Instant | null {
  if (day === null) return null;
  const asOf = `${state.now().slice(0, 19)}Z`;
  const inTeams = dayRange(day, day, state.given.zone() ?? "UTC", asOf);
  const range = "end" in inTeams ? inTeams : dayRange(day, day, "UTC", asOf);
  if (!("end" in range)) throw new TypeError("follow-readings: a last day is no day");
  return atOf(msOf(range.end));
}

/** When each last day that something of a kind has and that isn't over ends, by the day, as JSON: a turn is to come only
 *  before the end of its last day, and one whose day isn't among these is over. */
export function endsOpen(state: State, of: C.DueAsked["of"]): string {
  const now = state.now();
  const days = state.rows(sql`SELECT DISTINCT until FROM ${TURN} WHERE kind = ${of} AND until IS NOT NULL`);
  const ends = days.map(({ until }) => [String(until), endOf(state, String(until))] as const);
  return JSON.stringify(Object.fromEntries(ends.filter(([, end]) => end !== null && end > now)));
}

/** When a thing was last read, by where its readings stand. */
const lastTaken = (state: State, followed: string): Instant | null =>
  orNull(
    state.rows(sql`SELECT taken FROM ${READING} WHERE followed = ${followed} ORDER BY taken DESC, n DESC LIMIT 1`)[0]
      ?.taken,
  ) as Instant | null;
/** The turn counted from the last reading by what is said now, or at once where there is none. */
// canon:e7asd4 — How a follow's reads are taken and handed on
export function countedTurn(state: State, one: C.Followed): Instant {
  const last = lastTaken(state, one.followed);
  return last === null ? state.now() : atOf(msOf(last) + cadenceOf(one));
}

/** `until` is the last day, `null` for none. */
const setTurn = (tx: Transaction, followed: string, next: Instant | null, until: string | null): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${TURN} (followed, kind, next, until) VALUES (${followed}, ${kindOf(followed)}, ${next}, ${until})
        ON CONFLICT (followed) DO UPDATE SET next = excluded.next, until = excluded.until`,
  );

/** Works the turn of one thing out anew from what stands and its readings, as after a copy is put back: at once where its
 *  last reading asked an address whose capture was lost with the old copy. */
export function remakeTurn(state: State, tx: Transaction, one: C.Followed): void {
  const stands = one.stands === "standing";
  const next = isLastLost(state, one.followed) ? state.now() : countedTurn(state, one);
  setTurn(tx, one.followed, stands ? next : null, stands ? one.until : null);
  if (stands) nameAddresses(state, tx, one);
}

/** Whether a capture that the last reading waited for was lost, so that its address is asked by another at once. One
 *  still under way asks it again itself. */
const isLastLost = (state: State, followed: string): boolean =>
  state.rows(
    sql`SELECT l.n FROM (SELECT reading FROM ${READING} WHERE followed = ${followed} ORDER BY taken DESC, n DESC LIMIT 1) r
        JOIN ${LOOK} l ON l.reading = r.reading WHERE l.request = ${LOST} LIMIT 1`,
  ).length > 0;

/** Gives each address that is named now its row, to which its looks point. */
function nameAddresses(state: State, tx: Transaction, one: C.Followed): void {
  const named = addressesOf(state, one.reads);
  if (typeof named !== "string") for (const address of named) addressRow(tx, one, address, "named");
}
/** The row of an address of something followed, written where there is none. */
export function addressRow(tx: Transaction, one: C.Followed, address: string, role: "named" | "record"): number {
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${ADDRESS} (followed, address, form, role) VALUES (${one.followed}, ${address}, ${formOf(one, address)}, ${role})
        ON CONFLICT (followed, address) DO UPDATE SET role = excluded.role RETURNING n`,
  );
  return Number(row?.n);
}

// ---- a move, by the package that keeps what is followed ----

/** What the hold is: the state, held by nobody but the package that filled the slot. */
class Hold {
  readonly state: State;
  constructor(state: State) {
    this.state = state;
  }
}
export const registerFollowed: typeof C.registerFollowed = (handle, source) => {
  const state = State.of(handle);
  if (state.source !== null) return refuse("slot_filled");
  state.source = source;
  return accept(new Hold(state) as unknown as C.FollowedHold);
};

export const followMoved: typeof C.followMoved = (hold, tx, followed, move) => {
  if (!((hold as object) instanceof Hold))
    throw new TypeError("follow-readings: the hold was not given by registerFollowed");
  const { state } = hold as unknown as Hold;
  const own = state.join(tx);
  const one = standingIn(state, followed);
  const { turn, reading } = MOVES[move];
  if (turn !== "kept") putBy(state, own, followed, turn === "counted");
  if (one === null || one.stands !== "standing" || turn === "none") setTurn(own, followed, null, null);
  else {
    const [held] = runIn(own, sql`SELECT next FROM ${TURN} WHERE followed = ${followed}`);
    const kept = (orNull(held?.next) as Instant | null) ?? countedTurn(state, one);
    const next = turn === "now" ? state.now() : turn === "counted" ? countedTurn(state, one) : kept;
    setTurn(own, followed, next, one.until);
    nameAddresses(state, own, one);
  }
  // A browser is read at a member's act, so whether it was is asked again at once.
  turnRead(own, followed);
  if (reading === "cut" || (reading === "cut_body" && one?.reads.of === "body")) cutReadings(state, own, followed);
  if (reading !== "cut_body" || one === null) return;
  const isOther = dropUnnamed(state, own, one);
  const { of } = one.reads;
  // What a register is about, a portal's prefixes and a body's days are told by none of their looks: what each page says
  // is read again for them, though it says nothing new.
  if (of === "register" || of === "policy_portal")
    runIn(own, sql`UPDATE ${ADDRESS} SET again = 1 WHERE followed = ${followed} AND role = 'named'`);
  else if (of === "body" && isOther)
    runIn(own, sql`UPDATE ${ADDRESS} SET again = 1 WHERE followed = ${followed} AND role IN ('named', 'record')`);
};

/** Puts by the turns that passed before a move gives something another turn, with why, for the next reading to tell.
 *  Those that `findMissed` found are counted, since the move may have changed the cadence they came by. */
function putBy(state: State, tx: Transaction, followed: string, isCounted: boolean): void {
  const turn = turnOf(state, followed);
  const from = turn === undefined ? null : countsFrom(turn);
  const [found] = runIn(tx, sql`SELECT max(turn) AS turn FROM ${MISSED} WHERE followed = ${followed}`);
  const turns = Math.max(Number(found?.turn ?? 0) - 1, 0);
  const passed = turn?.passed ?? null;
  if (from !== null && turns > 0) {
    const all: PutBy = { from: passed?.from ?? from, until: state.now(), turns: turns + (passed?.turns ?? 0) };
    runIn(tx, sql`UPDATE ${TURN} SET passed = ${JSON.stringify(all)} WHERE followed = ${followed}`);
  }
  // The turns after this are other ones, at which nobody has looked yet.
  if (isCounted || turns > 0 || passed !== null)
    runIn(tx, sql`UPDATE ${MISSED} SET turn = 0 WHERE followed = ${followed}`);
  else runIn(tx, sql`DELETE FROM ${MISSED} WHERE followed = ${followed}`);
}

/** Settles each reading under way as cut, not whole. What was judged of it stays, and is told in the feed. What was not
 *  is gone, so that an answer that comes for it later finds no look. */
function cutReadings(state: State, tx: Transaction, followed: string): void {
  const open = runIn(
    tx,
    sql`SELECT reading FROM ${READING} WHERE followed = ${followed} AND settled IS NULL ORDER BY taken, n`,
  );
  for (const row of open) {
    const reading = String(row.reading);
    runIn(tx, sql`DELETE FROM ${LOOK} WHERE reading = ${reading} AND state <> 'judged'`);
    const at = state.now();
    if (runIn(tx, sql`SELECT n FROM ${LOOK} WHERE reading = ${reading} LIMIT 1`).length > 0)
      runIn(tx, sql`INSERT INTO ${SETTLED} (of, reading, at) VALUES (${followed}, ${reading}, ${at})`);
    runIn(tx, sql`UPDATE ${READING} SET state = 'cut', settled = ${at}, whole = 0 WHERE reading = ${reading}`);
  }
}

/** Lets go of what goes on at an address that a follow names no longer, and answers whether there was one: its looks not
 *  yet judged, and, of a portal, what its page listed, which is then listed no longer, as is what lies under no prefix
 *  it names. Of a body it is the lists of another period. */
function dropUnnamed(state: State, tx: Transaction, one: C.Followed): boolean {
  let isAny = false;
  const named = addressesOf(state, one.reads);
  const forms = new Set((typeof named === "string" ? [] : named).map((address) => formOf(one, address)));
  for (const row of runIn(tx, sql`SELECT n, form, role FROM ${ADDRESS} WHERE followed = ${one.followed}`)) {
    // A body's record is asked for as long as a list that is named gives it.
    if (forms.has(String(row.form)) || row.role === "record") continue;
    const n = Number(row.n);
    isAny ||= row.role === "named";
    runIn(tx, sql`UPDATE ${ADDRESS} SET role = 'left' WHERE n = ${n}`);
    runIn(tx, sql`DELETE FROM ${LOOK} WHERE address = ${n} AND state <> 'judged'`);
    runIn(
      tx,
      sql`UPDATE ${PORTAL} SET listed = 0, gone = ${state.now()} WHERE followed = ${one.followed} AND listing = ${n} AND listed = 1`,
    );
  }
  if (one.reads.of !== "policy_portal") return isAny;
  const isPolicy = isPolicyOf(one.reads);
  for (const { n, form } of runIn(
    tx,
    sql`SELECT n, form FROM ${PORTAL} WHERE followed = ${one.followed} AND listed = 1`,
  ))
    if (!isPolicy(String(form)))
      runIn(tx, sql`UPDATE ${PORTAL} SET listed = 0, gone = ${state.now()} WHERE n = ${Number(n)}`);
  return isAny;
}

// ---- the claim ----

/** Longer than the platform lets one call run, so that a claim whose holder was stopped ends by itself. */
// canon:amzw46 — A claim carries its time and expires by itself
const CLAIM_LASTS = 20 * 60_000;

/** What a thing is taken in hand for: to read it, or to hand on what its rows state. */
type InHandFor = "read" | "hand_on";

/** Takes a thing in hand, and answers the mark it is let go by, or `null` while another call has it. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export function claim(state: State, tx: Transaction, followed: string, what: InHandFor = "read"): string | null {
  const mark = state.drawn(12);
  const now = state.given.clock.now();
  runIn(
    tx,
    sql`INSERT INTO ${CLAIM} (followed, what, mark, until) VALUES (${followed}, ${what}, ${mark}, ${atOf(now + CLAIM_LASTS)})
        ON CONFLICT (followed, what) DO UPDATE SET mark = excluded.mark, until = excluded.until WHERE until <= ${atOf(now)}`,
  );
  return holds(tx, followed, mark) ? mark : null;
}
/** Whether a thing is in hand under that mark still, asked before anything is written of what a wait brought. */
export const holds = (tx: Transaction, followed: string, mark: string): boolean =>
  runIn(tx, sql`SELECT mark FROM ${CLAIM} WHERE followed = ${followed} AND mark = ${mark}`).length > 0;
/** Leaves a thing alone until an instant, as though it were in hand until then. */
export const restUntil = (tx: Transaction, followed: string, mark: string, until: Instant): void =>
  void runIn(tx, sql`UPDATE ${CLAIM} SET until = ${until} WHERE followed = ${followed} AND mark = ${mark}`);
export const letGo = (tx: Transaction, followed: string, mark: string): void =>
  void runIn(tx, sql`DELETE FROM ${CLAIM} WHERE followed = ${followed} AND mark = ${mark}`);

// ---- what a turn came to ----

/** Notes that a reading was taken, once its row is written: the next turn is counted from the last of all, and where the
 *  member behind presented, their browser was read. `by` is whom it presents as, `null` for a copy that was given. */
export function turnTaken(state: State, tx: Transaction, one: C.Followed, by: Actor | null): void {
  if (one.stands === "standing") setTurn(tx, one.followed, countedTurn(state, one), one.until);
  if (by === one.behind.member) turnRead(tx, one.followed);
}
/** Ends the note that the browser of the member behind was never read. */
export const turnRead = (tx: Transaction, followed: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${TURN} SET unread_by = NULL, unread_since = NULL, unread_again = NULL WHERE followed = ${followed}`,
  );
/** How long after a browser was found never read that is asked again: fetch keeps one at many acts, and tells of none. */
const UNREAD_FOR = 3_600_000;
/** Notes that nothing could be sent, since the browser of the member behind was never read. */
export const turnUnsent = (state: State, tx: Transaction, one: C.Followed): void =>
  void runIn(
    tx,
    sql`UPDATE ${TURN} SET unread_by = ${one.behind.member}, unread_since = ${one.behind.since}, unread_again = ${atOf(state.given.clock.now() + UNREAD_FOR)} WHERE followed = ${one.followed}`,
  );
/** The instant from which the turns not taken are counted: the turn, or a move after it at which those before were put
 *  by. */
function countsFrom({ next, until, passed }: Turn): Instant | null {
  const place = placeOf(next, until);
  return place !== null && passed !== null && passed.until > place ? passed.until : place;
}
/** Tells the slot of the turns that passed before the reading that begins now, whoever makes it: each whole cadence that
 *  its turn waited is one, with every reason that was found while it did and those that hold still; those put by at a move
 *  are told with them. Called before `turnTaken`. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function tellPassed(state: State, tx: Transaction, one: C.Followed): void {
  const now = state.now();
  const turn = turnOf(state, one.followed);
  const passed = turn?.passed ?? null;
  const next = turn === undefined ? null : countsFrom(turn);
  const since = next === null ? 0 : Math.max(Math.floor((msOf(now) - msOf(next)) / cadenceOf(one)), 0);
  const from = passed?.from ?? next;
  if (from !== null && since + (passed?.turns ?? 0) > 0) {
    const [running] = runningAs(state, [one.followed], [one]);
    const missed = runIn(tx, sql`SELECT why FROM ${MISSED} WHERE followed = ${one.followed} ORDER BY why`);
    const still = since > 0 && running?.runs === false ? running.why : [];
    const all = [...missed.map(({ why }) => String(why) as C.NotRead), ...still];
    const until = since > 0 || passed === null ? now : passed.until;
    const [why, ...others] = new Set(all);
    // With no reason found, the work waited its turn among others: nothing kept it from being read.
    if (why !== undefined)
      state.source?.passed(tx, one.followed, {
        from,
        until,
        turns: since + (passed?.turns ?? 0),
        why: [why, ...others],
      });
  }
  if (passed !== null) runIn(tx, sql`UPDATE ${TURN} SET passed = NULL WHERE followed = ${one.followed}`);
  runIn(tx, sql`DELETE FROM ${MISSED} WHERE followed = ${one.followed}`);
}

// ---- what is due, for the consumers ----

type Placed = { readonly followed: Id<string>; readonly place: Instant };
/** Those of a kind with a turn to come, by when it comes, a batch at a time. */
export function* placed(state: State, of: C.DueAsked["of"]): Generator<readonly Placed[]> {
  const ends = endsOpen(state, of);
  for (let after: Placed | null = null; ; ) {
    const rows: readonly Placed[] = state
      .rows(
        sql`SELECT followed, next AS place FROM ${TURN} WHERE kind = ${of} AND next IS NOT NULL
            AND (until IS NULL OR next < (SELECT value FROM json_each(${ends}) WHERE key = until))
            AND (next, followed) > (${after?.place ?? ""}, ${after?.followed ?? ""}) ORDER BY next, followed LIMIT ${ASKED_MOST}`,
      )
      .map((row) => ({ followed: String(row.followed) as Id<string>, place: String(row.place) as Instant }));
    if (rows.length === 0) return;
    yield rows;
    after = rows.at(-1) ?? null;
  }
}
/** Until when a thing was last left alone (`restUntil`), or in hand; `null` where nobody has a claim on it. */
export const restedUntil = (state: State, followed: string): Instant | null =>
  orNull(
    state.rows(sql`SELECT until FROM ${CLAIM} WHERE followed = ${followed} AND what = 'read'`)[0]?.until,
  ) as Instant | null;
export const claimedUntil = (state: State, followed: string, now: Instant): Instant | null =>
  orNull(
    state.rows(sql`SELECT until FROM ${CLAIM} WHERE followed = ${followed} AND what = 'read' AND until > ${now}`)[0]
      ?.until,
  ) as Instant | null;

/** Whether a reading of something followed is being asked, which goes on before another is begun. */
const isUnderWay = (state: State, followed: string): boolean =>
  state.rows(
    sql`SELECT n FROM ${READING} WHERE followed = ${followed} AND settled IS NULL AND state = 'under_way' LIMIT 1`,
  ).length > 0;

/** What is due of a kind and may be asked for, in the order it has waited, longest first, each with what stands; what another call
 *  has in hand is left out, and what is being read already, which goes on by itself. How it is ordered by what it serves is said where a batch is taken. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function dueNow(state: State, of: C.DueAsked["of"]): readonly { one: C.Followed; running: C.FollowRunning }[] {
  const now = state.now();
  const due: { one: C.Followed; running: C.FollowRunning }[] = [];
  for (const rows of placed(state, of)) {
    const ids = rows.filter(({ place }) => place <= now).map(({ followed }) => followed);
    const [standing, turns] = [standingOf(state, ids), turnsOf(state, ids)];
    runningAs(state, ids, standing).forEach((running, i) => {
      const one = standing[i];
      if (!one || !running || isUnderWay(state, one.followed)) return;
      const from = asksFrom(running, turns.get(one.followed), now);
      if (from === null || from > now) return;
      if (claimedUntil(state, one.followed, now) === null) due.push({ one, running });
    });
    if (ids.length < rows.length) break;
  }
  return due;
}

/** When a consumer of a kind next wants a wake: as the first turn comes of one that may be asked for, or a claim on it
 *  ends. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export function turnWake(state: State, of: C.DueAsked["of"]): Instant | null {
  const now = state.now();
  let earliest: Instant | null = null;
  for (const rows of placed(state, of)) {
    const ids = rows.map(({ followed }) => followed);
    const turns = turnsOf(state, ids);
    for (const [i, running] of runningAs(state, ids, standingOf(state, ids)).entries()) {
      const row = rows[i];
      const from = row === undefined ? null : asksFrom(running, turns.get(row.followed), now);
      if (row === undefined || from === null || isUnderWay(state, row.followed)) continue;
      if (earliest !== null && row.place >= earliest) return earliest;
      const wake = claimedUntil(state, row.followed, now) ?? (row.place > from ? row.place : from);
      if (earliest === null || wake < earliest) earliest = wake;
      if (earliest <= now) return now;
    }
  }
  return earliest;
}

type Untaken = {
  readonly followed: Id<string>;
  readonly turn: number;
  readonly at: Instant;
  readonly why: readonly C.NotRead[];
};
/** The turns not taken at which nobody has looked yet why, the last that has come of each thing, or the first that will:
 *  which it is, and when it comes. What a member's act alone reads is none, since its reason stands with it. */
function* unfound(state: State): Generator<Untaken> {
  const now = msOf(state.now());
  for (const kind of ["follows", "policies"] as const)
    for (const rows of placed(state, kind)) {
      const ids = rows.map(({ followed }) => followed);
      const [standing, turns] = [standingOf(state, ids), turnsOf(state, ids)];
      for (const [i, running] of runningAs(state, ids, standing).entries()) {
        const [row, one] = [rows[i], standing[i]];
        if (row === undefined || !one || running?.runs !== false) continue;
        if (running.why.every((why) => why === "act_required")) continue;
        const [held] = state.rows(sql`SELECT max(turn) AS turn FROM ${MISSED} WHERE followed = ${row.followed}`);
        const next = Number(held?.turn ?? 0) + 1;
        const turnHeld = turns.get(row.followed);
        const from = (turnHeld === undefined ? null : countsFrom(turnHeld)) ?? row.place;
        const [first, cadence] = [msOf(from), cadenceOf(one)];
        const come = first > now ? 0 : Math.floor((now - first) / cadence) + 1;
        const turn = Math.max(next, come);
        yield { followed: row.followed, turn, at: atOf(first + (turn - 1) * cadence), why: running.why };
      }
    }
}
/** When the reasons of a turn not taken are next to be found: as each turn comes, until the thing is read. */
export function missedWake(state: State): Instant | null {
  const now = state.now();
  let earliest: Instant | null = null;
  for (const { at } of unfound(state)) {
    if (at <= now) return now;
    if (earliest === null || at < earliest) earliest = at;
  }
  return earliest;
}
/** Finds why each turn that has come was not taken. Every reason found is kept until the next reading. */
export function findMissed(state: State): void {
  const now = state.now();
  const found = [...unfound(state)].filter(({ at }) => at <= now);
  if (found.length === 0) return;
  state.transact(null, (tx) => {
    for (const { followed, turn, why } of found)
      for (const one of why)
        runIn(
          tx,
          sql`INSERT INTO ${MISSED} (followed, why, turn) VALUES (${followed}, ${one}, ${turn}) ON CONFLICT (followed, why) DO UPDATE SET turn = excluded.turn`,
        );
    return accept(true);
  });
}
