// What was opened, for whoever shows it, and what a case would open, for whoever is about to sign it.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Change, heldAndVisible, projectedBundle } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { type SealWeek, weekOf } from "@civicsmith/slice-seal-format";
import type { Network, OpeningMade, OpeningPosition, WeeksToOpen } from "../contract.ts";
import { firstChange, projectFeed, teamFeeds } from "./feeds.ts";
import { inJson, Kernel, lastEnded, text, weekBefore, whole } from "./kernel.ts";
import { GATHERED, LINES, OPENINGS, WEEKS } from "./tables.ts";

export const OPENINGS_PAGE_BYTES = 1_048_576;
const PAGE_MOST = 100;

export function openingsAfter(
  network: Network,
  after: OpeningPosition | null,
  limit: number,
): { readonly items: readonly OpeningMade[]; readonly next: OpeningPosition | null } {
  const kernel = Kernel.of(network);
  if (after !== null && !/^[1-9]\d{0,14}$/.test(after)) throw new TypeError("not a position openingsAfter gave");
  if (!Number.isSafeInteger(limit) || limit <= 0) return { items: [], next: after };
  const from = after === null ? 0 : Number(after);
  let size = 0;
  const within = kernel
    .rows(
      sql`SELECT write_order, bytes FROM ${OPENINGS} WHERE write_order > ${from} ORDER BY write_order LIMIT ${Math.min(limit, PAGE_MOST)}`,
    )
    // The first text always fits: an opening holds half of what a page does.
    .filter((row) => {
      size += whole(row, "bytes");
      return size <= OPENINGS_PAGE_BYTES;
    });
  const last = within.at(-1);
  if (last === undefined) return { items: [], next: after };
  const to = whole(last, "write_order");
  const items = kernel
    .rows(sql`SELECT * FROM ${OPENINGS} WHERE write_order > ${from} AND write_order <= ${to} ORDER BY write_order`)
    .map(
      (row): OpeningMade => ({
        case: text(row, "case_id") as Id<"CASE">,
        edition: whole(row, "edition"),
        week: text(row, "week") as SealWeek,
        at: text(row, "at") as Instant,
        text: text(row, "text"),
      }),
    );
  return { items, next: String(to) as OpeningPosition };
}

/** Whether the call sees the project in full. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function seesProject(kernel: Kernel, ctx: CallContext, project: Id<string>): boolean {
  const { projects } = ctx.sight;
  return projects === "all" ? (kernel.start.projects()?.includes(project) ?? false) : projects.includes(project);
}

/** Whether the call sees a record: a team-wide one, or one of a project it sees in full. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
const seesRecord = (kernel: Kernel, ctx: CallContext, project: Id<string>, record: Id<string>): boolean =>
  heldAndVisible(kernel.start.record, ctx, record).ok ||
  projectedBundle(kernel.start.projector, { project }, record).ok;

// That a document was shared with more projects gives no line, so no week is told as waiting for it.
const seesChange =
  (ctx: CallContext) =>
  ({ change, restrictedTo }: Change): boolean => {
    if (change === "widened") return false;
    const { projects } = ctx.sight;
    return restrictedTo === null || projects === "all" || restrictedTo.some((one) => projects.includes(one));
  };

/** Whether what is in the way of the weeks gathered is a focus not said. The projects unread since change nothing: but for
 *  that focus the week would have been sealed before. */
function awaitsFocus(kernel: Kernel): boolean {
  const gathering = kernel.mark("gathering") as SealWeek | null;
  const why = kernel.wait("seal")?.why;
  return (
    (why === "focus_unsaid" || why === "projects_unread") &&
    gathering !== null &&
    kernel.mark(`focus_asked ${gathering}`) !== null &&
    kernel.start.team() !== null
  );
}

/** The oldest ended week that still waits to be sealed, as far as the call can see: by a change in the project's feed
 *  or a team-wide one that the call sees; by a record it sees whose focus was not said; or by a line of the project's
 *  it sees, gathered and not sealed for another reason than a focus. What waits for anything else is not told, since
 *  that would tell of it. */
// canon:m3nb22 — A count is a disclosure
function oldestWaiting(kernel: Kernel, ctx: CallContext, project: Id<string>, last: SealWeek): SealWeek | null {
  const closed = kernel.closed() ?? "";
  const waiting = kernel
    .rows(sql`SELECT DISTINCT week, source FROM ${GATHERED} WHERE projects IS NULL`)
    .filter((row) => heldAndVisible(kernel.start.record, ctx, text(row, "source") as Id<string>).ok)
    .map((row) => text(row, "week") as SealWeek);
  if (!awaitsFocus(kernel)) {
    const line = kernel
      .rows(
        sql`SELECT DISTINCT week, place, source FROM ${GATHERED} WHERE EXISTS (SELECT 1 FROM json_each(projects) WHERE value = ${project}) ORDER BY week`,
      )
      .find(
        (row) => text(row, "place") === project || seesRecord(kernel, ctx, project, text(row, "source") as Id<string>),
      );
    if (line !== undefined) waiting.push(text(line, "week") as SealWeek);
  }
  for (const feed of [projectFeed(project), ...teamFeeds]) {
    const sees = seesChange(ctx);
    const first = firstChange(kernel, feed, (one) => weekOf(one.at) > closed && (feed.project !== null || sees(one)));
    if (first !== null) waiting.push(weekOf(first.at));
  }
  return waiting.filter((week) => week <= last).sort()[0] ?? null;
}

// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export function weeksToOpen(
  network: Network,
  ctx: CallContext,
  project: Id<string>,
  named: readonly Id<string>[],
): WeeksToOpen {
  const kernel = Kernel.of(network);
  if (ctx.class !== "interface" || !seesProject(kernel, ctx, project)) return { weeks: [], through: null };
  const last = lastEnded(kernel);
  const waiting = oldestWaiting(kernel, ctx, project, last);
  const seen = [...new Set(named)].filter((record) => seesRecord(kernel, ctx, project, record));
  const weeks = new Set<SealWeek>();
  for (const records of inJson(seen))
    for (const row of kernel.rows(
      sql`SELECT l.week FROM ${LINES} l JOIN ${WEEKS} w ON w.week = l.week WHERE l.project = ${project} AND l.record IN (SELECT value FROM json_each(${records})) UNION SELECT week FROM ${GATHERED} WHERE EXISTS (SELECT 1 FROM json_each(projects) WHERE value = ${project}) AND record IN (SELECT value FROM json_each(${records}))`,
    ))
      weeks.add(text(row, "week") as SealWeek);
  return {
    // A week whose lines are gathered and that waits only for a focus the call does not see is told as sealed.
    weeks: [...weeks].filter((week) => waiting === null || week < waiting).sort(),
    through: waiting === null ? last : weekBefore(waiting),
  };
}
