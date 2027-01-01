// A conflict with a record a member may not see: told to the projects that hold the side they do see, with nothing of
// the other; what those projects ask of each other; and what they say once each is named.
import {
  type ArgumentsMalformed,
  type CapabilityMissing,
  type NotASession,
  type PositionCode,
} from "@civicsmith/kernel-authority";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  type Candidate,
  candidateHeld,
  candidateRead,
  isNoConflict,
  type Standing,
  seesWhole,
  standingOf,
} from "./candidate.ts";
import { type Holder, holdersOf, holdersOfBoth, isKeptFromSome, liesAt } from "./holders.ts";
import { candidateId, drawn } from "./ids.ts";
import { CONTRADICTION_PAGE_MAX, REACH_MOST, TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, textOrLeft, textRead } from "./outcome.ts";
import { pageOf } from "./pages.ts";
import { orderAfter } from "./positions.ts";
import { newestFirst } from "./reading.ts";
import { Stated } from "./shown.ts";
import { Eyes } from "./sight.ts";
import { actRefused, type ContradictionState, isSession, positionRefused, runIn } from "./state.ts";
import { ASKED_WORDS, ASKING, EXCHANGE_GONE, GONE_WHY, NAMED, RESPONSE, RESPONSE_WORDS } from "./tables.ts";
import { idOf, limitOf, lineOf, textOrNull } from "./values.ts";
import { openToAll, tell } from "./write.ts";

// ---- what is asked between projects ----

/** Whether a conflict is one that a project may ask the others about, or did: a duty or a plurality, whoever judged it,
 *  that not every member may see whole. A lead is one only to a project that asked while it was more, so that what was
 *  said then can still be read. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
const isBetweenProjects = (whole: Eyes, one: Candidate, { weight }: Standing, project: string): boolean =>
  (weight !== "lead" || askers(whole.state, one.id).includes(project)) && isKeptFromSome(whole, one.a, one.b);
/** Whether a conflict stands still, as the whole record has it. */
export const isStanding = ({ state }: Standing): boolean =>
  state === "open" || state === "explained" || state === "taken_up";

const askers = (state: ContradictionState, candidate: string): readonly string[] =>
  state
    .rows(sql`SELECT project FROM ${ASKING} WHERE candidate = ${candidate} ORDER BY n`)
    .map((row) => String(row.project));
const namedIn = (state: ContradictionState, candidate: string): readonly string[] =>
  state
    .rows(sql`SELECT project FROM ${NAMED} WHERE candidate = ${candidate} ORDER BY project`)
    .map((row) => String(row.project));

/** Each time that what a project said as it asked, or in a response, was expunged, the latest first. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
const goneFrom = (
  state: ContradictionState,
  candidate: string,
  project: string,
  response: string | null,
): readonly C.WordsExpunged[] =>
  state
    .rows(
      sql`SELECT g.*, w.words FROM ${EXCHANGE_GONE} g LEFT JOIN ${GONE_WHY} w ON w.went = g.went WHERE g.candidate = ${candidate} AND g.project = ${project} AND g.response IS ${response} ORDER BY g.n DESC`,
    )
    .map((row) => ({
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      reason: textOrNull(row.words),
    }));

/** What the projects have asked of each other, as one of them is told. */
// canon:1249ha — Questions and some notices name the discoverable projects that draw on them
// canon:m3nb22 — A count is a disclosure
export function askingOf(whole: Eyes, one: Candidate, project: string): C.ConflictAsking {
  const { state } = whole;
  const own = state.row(sql`SELECT * FROM ${ASKING} WHERE candidate = ${one.id} AND project = ${project}`);
  const words = state.row(sql`SELECT words FROM ${ASKED_WORDS} WHERE candidate = ${one.id} AND project = ${project}`);
  const all = askers(state, one.id);
  const named = new Set(namedIn(state, one.id));
  const everyoneAsked = named.has(project);
  const concluding = [one.a, one.b].flatMap((side) => ("conclusion" in side ? [side.conclusion.project] : []));
  const found = new Set<Id<string>>(concluding.filter((other) => state.given.hidden(other)?.hidden === false));
  if (everyoneAsked) for (const other of named) found.add(idOf(other));
  found.delete(idOf(project));
  return {
    asked:
      own === null
        ? null
        : {
            by: String(own.by_actor) as Actor,
            at: String(own.at) as Instant,
            words: textOrNull(words?.words),
            expunged: goneFrom(state, one.id, project, null),
          },
    askedByAnother: all.some((other) => other !== project),
    named: [...found].sort(),
    everyoneAsked,
  };
}

