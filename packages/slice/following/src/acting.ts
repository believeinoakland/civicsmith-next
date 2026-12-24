// What members do to a follow or a policy's watch: following a thing, changing how, until when and by whom, and stopping
// it. Each is judged and written in one transaction, with nothing awaited between.
import { keepBrowser } from "@civicsmith/intake-fetch";
import type { CapabilityMissing, NotASession, NotJoined } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { VersionKey } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DayRefused } from "@civicsmith/slice-operations";
import type { AddressClosed, Behind, ReasonMalformed, TakenUp } from "@civicsmith/slice-standing-acts";
import type {
  Follow,
  FollowedId,
  FollowId,
  FollowMovedOn,
  FollowSettings,
  FollowStanding,
  FollowSubject,
  FollowUnknown,
  OtherSubject,
  PolicyStands,
  ProjectUnknown,
  SubjectRefused,
} from "../contract.ts";
import { keyOf } from "./address.ts";
import { createBundle, moveBundle, reviseBundle } from "./bundles.ts";
import { followNow } from "./following.ts";
import { note } from "./history.ts";
import { accept, refuse } from "./outcome.ts";
import { takeOut } from "./portal.ts";
import { cutShort, dropSteps } from "./reading.ts";
import { behindOf, endOf, isDayToCome, isLive, plan } from "./schedule.ts";
import { followedRow, isPolicy, ownSession, seenFollowed, seesHeldProject } from "./sight.ts";
import { type FollowingState, runIn } from "./state.ts";
import { aboutOf, closedFault, judgeSubject, subjectKey } from "./subjects.ts";
import { FOLLOWED } from "./tables.ts";
import { everyMs, REASON_MAX, said, written, writtenOrNull } from "./values.ts";

// ---- who may act ----

export const mayAct = (ctx: CallContext): NotASession | null => (ownSession(ctx) ? null : "not_a_session");
export const mayContribute = (state: FollowingState, ctx: CallContext): CapabilityMissing | null =>
  state.given.contribute(ctx) ? null : "capability_missing";

/** Whether the caller takes part in the project, `null` standing for none. */
// canon:9vkpjy — Every act on a project checks the actor's own position
export function mayJoinIn(
  state: FollowingState,
  ctx: CallContext,
  project: string | null,
): ProjectUnknown | NotJoined | null {
  if (project === null) return null;
  if (!seesHeldProject(state, ctx, project)) return "project_unknown";
  const position = state.given.position(ctx, project as Id<string>);
  if (position === null) return "project_unknown";
  return position === "joined" || position === "owner" ? null : "not_joined";
}

/** Whether the caller takes part in the project of something followed that they see. */
export const hasJoined = (state: FollowingState, ctx: CallContext, row: Row): NotJoined | null =>
  mayJoinIn(state, ctx, row.project === null ? null : String(row.project)) === null ? null : "not_joined";

/** Has what the caller's own browser presents kept, for what will be fetched in their name when they are not there. */
export const keep = (state: FollowingState, ctx: CallContext): void => keepBrowser(state.given.fetching, ctx);

// ---- following ----

export type FollowAsked = {
  readonly subject: FollowSubject;
  readonly settings: FollowSettings;
  readonly project: string | null;
  readonly until: string | null;
};

type AskedCode = SubjectRefused | AddressClosed | ProjectUnknown | NotJoined | DayRefused;

/** Judges what is asked of a new follow. `joining` is whether the caller must take part in its project. */
export function judgeAsked(
  state: FollowingState,
  ctx: CallContext,
  { subject, project, until }: FollowAsked,
  joining: boolean,
): Outcome<true, AskedCode> {
  const joined = mayJoinIn(state, ctx, project);
  if (joined === "project_unknown" || (joined !== null && joining)) return refuse(joined);
  const judged = judgeSubject(state, ctx, subject);
  if (!judged.ok) return judged;
  const closed = closedFault(state, subject);
  if (closed !== null) return refuse(closed);
  return until !== null && !isDayToCome(state, until) ? refuse("day_refused") : accept(true);
}

/** The follow a project has of a subject, or the team at large where it is `null`. */
const followOf = (state: FollowingState, project: string | null, subject: FollowSubject): Row | null =>
  state.row(
    sql`SELECT * FROM ${FOLLOWED} WHERE kind = ${subject.of} AND subject_key = ${subjectKey(subject)} AND project IS ${project} ORDER BY seq LIMIT 1`,
  );

