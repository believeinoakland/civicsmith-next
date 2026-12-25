// What a member does to what is followed. Each act judges inside its transaction, since all may have changed since it was
// asked, but for a takeover, which waits for nothing; what only waiting answers, whether an address asks by a name, is asked before. The parts that another act, or
// another package's transaction, does too take the open transaction and wait for nothing.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { keepBrowser } from "@civicsmith/intake-fetch";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { VersionKey } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  armReadings,
  type FollowedId,
  type FollowId,
  type FollowSettings,
  type FollowSubject,
  runningOf,
  subjectKey,
} from "@civicsmith/slice-follow-readings";
import type { WatchEnd } from "@civicsmith/slice-operations";
import { type Behind, REASON_MAX, type TakenUp } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { createRecord, recordOf, reviseRecord, standingInRecord } from "./bundle.ts";
import { asksByName } from "./names.ts";
import { tellFollow } from "./reads.ts";
import {
  actRefused,
  behindOf,
  enter,
  isSession,
  joins,
  type Kept,
  type KeptFollow,
  keptRows,
  moved,
  runIn,
  type State,
  seenBy,
  seesProject,
  standsNow,
  today,
} from "./state.ts";
import { aboutOf, judgeSubject } from "./subjects.ts";
import { FOLLOWED, REASON } from "./tables.ts";
import { accept, isBlank, over, refuse, sizeOf } from "./values.ts";

/** Has the alarm set for what following and the readings now owe. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export async function armAll(state: State): Promise<void> {
  await arm(state.given.scheduler);
  await armReadings(state.given.readings);
}
/** Runs an act that puts the caller behind something followed: their browser is kept first, in a write of its own, since
 *  what is followed is read as it presents. */
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export async function actedBehind<T, K extends string>(
  state: State,
  ctx: CallContext,
  work: (tx: Transaction) => Outcome<T, K, OffendingItems>,
): Promise<Outcome<T, K, OffendingItems>> {
  keepBrowser(state.given.fetching, ctx);
  return acted(state, ctx, work);
}
/** Runs an act as one transaction of the caller's, and arms the alarm where it landed. */
export async function acted<T, K extends string>(
  state: State,
  ctx: CallContext,
  work: (tx: Transaction) => Outcome<T, K, OffendingItems>,
): Promise<Outcome<T, K, OffendingItems>> {
  const done = state.transact(ctx, work);
  if (done.ok) await armAll(state);
  return done;
}

// ---- the parts of an act ----

/** What a member asks to be followed. */
export type Asked = {
  readonly subject: FollowSubject;
  readonly settings: FollowSettings;
  readonly project: string | null;
  readonly until: string | null;
};

// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export function dayRefused(state: State, day: string | null): "day_refused" | null {
  return day === null || (isCalendarDate(day) && day >= today(state)) ? null : "day_refused";
}
const endBy = (state: State, day: string | null, by: Actor): WatchEnd | null =>
  day === null ? null : { day, by, at: state.instant() };
const json = (value: unknown): string | null => (value === null ? null : JSON.stringify(value));

/** Records that a last day has passed, where it has and nothing says so yet: once, by the upkeep or by the act that comes
 *  first. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export function endPassed(state: State, tx: Transaction, kept: KeptFollow): void {
  if (kept.state === "standing" && standsNow(state, kept) === "ended")
    moved(state, tx, kept.id, "ended", null, { why: "last_day" });
}

/** Writes what a follow says from now on, by whom, and until when. */
function rewrite(
  tx: Transaction,
  follow: FollowId,
  { subject, settings }: Pick<Asked, "subject" | "settings">,
  more: { readonly by: Actor; readonly at: string; readonly until: WatchEnd | null; readonly from: TakenUp | null },
): void {
  runIn(
    tx,
    sql`UPDATE ${FOLLOWED} SET reads = ${JSON.stringify(subject)}, settings = ${JSON.stringify(settings)}, about = ${aboutOf(subject)}, member = ${more.by}, since = ${more.at}, until = ${json(more.until)}, until_day = ${more.until?.day ?? null}, taken = ${json(more.from)} WHERE id = ${follow}`,
  );
}

