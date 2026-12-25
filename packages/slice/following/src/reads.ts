// What is told of what is followed: a list, one follow, and the history of one. When it is read, and why not, and what
// came is asked of `slice/follow-readings`; the rest stands in the row.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { dueAmong, type FollowedId, type FollowId, type ReadingsTold, toldOf } from "@civicsmith/slice-follow-readings";
import { fetchingPause, OPERATIONS_PAGE_MAX, type PauseNow } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { recordOf } from "./bundle.ts";
import {
  behindOf,
  type Kept,
  keptOf,
  orderAfter,
  positionAt,
  reliedOn,
  type State,
  seenBy,
  seesProject,
} from "./state.ts";
import { ENTRY, FOLLOWED, REASON } from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";

/** How the pause of unattended fetching stands, as every page says. */
export function pauseNow(state: State): PauseNow {
  const pause = fetchingPause(state.given.acts);
  return pause.ok ? pause.value : pause.code;
}

// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function tell(state: State, ctx: CallContext, kept: Kept | null, told: ReadingsTold): C.Follow | null {
  if (kept?.kind !== "follow") return null;
  const record = recordOf(state, ctx, kept.id);
  if (record === null) return null;
  const { running, last, lastReached, failing, progress } = told;
  return {
    follow: kept.id,
    version: record.version,
    subject: kept.reads,
    settings: kept.settings,
    project: kept.project,
    from: kept.taken,
    behind: behindOf(state, kept),
    running,
    until: kept.until,
    last,
    lastReached,
    failing,
    progress,
    reliedOn: reliedOn(state, ctx, [kept.id])[0] === true,
  };
}
const keptOne = (state: State, id: FollowedId): Kept | null => keptOf(state, [id])[0] ?? null;

/** One follow as the call sees it, `null` for one that isn't there for it. */
export function tellFollow(state: State, ctx: CallContext, follow: FollowId): C.Follow | null {
  const [told = null] = toldOf(state.given.readings, ctx, [follow]);
  return told === null ? null : tell(state, ctx, keptOne(state, follow), told);
}

/** The follows of a project, about one thing, or both; `null` for no such bound. */
function amongThem(state: State, project: string | null, about: string | null): readonly FollowId[] | null {
  if (project === null && about === null) return null;
  const of =
    about === null
      ? sql`SELECT id FROM ${FOLLOWED} WHERE kind = 'follow' AND project = ${project} ORDER BY id`
      : sql`SELECT id FROM ${FOLLOWED} WHERE kind = 'follow' AND about = ${about} AND (${project} IS NULL OR project = ${project}) ORDER BY id`;
  return state.rows(of).map(({ id }) => String(id) as FollowId);
}

export async function followsRun(
  state: State,
  ctx: CallContext,
  asked: {
    readonly which: "all" | "running" | "due" | "not_running" | "changed";
    readonly of: string | null;
    readonly project: string | null;
    readonly about: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
) {
  const { which, of, project, about, after, limit } = asked;
  if (project !== null && !seesProject(ctx, project)) return refuse("project_unknown");
  const among = amongThem(state, project, about);
  return dueAmong(state.given.readings, ctx, { of: "follows", which, among, after, limit }, (followed, told) => {
    const kept = keptOne(state, followed);
    return kept?.kind === "follow" && (of === null || kept.reads.of === of) ? tell(state, ctx, kept, told) : null;
  });
}

/** One line of a history. A reason that was expunged isn't there, so the line reads as though none was given. */
const entryIn = (row: Row): C.FollowEntry =>
  ({
    at: String(row.at) as Instant,
    by: row.by_actor === null ? null : (String(row.by_actor) as Actor),
    did: String(row.did),
    ...(JSON.parse(String(row.said)) as object),
    ...(row.did === "stopped" ? { reason: row.words === null ? null : String(row.words) } : {}),
  }) as unknown as C.FollowEntry;

export async function historyRun(
  state: State,
  ctx: CallContext,
  asked: { readonly followed: string; readonly after: string | null; readonly limit: number },
) {
  const kept = seenBy(state, ctx, asked.followed);
  if (kept === null) return refuse("follow_unknown");
  const list: Id<string> = kept.id;
  const from = orderAfter(state, list, asked.after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const limit = limitOf(asked.limit, OPERATIONS_PAGE_MAX);
  const found = state.rows(
    sql`SELECT e.*, r.words FROM ${ENTRY} e LEFT JOIN ${REASON} r ON r.entry = e.n WHERE e.followed = ${kept.id} AND e.n < ${from.value} ORDER BY e.n DESC LIMIT ${limit + 1}`,
  );
  const page = found.slice(0, limit);
  const last = page.at(-1);
  const next = found.length > limit && last !== undefined ? positionAt(state, list, Number(last.n)) : null;
  return accept({ items: page.map(entryIn), next, paused: pauseNow(state) });
}