/** Puts the caller behind something followed, from now on. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
const standBehind = (state: FollowingState, tx: Transaction, ctx: CallContext, followed: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${FOLLOWED} SET behind = ${ctx.caller}, behind_at = ${state.instant()}, blocked = NULL WHERE followed = ${followed}`,
  );

function writeEnd(
  state: FollowingState,
  tx: Transaction,
  ctx: CallContext,
  followed: string,
  day: string | null,
): void {
  const isSet = day !== null;
  runIn(
    tx,
    sql`UPDATE ${FOLLOWED} SET ended_day = ${day}, ended_by = ${isSet ? ctx.caller : null}, ended_at = ${isSet ? state.instant() : null}, ended_ms = ${isSet ? endOf(state, day) : null}, ended_noted = 0 WHERE followed = ${followed}`,
  );
  note(state, tx, followed, ctx.caller, { did: "end_set", day });
}

/** Writes what a follow says on its row. */
const writeSubject = (
  tx: Transaction,
  followed: string,
  { subject, settings }: Pick<FollowAsked, "subject" | "settings">,
): void =>
  void runIn(
    tx,
    sql`UPDATE ${FOLLOWED} SET subject = ${written(subject)}, settings = ${written(settings)}, subject_key = ${subjectKey(subject)}, about = ${aboutOf(subject)}, every_ms = ${everyMs(settings.every)}, barred = NULL WHERE followed = ${followed}`,
  );

/** Follows a subject as judged, answering the follow, and whether it stood already. */
// canon:j9myxw — Follow
// canon:c7fqcp — Standing intent takes two forms, both recorded state written by a member
export function follow(
  state: FollowingState,
  tx: Transaction,
  ctx: CallContext,
  { subject, settings, project, until }: FollowAsked,
  from: TakenUp | null,
): { readonly follow: string; readonly stood: boolean } {
  const held = followOf(state, project, subject);
  if (held !== null && isLive(state, held)) {
    const stood = String(held.followed);
    // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
    if (from !== null)
      note(state, tx, stood, ctx.caller, { did: "taken_up", version: String(held.version) as VersionKey, from });
    return { follow: stood, stood: true };
  }
  const document = { project, subject, settings, behind: ctx.caller, from };
  const now = state.now();
  if (held === null) {
    const { follow: made, version } = createBundle(state, tx, ctx, document);
    runIn(
      tx,
      sql`INSERT INTO ${FOLLOWED} (followed, kind, project, state, version, subject, settings, subject_key, about, began, behind, behind_at, set_ms, every_ms) VALUES (${made}, ${subject.of}, ${project}, 'standing', ${version}, ${written(subject)}, ${written(settings)}, ${subjectKey(subject)}, ${aboutOf(subject)}, ${writtenOrNull(from)}, ${ctx.caller}, ${state.instant()}, ${now}, ${everyMs(settings.every)})`,
    );
    note(state, tx, made, ctx.caller, { did: "made", version, from });
    if (until !== null) writeEnd(state, tx, ctx, made, until);
    plan(state, tx, made);
    return { follow: made, stood: false };
  }
  const name = String(held.followed);
  reviseBundle(state, tx, ctx, name, () => document);
  const version = moveBundle(state, tx, ctx, name, "standing");
  writeSubject(tx, name, { subject, settings });
  runIn(
    tx,
    sql`UPDATE ${FOLLOWED} SET state = 'standing', version = ${version}, began = ${writtenOrNull(from)}, set_ms = ${now}, read_ms = NULL, hold_ms = NULL, idle = NULL WHERE followed = ${name}`,
  );
  standBehind(state, tx, ctx, name);
  note(state, tx, name, ctx.caller, { did: "set_going", version, from });
  if (until !== null || held.ended_day !== null) writeEnd(state, tx, ctx, name, until);
  // What was still being read as it ended was asked for as it then stood.
  cutShort(state, tx, name);
  plan(state, tx, name);
  return { follow: name, stood: false };
}

export async function followSubject(
  state: FollowingState,
  ctx: CallContext,
  asked: FollowAsked,
): Promise<Outcome<{ readonly follow: Follow; readonly stood: boolean }, AskedCode>> {
  const judged = judgeAsked(state, ctx, asked, true);
  if (!judged.ok) return judged;
  keep(state, ctx);
  const done = state.write(ctx.caller, (tx) => follow(state, tx, ctx, asked, null));
  await state.arm();
  return accept({ follow: followNow(state, ctx, done.follow), stood: done.stood });
}

// ---- changing one ----

/** A follow that the caller sees and takes part in; a policy's watch is none that anybody changes. */
function theirs(
  state: FollowingState,
  ctx: CallContext,
  follow: string,
): Outcome<Row, FollowUnknown | PolicyStands | NotJoined> {
  const row = seenFollowed(state, ctx, follow);
  if (row === null) return refuse("follow_unknown");
  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  if (isPolicy(row)) return refuse("policy_stands");
  const joined = hasJoined(state, ctx, row);
  return joined === null ? accept(row) : refuse(joined);
}