/** Follows what is asked, once it was judged: makes it, sets it going again, or finds it standing. `from` is how it was
 *  taken up from a proposal; where it stood already, that alone enters its history. */
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
// canon:m3nb22 — A count is a disclosure
export function followIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  asked: Asked,
  from: TakenUp | null,
): { readonly follow: FollowId; readonly stood: boolean } {
  const { subject, settings } = asked;
  const project = asked.project as Id<string> | null;
  const key = subjectKey(subject);
  const [before] = keptRows(
    state,
    sql`SELECT * FROM ${FOLLOWED} WHERE kind = 'follow' AND subject_key = ${key} AND ifnull(project, '') = ${project ?? ""}`,
  );
  const written = { subject, settings, from };
  const by = ctx.caller;
  if (before === undefined) {
    const { follow, version } = createRecord(state, tx, ctx, written, project);
    const until = endBy(state, asked.until, by);
    runIn(
      tx,
      sql`INSERT INTO ${FOLLOWED} (id, kind, subject_key, project, about, state, reads, settings, until, until_day, member, since, taken) VALUES (${follow}, 'follow', ${key}, ${project}, ${aboutOf(subject)}, 'standing', ${JSON.stringify(subject)}, ${JSON.stringify(settings)}, ${json(until)}, ${until?.day ?? null}, ${by}, ${state.instant()}, ${json(from)})`,
    );
    moved(state, tx, follow, "made", by, { version, from });
    return { follow, stood: false };
  }
  const held = before as KeptFollow;
  const follow = held.id;
  if (standsNow(state, held) === "standing") {
    if (from !== null) enter(state, tx, follow, "taken_up", by, { version: null, from });
    return { follow, stood: true };
  }
  endPassed(state, tx, held);
  standingInRecord(state, tx, ctx, follow, "standing");
  const version = reviseRecord(state, tx, ctx, follow, written);
  rewrite(tx, follow, asked, { by, at: state.instant(), until: endBy(state, asked.until, by), from });
  moved(state, tx, follow, "set_going", by, { version, from });
  return { follow, stood: false };
}

/** The follow a member's act is on, as they see it. */
function followSeen(state: State, ctx: CallContext, asked: string) {
  const kept = seenBy(state, ctx, asked);
  if (kept === null) return refuse("follow_unknown");
  return kept.kind === "policy" ? refuse("policy_stands") : accept(kept);
}
/** The same, of an act that asks for the capability, and for the part the caller takes in its project. */
function followToChange(state: State, ctx: CallContext, asked: string) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const kept = followSeen(state, ctx, asked);
  if (!kept.ok || joins(state, ctx, kept.value.project)) return kept;
  return refuse("not_joined");
}

/** Sets a follow's last day, in a transaction of whoever asks. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export function setEndIn(state: State, tx: Transaction, ctx: CallContext, asked: string, day: string | null) {
  const held = followToChange(state, ctx, asked);
  if (!held.ok) return held;
  if (standsNow(state, held.value) !== "standing") return refuse("follow_standing");
  const refused = dayRefused(state, day);
  if (refused !== null) return refuse(refused);
  const { id } = held.value;
  const until = endBy(state, day, ctx.caller);
  runIn(tx, sql`UPDATE ${FOLLOWED} SET until = ${json(until)}, until_day = ${day} WHERE id = ${id}`);
  moved(state, tx, id, "end_set", ctx.caller, { day });
  return accept(id);
}

/** Stops a follow, in a transaction of whoever asks: whatever the caller's capability, and whoever relies on it. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export function stopIn(state: State, tx: Transaction, ctx: CallContext, asked: string, reason: string | null) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const held = followSeen(state, ctx, asked);
  if (!held.ok) return held;
  if (standsNow(state, held.value) !== "standing") return refuse("follow_standing");
  const { id } = held.value;
  standingInRecord(state, tx, ctx, id, "stopped");
  const line = moved(state, tx, id, "stopped", ctx.caller, {});
  if (reason !== null)
    runIn(tx, sql`INSERT INTO ${REASON} (entry, followed, words) VALUES (${line}, ${id}, ${reason})`);
  return accept(id);
}

// ---- the ops ----

/** The follow as an act leaves it, told its caller. */
const told = (state: State, ctx: CallContext, follow: FollowId): C.Follow => {
  const one = tellFollow(state, ctx, follow);
  if (one === null) throw new TypeError("following: a follow isn't there for the member who has just written it");
  return one;
};

/** Judges what a member or a proposal asks to be followed. */
export const judgeAsked = (state: State, ctx: CallContext, asked: Asked, isByName: boolean) =>
  asked.project !== null && !seesProject(ctx, asked.project)
    ? refuse("project_unknown")
    : judgeWhat(state, ctx, asked, isByName);