/** How the asking stands for each of the caller's own projects that hold a side of a candidate they see whole. */
export function askingsOf(eyes: Eyes, one: Candidate): readonly C.AskingOf[] {
  const { whole } = eyes;
  if (!isSession(eyes.ctx)) return [];
  const standing = standingOf(eyes, one);
  return holdersOfBoth(whole, one.a, one.b)
    .filter(({ project }) => eyes.takesPart(project) && isBetweenProjects(whole, one, standing, project))
    .map(({ project }) => ({ project, ...askingOf(whole, one, project) }));
}

/** Names the projects holding a side of a conflict that stands to each other, once every one that is waited for has
 *  asked: from then on each that asks is named too. A member's own private matter that only rests on what others may see is not waited for. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:79rgdn — A member's own matter is seen by the member alone unless they add others, and a public pattern may start a team question
// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
export function settleNaming(
  whole: Eyes,
  tx: Transaction,
  one: Candidate,
  /** How it stands: to whoever asks, as they were told it does. */
  standing = standingOf(whole, one),
): boolean {
  const { state } = whole;
  const asked = askers(state, one.id);
  const named = namedIn(state, one.id);
  const isWaitedFor = ({ project, restsOnly }: Holder): boolean =>
    !(restsOnly && state.given.ownMatter(project)) && !asked.includes(project);
  if (asked.length < 2 || standing.weight === "lead" || !isStanding(standing)) return false;
  if (named.length === 0 && holdersOfBoth(whole, one.a, one.b).some(isWaitedFor)) return false;
  const fresh = asked.filter((project) => !named.includes(project));
  for (const project of fresh)
    runIn(tx, sql`INSERT INTO ${NAMED} (candidate, project, at) VALUES (${one.id}, ${project}, ${state.instant()})`);
  return fresh.length > 0;
}

// ---- what one project is told ----

type Told = {
  readonly one: Candidate;
  readonly standing: Standing;
  /** The side the project holds that the caller sees. */
  readonly side: C.Side;
  readonly name: C.SideName;
  /** Whether the caller sees the other side too. */
  readonly seesBoth: boolean;
};
/** A conflict of what a project holds that the caller, who takes part in it, may be told of; as it stands to them where
 *  they see both sides, so that nothing here says what a question they may not see decided. One judged in a run over a
 *  hidden project, that nobody has acted on, is told to nobody, but to a caller who sees it whole. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export function toldOf(eyes: Eyes, one: Candidate, project: string): Told | null {
  const { whole } = eyes;
  if (isNoConflict(one) || !seesWhole(whole, one) || (one.hides && !seesWhole(eyes, one))) return null;
  const names = (["a", "b"] as const).filter((name) => eyes.sees(one[name]));
  const holds = names.filter((name) => holdersOf(whole, one[name]).some((held) => held.project === project));
  const [name] = holds;
  if (name === undefined) return null;
  const seesBoth = names.length === 2;
  const standing = standingOf(seesBoth ? eyes : whole, one);
  if (!isBetweenProjects(whole, one, standing, project)) return null;
  return { one, standing, side: one[name], name, seesBoth };
}

/** How a conflict stands, as told to who may not see the other side: nothing of who ended it, how or why. One that is a
 *  lead again has ended. */
// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
export const unseenStanding = ({ standing, name }: Told): C.UnseenConflict["standing"] =>
  standing.weight === "lead"
    ? "ended"
    : isStanding(standing)
      ? "stands"
      : standing.decided?.said.wrong === name
        ? "side_found_wrong"
        : "ended";

