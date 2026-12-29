// What a week's lines are: read from the changes of that week and the versions they wrote, then given to projects by
// the focus of each team-wide record.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import {
  type Change,
  focusOf,
  type Projected,
  type ProjectorPosition,
  projectedBundle,
  projectedChanges,
  projectedVersion,
} from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type SealWeek, weekOf, weekSpan } from "@civicsmith/slice-seal-format";
import type { Network, RowWorked, WorkCounted } from "../contract.ts";
import {
  type ChangeFeed,
  type Feed,
  feedNamed,
  feedsFor,
  keepPosition,
  placeIn,
  positionOf,
  type RowFeed,
} from "./feeds.ts";
import { change, Kernel, text, whole } from "./kernel.ts";
import { GATHERED, PURGED, ROWS_GATHERED } from "./tables.ts";

const PAGE = 200;

/** How much a run may still do, in changes read, lines sealed and records asked after. */
export type Budget = { left: number };

type Line = { readonly source: Id<string>; readonly record: Id<string>; readonly kind: WorkCounted };

/** Whether a change is a member's work: an authored write in their own session. Sharing a document with more projects is
 *  none: a line for it would tell the first ones that something was done to it, which its history keeps from them. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
// canon:m3nb22 — A count is a disclosure
const isWork = (one: Change): boolean =>
  one.change !== "flagged" &&
  one.change !== "widened" &&
  one.class === "interface" &&
  one.writer?.writer === "authored";

/** The lines one change gives: its record, and what the version it made live cites. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
function linesOf(kernel: Kernel, feed: ChangeFeed, one: Change): readonly Line[] {
  if (!isWork(one)) return [];
  const itself: Line = { source: one.bundle, record: one.bundle, kind: "itself" };
  if (one.change !== "created" && one.change !== "revised" && one.change !== "accreted") return [itself];
  const version = projectedVersion(kernel.start.projector, feed.place, one.bundle, one.version);
  if (!version.ok || !version.value.becameLive) return [itself];
  const cited = version.value.edges
    .filter(({ status }) => status !== "severed")
    .map(({ target }): Line => ({ source: one.bundle, record: target, kind: "cited" }));
  return [itself, ...cited];
}

const isAfter = (one: Projected, week: SealWeek): boolean =>
  one.happened === "changed" && compareInstants(one.change.at, weekSpan(week).until) >= 0;

/** Reads a feed on to the end of a week, keeping that week's lines where it is still open, and returns whether it got
 *  there. Each page is kept with the position after it, so a run stopped goes on from there. */
export const gather = (kernel: Kernel, feed: Feed, week: SealWeek, open: boolean, budget: Budget): boolean =>
  "rows" in feed ? gatherRows(kernel, feed, week, open, budget) : gatherChanges(kernel, feed, week, open, budget);

/** Of what was done on rows, what a member did by their own act in a project gives that project a line for the row. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
function gatherRows(kernel: Kernel, feed: RowFeed, week: SealWeek, open: boolean, budget: Budget): boolean {
  const { until } = weekSpan(week);
  for (;;) {
    if (budget.left <= 0) return false;
    const page = feed.rows(placeIn(kernel, feed), PAGE);
    const later = page.findIndex(({ at }) => compareInstants(at, until) >= 0);
    const done = later < 0 ? page : page.slice(0, later);
    const last = done.at(-1);
    if (last === undefined) return true;
    kernel.write((tx) => {
      for (const one of done) if (open && weekOf(one.at) === week) keepRow(tx, one);
      keepPosition(tx, feed.name, String(last.position));
    });
    budget.left -= done.length;
    if (later >= 0) return true;
  }
}

/** Gathers what was done on rows up to now, of every week not closed yet, so that it travels in an export: the feeds it
 *  is read from do not. A copy put back finds them empty, so nothing is gathered twice. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function gatherWorked(network: Network): void {
  const kernel = Kernel.of(network);
  const closed = kernel.closed();
  for (const feed of feedsFor(kernel, kernel.start.projects())) {
    if (!("rows" in feed)) continue;
    for (;;) {
      const page = feed.rows(placeIn(kernel, feed), PAGE);
      const last = page.at(-1);
      if (last === undefined) break;
      kernel.write((tx) => {
        for (const done of page) if (closed === null || weekOf(done.at) > closed) keepRow(tx, done);
        keepPosition(tx, feed.name, String(last.position));
      });
    }
  }
}

/** Keeps the line that something done on a row gives, where a member did it by their own act in a project. */
function keepRow(tx: Transaction, { row, project, at, byMember }: RowWorked): void {
  if (byMember && project !== null)
    change(
      tx,
      sql`INSERT OR IGNORE INTO ${ROWS_GATHERED} (week, project, record) VALUES (${weekOf(at)}, ${project}, ${row})`,
    );
}

