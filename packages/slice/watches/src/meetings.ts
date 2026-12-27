// Whose meetings a document is about, as members say; and when each is next looked at before one of them. The coming
// meetings of a body under a notice rule are worked out here alone, once a day by the consumer and as a member names the
// body, and kept, since `slice/operations` asks for them where nothing can be waited for; whoever reads them is told them
// anew.
import { bounds, type DateTime, localDay } from "@civicsmith/found-civil-time";
import type { View } from "@civicsmith/found-jurisdictions";
import type { InformationId } from "@civicsmith/intake-capture";
import { compareInstants, type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { arm, type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import { type MeetingClock, meetingsChanged } from "@civicsmith/slice-operations";
import { armActs } from "@civicsmith/slice-standing-acts";
import { dueDate, expectedMeetings } from "@civicsmith/substrate-calendar";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { dateGiven, teamTime } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { documentSeen } from "./marked.ts";
import { contributeRefused, runIn, type State, textOrNull } from "./state.ts";
import { COMING, MEETINGS } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Why no look can be told of a body, or of one of its meetings. */
type Untold = Exclude<C.MeetingUntold, "body_unnamed">;
/** One coming meeting as it is kept; one row of no meeting says why there is none. */
type Coming = {
  readonly meeting: Instant | null;
  readonly held: boolean;
  readonly due: Instant | null;
  readonly why: Untold | null;
};
/** A body, and the key of the rule for the notice it owes before it meets. */
type Pair = { readonly body: string; readonly notice: string };

// canon:e8d7zz — A recurrence is expanded within bounds: at most 24 months or 500 instances
const LOOKED_AHEAD_MONTHS = 24;
/** How many meetings with a look still to come are kept: more than any day's looks use up. */
const LOOKS_KEPT = 8;
const PAIRS_AT_ONCE = 10;

// ---- the notice rule ----

/** Whether the active profiles hold a rule of that key that counts back from a meeting or a hearing and cites a primary
 *  source. In a profile a meeting is the body's `act`. A field on which the profiles disagree isn't in the view, so a
 *  rule they disagree on holds no longer. */
// canon:xxheea — A time rule is profile data with a citation, a status and a confirmation horizon, taken from a primary source
function noticeHolds(view: View, key: string): boolean {
  const { deadlines } = view;
  return (Array.isArray(deadlines) ? (deadlines as readonly Readonly<Record<string, unknown>>[]) : []).some(
    ({ rule, direction, starts, citation, basis }) =>
      rule === key &&
      direction === "backward" &&
      (starts === "act" || starts === "hearing") &&
      typeof citation === "string" &&
      citation.trim() !== "" &&
      !(typeof basis === "string" && basis.toUpperCase().startsWith("UNMEASURED")),
  );
}

const firstOf = (when: DateTime): Instant | null => edge(when, "earliest");
function edge(when: DateTime, end: "earliest" | "latest"): Instant | null {
  const covered = bounds(when);
  const at = "refused" in covered ? null : covered[end];
  return at === null ? null : instantAt(Date.parse(at), "millisecond");
}

/** When a look before a meeting is due: the last moment by which the notice must be out, so that the look finds what the
 *  body owed. A notice owed by a day is owed until that day ends, or, where the meeting is that same day, as it begins.
 *  Of a day that is uncertain the latest counts. */
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
function lookDue(state: State, ctx: CallContext, { notice }: Pair, when: DateTime, meeting: Instant): Instant | Untold {
  // On the jurisdiction's own calendar, with the closures the rule itself names: an office's is found through lines that
  // not every member may see, and this is read by all.
  const counted = dueDate(state.given.calendar, ctx, {
    basis: "rule",
    rule: notice,
    anchor: { at: when },
    office: null,
  });
  if (!counted.ok) return counted.code === "rule_unknown" ? "notice_unread" : "notice_undetermined";
  if (!("due" in counted.value)) {
    // A rule told undetermined by one of its own fields is one that the profiles no longer agree on.
    return "undetermined" in counted.value && counted.value.field !== undefined
      ? "notice_unread"
      : "notice_undetermined";
  }
  const { due } = counted.value;
  const latest = "candidates" in due ? due.candidates.at(-1) : due;
  if (latest === undefined) return "notice_undetermined";
  const ends = latest.precision === "day" ? edge(latest, "latest") : firstOf(latest);
  const at = ends !== null && compareInstants(ends, meeting) < 0 ? ends : firstOf(latest);
  return at !== null && compareInstants(at, meeting) < 0 ? at : "notice_undetermined";
}

// ---- the coming meetings ----

/** Works out the coming meetings of a body and when a look before each is due, as the whole team sees them, whoever
 *  asks. It keeps nothing. */
// canon:9z0z3r — Recurrence
// canon:m3nb22 — A count is a disclosure
async function workOut(state: State, ctx: CallContext, pair: Pair): Promise<readonly Coming[]> {
  const none = (why: Untold): readonly Coming[] => [{ meeting: null, held: false, due: null, why }];
  if (!noticeHolds(state.given.view(), pair.notice)) return none("notice_unread");
  const now = state.instant();
  const { day } = state.today();
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  const dayAt = (months: number, days: number): string =>
    new Date(Date.UTC(year, month - 1 + months, days)).toISOString().slice(0, 10);
  // The body's day may still be the one before the team's.
  const days = { from: dayAt(0, date - 1), to: dayAt(LOOKED_AHEAD_MONTHS, 1) };
  const read = await call(state.given.ops, ctx, expectedMeetings, { body: pair.body, ...days, sight: "team" });
  if (!read.ok) return none("no_meeting");
  const meetings: { readonly when: DateTime; readonly at: Instant; readonly held: boolean }[] = [];
  const take = (when: DateTime, held: boolean): void => {
    const at = firstOf(when);
    if (at !== null && compareInstants(at, now) > 0) meetings.push({ when, at, held });
  };
  // A meeting's old day is set beside the days expected in the zones of these.
  const zones = [...new Set(read.value.expected.map(({ instance }) => instance.zone))];
  const events = teamTime(state.given.time, ctx, zones).events(pair.body as EntityId, "meeting");
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  for (const event of events) {
    const when = dateGiven(event);
    if (when !== null) take(when, true);
  }
  for (const { instance } of read.value.expected) {
    const { value, precision, zone } = instance;
    // An event of that day stands in for the one expected, one canceled or put off among them, and one that stood on it
    // and was moved to another.
    const isHeld = events.some(({ when, putOffFrom }) =>
      [when, ...putOffFrom].some((day) => {
        const at = day === null ? null : firstOf(day);
        return at !== null && localDay(instantAt(Date.parse(at), "second"), zone) === value.slice(0, 10);
      }),
    );
    if (!isHeld) take({ value, precision, zone }, false);
  }
  const coming: Coming[] = [];
  let looks = 0;
  for (const { when, at, held } of meetings.sort((a, b) => compareInstants(a.at, b.at))) {
    if (looks === LOOKS_KEPT) break;
    const due = lookDue(state, ctx, pair, when, at);
    const isTold = due.includes(":");
    if (isTold && compareInstants(due as Instant, now) > 0) looks += 1;
    coming.push({ meeting: at, held, due: isTold ? (due as Instant) : null, why: isTold ? null : (due as Untold) });
  }
  return coming.length === 0 ? none("no_meeting") : coming;
}

/** Keeps the coming meetings of a body and rule. Where they come out otherwise than those kept, each act that follows
 *  them has its next turn worked out anew, for every document that names the two. */
// canon:n3n7eb — Ask for a document to be monitored
function keepComing(state: State, tx: Transaction, pair: Pair, day: string, coming: readonly Coming[]): void {
  const { body, notice } = pair;
  const now = state.instant();
  const still = (all: readonly Coming[]): string =>
    JSON.stringify(all.filter((one) => one.meeting === null || isComing(one, now)));
  const isOtherwise = still(comingHeld(state, pair)) !== still(coming);
  runIn(tx, sql`DELETE FROM ${COMING} WHERE body = ${body} AND notice = ${notice}`);
  coming.forEach(({ meeting, held, due, why }, place) => {
    runIn(
      tx,
      sql`INSERT INTO ${COMING} (body, notice, place, day, meeting, held, due, why) VALUES (${body}, ${notice}, ${place}, ${day}, ${meeting}, ${held ? 1 : 0}, ${due}, ${why})`,
    );
  });
  if (isOtherwise)
    for (const document of documentsNaming(state, pair))
      meetingsChanged(state.given.operating, tx, document as Id<string>);
}
/** The coming meetings as last worked out; none where they never were, as in a copy just put back. */
const comingHeld = (state: State, { body, notice }: Pair): readonly Coming[] =>
  state.rows(sql`SELECT * FROM ${COMING} WHERE body = ${body} AND notice = ${notice} ORDER BY place`).map((row) => ({
    meeting: textOrNull(row.meeting) as Instant | null,
    held: Number(row.held) === 1,
    due: textOrNull(row.due) as Instant | null,
    why: textOrNull(row.why) as Untold | null,
  }));
/** Whether a meeting is still to come. */
const isComing = (one: Coming, now: Instant): one is Coming & { readonly meeting: Instant } =>
  one.meeting !== null && compareInstants(one.meeting, now) > 0;

function nextMeeting(coming: readonly Coming[], now: Instant): C.MeetingsNamed["next"] {
  const next = coming.find((one) => isComing(one, now));
  if (next === undefined) return { why: coming.find(({ meeting }) => meeting === null)?.why ?? "no_meeting" };
  const { meeting, held, due, why } = next;
  return meeting === null || due === null
    ? { why: why ?? "no_meeting" }
    : { meeting, from: held ? "held" : "expected", due };
}

// ---- what members say ----

type Named = Pair & { readonly by: Actor; readonly at: Instant };
/** Whose meetings a document is about, by the last that was said of it; `null` where nobody said, or it was taken back. */
function namedOf(state: State, document: string): Named | null {
  const [row] = state.rows(sql`SELECT * FROM ${MEETINGS} WHERE document = ${document} ORDER BY n DESC LIMIT 1`);
  if (row === undefined || row.body === null) return null;
  return {
    body: String(row.body),
    notice: String(row.notice),
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
  };
}
/** The documents that name a body and rule now. */
const documentsNaming = (state: State, { body, notice }: Pair): readonly string[] =>
  state
    .rows(
      sql`SELECT document FROM ${MEETINGS} m WHERE body = ${body} AND notice = ${notice} AND n = (SELECT max(n) FROM ${MEETINGS} l WHERE l.document = m.document) ORDER BY document`,
    )
    .map((row) => String(row.document));
/** Every body and rule that a document names now, each once. */
const pairsNamed = (state: State): readonly Pair[] =>
  state
    .rows(
      sql`SELECT DISTINCT body, notice FROM ${MEETINGS} m WHERE body IS NOT NULL AND n = (SELECT max(n) FROM ${MEETINGS} l WHERE l.document = m.document) ORDER BY body, notice`,
    )
    .map((row) => ({ body: String(row.body), notice: String(row.notice) }));
/** Drops the coming meetings of what no document names any longer. */
export const dropUnnamed = (tx: Transaction): void =>
  void runIn(
    tx,
    sql`DELETE FROM ${COMING} WHERE NOT EXISTS (SELECT 1 FROM ${MEETINGS} m WHERE m.body = ${COMING}.body AND m.notice = ${COMING}.notice AND m.n = (SELECT max(n) FROM ${MEETINGS} l WHERE l.document = m.document))`,
  );

const shownNamed = (
  state: State,
  document: string,
  { body, notice, by, at }: Named,
  coming: readonly Coming[],
  removed: C.MeetingsNamed["removed"],
): C.MeetingsNamed => ({
  document: document as InformationId,
  body: body as Id<string>,
  notice,
  by,
  at,
  next: nextMeeting(coming, state.instant()),
  removed,
});
/** What the caller is told went from what a body's meetings are expected by. It is asked in their own sight, whatever the
 *  days, and never kept: the coming meetings are the whole team's, and not every member may be told. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:m3nb22 — A count is a disclosure
async function removedFor(state: State, ctx: CallContext, { body }: Pair): Promise<C.MeetingsNamed["removed"]> {
  if (bundlesGaveWay(state.given.record, ctx).size === 0) return [];
  const { day } = state.today();
  const read = await call(state.given.ops, ctx, expectedMeetings, { body, from: day, to: day, sight: "own" });
  return read.ok ? read.value.removed : [];
}

type Naming = {
  readonly document: string;
  readonly meetings: { readonly body: string; readonly notice: string } | null;
};
export async function nameRun(state: State, ctx: CallContext, { document, meetings }: Naming) {
  const judge = () => {
    const refused = contributeRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    if (!documentSeen(state, ctx, document)) return refuse("document_unknown");
    if (meetings === null) return accept(true);
    const body = entityOf(state.given.entities, ctx, meetings.body);
    if (!body.ok || body.value.kind !== "body") return refuse("entity_unknown");
    return noticeHolds(state.given.view(), meetings.notice) ? accept(true) : refuse("notice_unknown");
  };
  const first = judge();
  if (!first.ok) return first;
  const coming = meetings === null ? [] : await workOut(state, ctx, meetings);
  const removed = meetings === null ? [] : await removedFor(state, ctx, meetings);
  const { day } = state.today();
  const done = state.transact(ctx, (tx) => {
    const refused = judge();
    if (!refused.ok) return refused;
    const stood = namedOf(state, document);
    const isSame = stood?.body === meetings?.body && stood?.notice === meetings?.notice;
    if (!isSame)
      runIn(
        tx,
        sql`INSERT INTO ${MEETINGS} (document, body, notice, by_actor, at) VALUES (${document}, ${meetings?.body ?? null}, ${meetings?.notice ?? null}, ${ctx.caller}, ${state.instant()})`,
      );
    if (meetings !== null) keepComing(state, tx, meetings, day, coming);
    dropUnnamed(tx);
    if (!isSame) meetingsChanged(state.given.operating, tx, document as Id<string>);
    const named = namedOf(state, document);
    return accept(named === null ? null : shownNamed(state, document, named, coming, removed));
  });
  if (done.ok) {
    // An act that follows the document's meetings may be due sooner now.
    await armActs(state.given.acts);
    // The coming meetings are worked out anew as the day ends, which the consumer here now has to do.
    await arm(state.given.scheduler);
  }
  return done;
}

export async function namedRun(state: State, ctx: CallContext, { document }: { readonly document: string }) {
  if (!documentSeen(state, ctx, document)) return refuse("document_unknown");
  const named = namedOf(state, document);
  if (named === null) return accept(null);
  // Those kept go on for the day though what they were read in is gone, as it may be once a file ever gave way.
  const held = bundlesGaveWay(state.given.record, ctx).size === 0 ? comingHeld(state, named) : [];
  const coming = held.length > 0 ? held : await workOut(state, ctx, named);
  return accept(shownNamed(state, document, named, coming, await removedFor(state, ctx, named)));
}

// ---- for operations, and the scheduler ----

/** When a look at a document's address before a meeting next falls due after an instant: the earliest that can be told
 *  of a meeting still to come. */
// canon:n3n7eb — Ask for a document to be monitored
export const meetingClock =
  (state: State): MeetingClock =>
  (document, after) => {
    const named = namedOf(state, document);
    if (named === null) return null;
    const now = state.instant();
    const due = comingHeld(state, named)
      .filter((one) => isComing(one, now))
      .flatMap(({ due }) => (due !== null && compareInstants(due, after) > 0 ? [due] : []));
    return due.sort(compareInstants)[0] ?? null;
  };

/** What was not worked out today. */
const owed = (state: State): readonly Pair[] => {
  const { day } = state.today();
  const done = new Set(
    state
      .rows(sql`SELECT DISTINCT body, notice FROM ${COMING} WHERE day = ${day}`)
      .map((row) => `${row.body}\n${row.notice}`),
  );
  return pairsNamed(state).filter(({ body, notice }) => !done.has(`${body}\n${notice}`));
};

/** Works out the coming meetings anew once a day, a batch at a time. Run twice it writes the same. */
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:aqe6nw — What a consumer costs a team
export const meetingsConsumer = (state: State): ConsumerSpec => ({
  name: "watched-meetings" satisfies C.WatchesConsumer,
  // After the meaning scope's own consumers, whose calendars and events it reads.
  phase: must(parsePhase(6), "the phase"),
  wake: (now) => {
    if (owed(state).length > 0) return now;
    return pairsNamed(state).length === 0 ? null : state.today().ends;
  },
  due: (now) => (owed(state).length > 0 ? now : null),
  holdsItself: false,
  async run(ctx) {
    const pairs = owed(state).slice(0, PAIRS_AT_ONCE);
    for (const pair of pairs) {
      const { day } = state.today();
      const coming = await workOut(state, ctx, pair);
      state.transact(null, (tx) => {
        keepComing(state, tx, pair, day, coming);
        dropUnnamed(tx);
        return accept(true);
      });
    }
    return { endedRows: pairs.length > 0 };
  },
});