/** Why a call may not read or act in a project's conflicts, `null` where it may. */
// canon:4f53bk — Sight is asked before position
const partRefused = (state: ContradictionState, ctx: CallContext, project: string) =>
  isSession(ctx) ? positionRefused(state, ctx, project) : ("not_a_session" as const);

// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:m3nb22 — A count is a disclosure
export async function unseenRun(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly project: string; readonly after: string | null; readonly limit: number },
): Answer<
  C.ContradictionPage<C.UnseenConflict>,
  ArgumentsMalformed | NotASession | PositionCode | C.PositionMalformed
> {
  const refused = partRefused(state, ctx, args.project);
  if (refused !== null) return refuse(refused);
  const list = ["unseen", args.project];
  const from = orderAfter(state, list, args.after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const eyes = new Eyes(state, ctx);
  const stated = new Stated(eyes);
  const page = await pageOf(
    state,
    list,
    newestFirst(state, from.value),
    limitOf(args.limit, CONTRADICTION_PAGE_MAX),
    async (row: Row): Promise<C.UnseenConflict | null> => {
      const told = toldOf(eyes, candidateRead(state, row), args.project);
      if (told === null || told.seesBoth) return null;
      return {
        candidate: told.one.id,
        side: await stated.side(told.side),
        ...liesAt(eyes, eyes.whole, told.side, args.project),
        standing: unseenStanding(told),
        ...askingOf(eyes.whole, told.one, args.project),
      };
    },
  );
  return accept(page);
}

type InProject = NotASession | CapabilityMissing | PositionCode | C.ConflictUnknown;
/** The conflict a member acts on for one of their projects. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function conflictFor(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly project: string; readonly candidate: string },
): Judged<Told & { readonly eyes: Eyes }, InProject> {
  const refused = actRefused(state, ctx) ?? positionRefused(state, ctx, args.project);
  if (refused !== null) return refuse(refused);
  return conflictRead(state, ctx, args);
}
function conflictRead(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly project: string; readonly candidate: string },
): Judged<Told & { readonly eyes: Eyes }, C.ConflictUnknown> {
  const eyes = new Eyes(state, ctx);
  const id = candidateId(args.candidate);
  const one = id === null ? null : candidateHeld(state, id);
  const told = one === null ? null : toldOf(eyes, one, args.project);
  return told === null ? refuse("conflict_unknown") : accept({ ...told, eyes });
}

// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export async function askRun(
  state: ContradictionState,
  ctx: CallContext,
  args: { readonly project: string; readonly candidate: string; readonly words: string | null },
): Answer<
  C.ConflictAsking & { readonly already: boolean },
  ArgumentsMalformed | InProject | C.ConflictEnded | C.TextMalformed
> {
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof askRun>> => {
    const told = conflictFor(state, ctx, args);
    if (!told.ok) return told;
    const { one } = told.value;
    const { project } = args;
    if (askers(state, one.id).includes(project))
      return accept({ ...askingOf(told.value.eyes.whole, one, project), already: true });
    if (unseenStanding(told.value) !== "stands") return refuse("conflict_ended");
    const words = textOrLeft("words", args.words, TEXT_MAX.asking);
    if (!words.ok) return words;
    runIn(
      tx,
      sql`INSERT INTO ${ASKING} (candidate, project, by_actor, at) VALUES (${one.id}, ${project}, ${ctx.caller}, ${state.instant()})`,
    );
    if (words.value !== null)
      runIn(
        tx,
        sql`INSERT INTO ${ASKED_WORDS} (candidate, project, words) VALUES (${one.id}, ${project}, ${words.value})`,
      );
    if (one.hides) {
      openToAll(tx, one);
      // What was told of it while it was hidden was passed over.
      tell(state, tx, one.id);
    }
    const whole = Eyes.whole(state);
    settleNaming(whole, tx, one, told.value.standing);
    return accept({ ...askingOf(whole, one, project), already: false });
  });
  if (done.ok) await arm(state.given.scheduler);
  return done;
}

// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
// canon:c8qt8r — A cover is a distinguishing label, never a legal name
export async function respondRun(
  state: ContradictionState,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly candidate: string;
    readonly text: string;
    readonly share: { readonly cover: boolean; readonly reach: string | null };
  },
): Answer<
  { readonly given: boolean },
  ArgumentsMalformed | InProject | C.ConflictEnded | C.NotAsked | C.ReachMalformed | C.TextMalformed
> {
  const byCover = args.share.cover && state.given.cover(ctx.caller) !== null ? 1 : null;
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof respondRun>> => {
    const told = conflictFor(state, ctx, args);
    if (!told.ok) return told;
    const { one } = told.value;
    const { project } = args;
    if (unseenStanding(told.value) !== "stands") return refuse("conflict_ended");
    if (!askers(state, one.id).includes(project)) return refuse("not_asked");
    const text = textRead("text", args.text, TEXT_MAX.response);
    if (!text.ok) return text;
    const reach = args.share.reach === null ? null : lineOf(args.share.reach, REACH_MOST);
    if (reach === null && args.share.reach !== null) return refuse("reach_malformed");
    const response = drawn(state.given.randomness);
    // No two of one project's stand at one instant, by which one is named to be expunged.
    const last = textOrNull(
      state.row(sql`SELECT max(at) AS at FROM ${RESPONSE} WHERE candidate = ${one.id} AND project = ${project}`)?.at,
    );
    const at = state.instantAfter(last);
    runIn(
      tx,
      sql`INSERT INTO ${RESPONSE} (response, candidate, project, by_actor, at) VALUES (${response}, ${one.id}, ${project}, ${ctx.caller}, ${at})`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${RESPONSE_WORDS} (response, candidate, project, words, by_cover, reach) VALUES (${response}, ${one.id}, ${project}, ${text.value}, ${byCover}, ${reach})`,
    );
    return accept({ given: namedIn(state, one.id).includes(project) });
  });
}

/** The others' responses a project is given: none before every project is named, itself among them. */
export function responsesTo(
  state: ContradictionState,
  candidate: string,
  project: string,
  before: number,
): readonly Row[] {
  const named = namedIn(state, candidate);
  const from = named.includes(project) ? [project, ...named] : [project];
  return state.rows(
    sql`SELECT r.*, w.words, w.by_cover, w.reach FROM ${RESPONSE} r LEFT JOIN ${RESPONSE_WORDS} w ON w.response = r.response WHERE r.candidate = ${candidate} AND r.project IN (SELECT value FROM json_each(${JSON.stringify(from)})) AND r.n < ${before} ORDER BY r.n DESC`,
  );
}

/** The cover a response shares, `null` for none. Whoever takes part in its project reads there who wrote it, so they are
 *  told that a cover was shared and not which; its writer, which. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
function coverShared(state: ContradictionState, eyes: Eyes, row: Row): C.ConflictResponse["cover"] {
  if (row.by_cover === null) return null;
  const by = String(row.by_actor) as Actor;
  const isTold = by === eyes.ctx.caller || !eyes.takesPart(String(row.project));
  return { name: isTold ? state.given.cover(by, String(row.at) as Instant) : null };
}

// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export async function responsesRun(
  state: ContradictionState,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly candidate: string;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<
  C.ContradictionPage<C.ConflictResponse>,
  ArgumentsMalformed | NotASession | PositionCode | C.ConflictUnknown | C.PositionMalformed
> {
  const refused = partRefused(state, ctx, args.project);
  if (refused !== null) return refuse(refused);
  const told = conflictRead(state, ctx, args);
  if (!told.ok) return told;
  const { one } = told.value;
  const list = ["responses", one.id, args.project];
  const from = orderAfter(state, list, args.after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const rows = responsesTo(state, one.id, args.project, from.value);
  const eyes = new Eyes(state, ctx);
  return accept(
    await pageOf(state, list, rows, limitOf(args.limit, CONTRADICTION_PAGE_MAX), (row) => ({
      project: idOf(row.project),
      text: textOrNull(row.words),
      cover: coverShared(state, eyes, row),
      reach: textOrNull(row.reach),
      at: String(row.at) as Instant,
      by: row.project === args.project ? (String(row.by_actor) as Actor) : null,
      expunged: row.project === args.project ? goneFrom(state, one.id, args.project, String(row.response)) : [],
    })),
  );
}