/** Judges the same but for its project, of which the caller has judged. */
export function judgeWhat(state: State, ctx: CallContext, asked: Omit<Asked, "project">, isByName: boolean) {
  const judged = judgeSubject(state, ctx, asked.subject, isByName);
  if (!judged.ok) return judged;
  if (judged.value.closed) return refuse("address_closed");
  const refused = dayRefused(state, asked.until);
  return refused === null ? accept(true) : refuse(refused);
}

export async function followRun(state: State, ctx: CallContext, asked: Asked) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const isByName = await asksByName(state, ctx, asked.subject);
  return actedBehind(state, ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const judged = judgeAsked(state, ctx, asked, isByName);
    if (!judged.ok) return judged;
    if (!joins(state, ctx, asked.project as Id<string> | null)) return refuse("not_joined");
    const { follow, stood } = followIn(state, tx, ctx, asked, null);
    return accept({ follow: told(state, ctx, follow), stood });
  });
}

export async function changeRun(
  state: State,
  ctx: CallContext,
  asked: {
    readonly follow: string;
    readonly version: string;
    readonly subject: FollowSubject;
    readonly settings: FollowSettings;
  },
) {
  const first = followToChange(state, ctx, asked.follow);
  if (!first.ok) return first;
  const isByName = await asksByName(state, ctx, asked.subject);
  return actedBehind(state, ctx, (tx) => {
    const held = followToChange(state, ctx, asked.follow);
    if (!held.ok) return held;
    const kept = held.value;
    if (recordOf(state, ctx, kept.id)?.version !== (asked.version as VersionKey)) return refuse("follow_moved_on");
    const judged = judgeSubject(state, ctx, asked.subject, isByName);
    if (!judged.ok) return judged;
    if (subjectKey(asked.subject) !== kept.key) return refuse("other_subject");
    endPassed(state, tx, kept);
    const { id, until, taken: from } = kept;
    const version = reviseRecord(state, tx, ctx, id, { subject: asked.subject, settings: asked.settings, from });
    rewrite(tx, id, asked, { by: ctx.caller, at: state.instant(), until, from });
    moved(state, tx, id, "changed", ctx.caller, { version, from: null });
    return accept(told(state, ctx, id));
  });
}

export async function endRun(
  state: State,
  ctx: CallContext,
  asked: { readonly follow: string; readonly until: string | null },
) {
  return acted(state, ctx, (tx) => {
    const set = setEndIn(state, tx, ctx, asked.follow, asked.until);
    return set.ok ? accept(told(state, ctx, set.value)) : set;
  });
}

export async function stopRun(
  state: State,
  ctx: CallContext,
  asked: { readonly follow: string; readonly reason: string | null },
) {
  return acted(state, ctx, (tx) => {
    const reason = asked.reason?.trim() ?? null;
    const stopped = stopIn(state, tx, ctx, asked.follow, reason);
    if (!stopped.ok) return stopped;
    if (reason !== null && isBlank(reason)) return refuse("reason_malformed");
    const size = reason === null ? 0 : sizeOf(reason);
    if (size > REASON_MAX) return refuse("reason_malformed", { facts: over(size, REASON_MAX) });
    return accept({ follow: stopped.value, stopped: state.instant() });
  });
}

/** Whether what is followed waits only for somebody to stand behind it. */
const isPausedForMember = (state: State, kept: Kept): boolean => {
  const [running = null] = runningOf(state.given.readings, [kept.id]);
  return (
    running !== null && !running.runs && running.why.some((why) => why === "member_gone" || why === "browser_unread")
  );
};

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export async function takeOverRun(state: State, ctx: CallContext, asked: { readonly followed: string }) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const kept = seenBy(state, ctx, asked.followed);
  if (kept === null) return refuse("follow_unknown");
  if (kept.kind === "follow" && !joins(state, ctx, kept.project)) return refuse("not_joined");
  if (standsNow(state, kept) !== "standing" || !isPausedForMember(state, kept)) return refuse("follow_standing");
  // Judged before the browser is kept, which alone would end a pause for want of the caller's own; and nothing is waited
  // for from there to the end of the transaction, so nothing can have changed.
  return actedBehind<{ readonly followed: FollowedId; readonly behind: Behind }, never>(state, ctx, (tx) => {
    const taken = { ...kept, member: ctx.caller, since: state.instant() };
    runIn(tx, sql`UPDATE ${FOLLOWED} SET member = ${taken.member}, since = ${taken.since} WHERE id = ${kept.id}`);
    moved(state, tx, kept.id, "taken_over", ctx.caller, { version: null, from: null });
    return accept({ followed: kept.id, behind: behindOf(state, taken) });
  });
}