export async function changeFollow(
  state: FollowingState,
  ctx: CallContext,
  {
    follow: name,
    version,
    subject,
    settings,
  }: {
    readonly follow: string;
    readonly version: string;
    readonly subject: FollowSubject;
    readonly settings: FollowSettings;
  },
): Promise<Outcome<Follow, FollowUnknown | PolicyStands | NotJoined | FollowMovedOn | SubjectRefused | OtherSubject>> {
  const row = theirs(state, ctx, name);
  if (!row.ok) return row;
  if (row.value.version !== version) return refuse("follow_moved_on");
  if (row.value.kind !== subject.of || row.value.subject_key !== subjectKey(subject)) return refuse("other_subject");
  const judged = judgeSubject(state, ctx, subject);
  if (!judged.ok) return judged;
  keep(state, ctx);
  state.write(ctx.caller, (tx) => {
    const revised = reviseBundle(state, tx, ctx, name, (before) => ({
      ...before,
      subject,
      settings,
      behind: ctx.caller,
    }));
    writeSubject(tx, name, { subject, settings });
    runIn(tx, sql`UPDATE ${FOLLOWED} SET version = ${revised} WHERE followed = ${name}`);
    standBehind(state, tx, ctx, name);
    note(state, tx, name, ctx.caller, { did: "changed", version: revised, from: null });
    if (subject.of === "body") cutShort(state, tx, name);
    if (subject.of === "policy_portal") {
      takeOut(tx, name, subject);
      dropSteps(state, tx, name, subject.listings.map(keyOf));
    }
    plan(state, tx, name);
  });
  await state.arm();
  return accept(followNow(state, ctx, name));
}

/** Sets the last day of a follow that stands. */
export const setEnd = (
  state: FollowingState,
  tx: Transaction,
  ctx: CallContext,
  followed: string,
  day: string | null,
): void => {
  writeEnd(state, tx, ctx, followed, day);
  plan(state, tx, followed);
};

// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export async function setFollowEnd(
  state: FollowingState,
  ctx: CallContext,
  { follow: name, until }: { readonly follow: string; readonly until: string | null },
): Promise<Outcome<Follow, FollowUnknown | PolicyStands | NotJoined | FollowStanding | DayRefused>> {
  const row = theirs(state, ctx, name);
  if (!row.ok) return row;
  if (!isLive(state, row.value)) return refuse("follow_standing");
  if (until !== null && !isDayToCome(state, until)) return refuse("day_refused");
  state.write(ctx.caller, (tx) => setEnd(state, tx, ctx, name, until));
  await state.arm();
  return accept(followNow(state, ctx, name));
}

// ---- stopping and taking over ----

/** Stops a follow, by the caller's own act. */
export function stop(
  state: FollowingState,
  tx: Transaction,
  ctx: CallContext,
  followed: string,
  reason: string | null,
): void {
  const version = moveBundle(state, tx, ctx, followed, "stopped");
  runIn(
    tx,
    sql`UPDATE ${FOLLOWED} SET state = 'stopped', version = ${version}, idle = NULL, hold_ms = NULL WHERE followed = ${followed}`,
  );
  note(state, tx, followed, ctx.caller, { did: "stopped", reason });
  cutShort(state, tx, followed);
  plan(state, tx, followed);
}

// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export async function stopFollow(
  state: FollowingState,
  ctx: CallContext,
  { follow: name, reason }: { readonly follow: string; readonly reason: string | null },
): Promise<
  Outcome<
    { readonly follow: FollowId; readonly stopped: ReturnType<FollowingState["instant"]> },
    FollowUnknown | PolicyStands | FollowStanding | ReasonMalformed
  >
> {
  const row = seenFollowed(state, ctx, name);
  if (row === null) return refuse("follow_unknown");
  if (isPolicy(row)) return refuse("policy_stands");
  if (!isLive(state, row)) return refuse("follow_standing");
  if (reason !== null && !said(reason, REASON_MAX)) return refuse("reason_malformed");
  const stopped = state.instant();
  state.write(ctx.caller, (tx) => stop(state, tx, ctx, name, reason));
  return accept({ follow: name as FollowId, stopped });
}

/** Whether something followed waits for somebody to stand behind it: its member left, or their browser was never
 *  read. */
export const isAbandoned = (state: FollowingState, row: Row): boolean =>
  isLive(state, row) && (behindOf(state, row).active !== true || row.blocked !== null);

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export async function takeOverFollow(
  state: FollowingState,
  ctx: CallContext,
  { followed }: { readonly followed: string },
): Promise<
  Outcome<{ readonly followed: FollowedId; readonly behind: Behind }, FollowUnknown | NotJoined | FollowStanding>
> {
  const row = seenFollowed(state, ctx, followed);
  if (row === null) return refuse("follow_unknown");
  const joined = hasJoined(state, ctx, row);
  if (joined !== null) return refuse(joined);
  if (!isAbandoned(state, row)) return refuse("follow_standing");
  keep(state, ctx);
  state.write(ctx.caller, (tx) => {
    const version = isPolicy(row)
      ? null
      : reviseBundle(state, tx, ctx, followed, (before) => ({ ...before, behind: ctx.caller }));
    if (version !== null) runIn(tx, sql`UPDATE ${FOLLOWED} SET version = ${version} WHERE followed = ${followed}`);
    standBehind(state, tx, ctx, followed);
    note(state, tx, followed, ctx.caller, { did: "taken_over", version: version as VersionKey | null, from: null });
    plan(state, tx, followed);
  });
  await state.arm();
  return accept({
    followed: followed as FollowedId,
    behind: behindOf(state, followedRow(state, followed) ?? row),
  });
}