function gatherChanges(kernel: Kernel, feed: ChangeFeed, week: SealWeek, open: boolean, budget: Budget): boolean {
  const { projector } = kernel.start;
  for (;;) {
    if (budget.left <= 0) return false;
    const from = positionOf(kernel, feed.name) as ProjectorPosition | null;
    const page = projectedChanges(projector, feed.place, from, PAGE);
    const later = page.happened.findIndex((one) => isAfter(one, week));
    if (later === 0 || page.happened.length === 0) return true;
    // A position is given only after a whole page, so one that runs into the next week is read again up to it.
    const { happened, next } = later < 0 ? page : projectedChanges(projector, feed.place, from, later);
    const changes = happened.flatMap((one) => (one.happened === "changed" ? [one.change] : []));
    const own = open ? changes.filter((one) => weekOf(one.at) === week) : [];
    const read = own.map((one) => ({ one, lines: linesOf(kernel, feed, one) }));
    const purged = happened.flatMap((one) => (one.happened === "purged" ? [one.bundle] : []));
    kernel.write((tx) => {
      // canon:0c6kn6 — Purge
      for (const bundle of purged) {
        change(tx, sql`INSERT OR IGNORE INTO ${PURGED} (bundle) VALUES (${bundle})`);
        // A feed read before this one may have given a line for it.
        change(tx, sql`DELETE FROM ${GATHERED} WHERE record = ${bundle}`);
      }
      for (const { one, lines } of read) {
        for (const { source, record, kind } of lines) {
          if (record === feed.project) continue;
          change(
            tx,
            sql`INSERT OR IGNORE INTO ${GATHERED} (week, place, source, record, kind, projects) SELECT ${week}, ${feed.name}, ${source}, ${record}, ${kind}, ${feed.project === null ? null : JSON.stringify([feed.project])} WHERE NOT EXISTS (SELECT 1 FROM ${PURGED} WHERE bundle = ${record})`,
          );
        }
        if (one.change === "deleted")
          change(tx, sql`UPDATE ${GATHERED} SET gone = 1 WHERE week = ${week} AND source = ${one.bundle}`);
      }
      // An earlier week that still waits finds this in the feed no more: `limitedSince` reads on from the position kept.
      for (const one of changes)
        if (changesReaders(one))
          change(
            tx,
            sql`DELETE FROM ${GATHERED} WHERE source = ${one.bundle} AND projects IS NULL AND week < ${weekOf(one.at)}`,
          );
      if (next !== null) keepPosition(tx, feed.name, next);
    });
    budget.left -= happened.length;
    if (later > 0 || page.happened.length < PAGE) return true;
  }
}

/** Whether a change limited its record to projects or shared it with more, by which its focus may be another from then
 *  on: a document's focus is every project it was ever limited to. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
const changesReaders = ({ change }: Change): boolean => change === "restricted" || change === "widened";

/** When a record of a team-wide scope was last limited to projects, or shared with more, by a change not gathered yet, `null` where by none. */
export type LimitedSince = (place: string, source: Id<string>) => Instant | null;

/** Reads each feed once, on from where its gathering stands as it is first asked of, and answers by that for the run. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export function limitedSince(kernel: Kernel): LimitedSince {
  const read = new Map<string, ReadonlyMap<string, Instant>>();
  const readOn = (place: string): ReadonlyMap<string, Instant> => {
    const limited = new Map<string, Instant>();
    let position = positionOf(kernel, place) as ProjectorPosition | null;
    for (;;) {
      const { happened, next } = projectedChanges(kernel.start.projector, feedNamed(place).place, position, PAGE);
      for (const one of happened)
        if (one.happened === "changed" && changesReaders(one.change)) limited.set(one.change.bundle, one.change.at);
      if (happened.length < PAGE) return limited;
      position = next;
    }
  };
  return (place, source) => {
    const limited = read.get(place) ?? readOn(place);
    read.set(place, limited);
    return limited.get(source) ?? null;
  };
}

/** Whether a team-wide record was written again, limited to projects or shared with more since the week ended, so that
 *  its focus now may be another than it was then. Neither limiting nor sharing writes a version. */
function writtenSince(
  kernel: Kernel,
  limited: LimitedSince,
  place: string,
  source: Id<string>,
  gone: boolean,
  week: SealWeek,
): boolean {
  if (gone) return false;
  const live = projectedBundle(kernel.start.projector, feedNamed(place).place, source);
  if (!live.ok) return true;
  const { until } = weekSpan(week);
  if (compareInstants(live.value.promotedAt, until) >= 0) return true;
  const at = limited(place, source);
  return at !== null && compareInstants(at, until) >= 0;
}

/** Asks the focus of each team-wide record of the week that has not said it, keeps what is answered, and returns
 *  whether an owner could not say now. What belongs to no project held is dropped, and no line of a project names it. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export function askFocus(
  kernel: Kernel,
  week: SealWeek,
  projects: ReadonlySet<Id<string>>,
  limited: LimitedSince,
): boolean {
  let unsaid = false;
  const said: { readonly source: Id<string>; readonly projects: readonly Id<string>[] }[] = [];
  for (const row of kernel.rows(
    sql`SELECT source, place, max(gone) AS gone FROM ${GATHERED} WHERE week = ${week} AND projects IS NULL GROUP BY source, place ORDER BY source`,
  )) {
    const source = text(row, "source") as Id<string>;
    if (writtenSince(kernel, limited, text(row, "place"), source, whole(row, "gone") === 1, week)) {
      said.push({ source, projects: [] });
      continue;
    }
    const focus = focusOf(kernel.start.record, source);
    if (focus.ok) said.push({ source, projects: focus.value });
    else if (focus.code === "focus_unknown") unsaid = true;
    // An owner that registered no reader answers no later asking either, so its record is not waited for; it stays
    // among those whose focus was not said.
    else if (focus.code === "bundle_unknown") said.push({ source, projects: [] });
  }
  if (said.length > 0)
    kernel.write((tx) => {
      for (const { source, projects: named } of said) {
        // A record that is the project itself is its name, its settings or its members, which is not work.
        const counted = JSON.stringify(named.filter((project) => project !== source && projects.has(project)));
        change(
          tx,
          sql`UPDATE ${GATHERED} SET projects = (SELECT json_group_array(value) FROM json_each(${counted}) WHERE value <> record) WHERE week = ${week} AND source = ${source}`,
        );
      }
      change(tx, sql`DELETE FROM ${GATHERED} WHERE week = ${week} AND projects = '[]'`);
    });
  return unsaid;
}
