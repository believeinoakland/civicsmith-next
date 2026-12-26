// The feeds the week is read from: the record's changes in each team-wide scope but the published, and in each project;
// and what was done on steps, on each project's drafts and on preparing its cases, on hypotheses and what was noticed,
// on aspirations and goals, on cures of a breach, and on actions and their dates, which their packages keep as rows.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Change, type ProjectorPlace, type ProjectorPosition, projectedChanges } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type SealWeek, weekOf } from "@civicsmith/slice-seal-format";
import type { RowsWorked } from "../contract.ts";
import { change, type Kernel, lastEnded, text, textOrNull } from "./kernel.ts";
import { POSITIONS, ROWS_GATHERED } from "./tables.ts";

/** A feed of the record's changes: the name its position is kept by, and where a projector reads it. */
export type ChangeFeed = { readonly name: string; readonly place: ProjectorPlace; readonly project: Id<string> | null };

/** A feed of what was done on rows: the name its position is kept by, and its reader. */
export type RowFeed = { readonly name: string; readonly rows: RowsWorked };
export type Feed = ChangeFeed | RowFeed;

const STEPS = "steps";
const UNDERSTANDING = "understanding";
const ASPIRATIONS = "aspirations";
const CURES = "cures";
const ACTIONS = "actions";
const DATES = "dates";
/** What is read for each project apart: the name of each feed is one of these and the project's id. */
const OF_A_PROJECT = { drafts: "drafts ", evidence: "evidence ", checks: "checks ", prepared: "prepared " } as const;
const TEAM_WIDE = ["head", "corpus", "meaning"] as const;
const PAGE = 500;

export const teamFeeds: readonly ChangeFeed[] = TEAM_WIDE.map((scope) => ({
  name: scope,
  place: { scope },
  project: null,
}));
export const projectFeed = (project: Id<string>): ChangeFeed => ({ name: project, place: { project }, project });

/** The feed of the record's changes of that name. */
export const feedNamed = (name: string): ChangeFeed =>
  teamFeeds.find((feed) => feed.name === name) ?? projectFeed(name as Id<string>);

/** Every feed, or only those of the projects seen before where the projects cannot be read now. */
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
export function feedsFor(kernel: Kernel, projects: readonly Id<string>[] | null): readonly Feed[] {
  const { steps, drafts, preparations, understanding, aspirations, cures, actions, dates } = kernel.start.worked;
  const of = (held: readonly Id<string>[]): readonly Feed[] => [
    ...teamFeeds,
    ...held.map(projectFeed),
    { name: STEPS, rows: steps },
    { name: UNDERSTANDING, rows: understanding },
    { name: ASPIRATIONS, rows: aspirations },
    { name: CURES, rows: cures },
    { name: ACTIONS, rows: actions },
    { name: DATES, rows: dates },
    ...held.flatMap((project) => {
      const rows = { drafts: drafts(project), ...preparations(project) };
      const kinds = Object.keys(OF_A_PROJECT) as readonly (keyof typeof OF_A_PROJECT)[];
      return kinds.map((kind) => ({ name: OF_A_PROJECT[kind] + project, rows: rows[kind] }));
    }),
  ];
  if (projects !== null) return of(projects);
  const read = kernel.rows(sql`SELECT feed FROM ${POSITIONS} ORDER BY feed`).map((row) => text(row, "feed"));
  const others: readonly string[] = [
    "published",
    STEPS,
    UNDERSTANDING,
    ASPIRATIONS,
    CURES,
    ACTIONS,
    DATES,
    ...TEAM_WIDE,
  ];
  const isApart = (name: string) => Object.values(OF_A_PROJECT).some((kind) => name.startsWith(kind));
  return of(read.filter((name) => !others.includes(name) && !isApart(name)).map((name) => name as Id<string>));
}

export function positionOf(kernel: Kernel, feed: string): string | null {
  const row = kernel.one(sql`SELECT position FROM ${POSITIONS} WHERE feed = ${feed}`);
  return row === null ? null : textOrNull(row, "position");
}

/** Keeps the name of each project seen, so that its feed is still found while the projects cannot be read. */
export function keepProjects(kernel: Kernel, projects: readonly Id<string>[]): void {
  const kept = new Set(kernel.rows(sql`SELECT feed FROM ${POSITIONS}`).map((row) => text(row, "feed")));
  const unkept = projects.filter((project) => !kept.has(project));
  if (unkept.length > 0)
    kernel.write((tx) => {
      for (const project of unkept) change(tx, sql`INSERT INTO ${POSITIONS} (feed) VALUES (${project})`);
    });
}

export const keepPosition = (tx: Transaction, feed: string, position: string): void =>
  change(tx, sql`INSERT OR REPLACE INTO ${POSITIONS} (feed, position) VALUES (${feed}, ${position})`);

/** The first change of a feed not gathered yet that is wanted, or `null`. The first row alone is read where it is the
 *  answer. */
export function firstChange(kernel: Kernel, feed: ChangeFeed, wanted: (change: Change) => boolean): Change | null {
  let position = positionOf(kernel, feed.name) as ProjectorPosition | null;
  for (let limit = 1; ; limit = PAGE) {
    const { happened, next } = projectedChanges(kernel.start.projector, feed.place, position, limit);
    if (happened.length === 0) return null;
    for (const one of happened) if (one.happened === "changed" && wanted(one.change)) return one.change;
    position = next;
  }
}

/** The place in a feed of rows its reading stands at, `null` at its start. */
export function placeIn(kernel: Kernel, feed: RowFeed): number | null {
  const position = positionOf(kernel, feed.name);
  return position === null ? null : Number(position);
}

/** The week of the first change of a feed not gathered yet, whoever made it, or `null`; after one given, where one is. */
export function firstUngathered(kernel: Kernel, feed: Feed, after: SealWeek | null = null): SealWeek | null {
  const isWanted = (at: Instant): boolean => after === null || weekOf(at) > after;
  if (!("rows" in feed)) {
    const first = firstChange(kernel, feed, ({ at }) => isWanted(at));
    return first === null ? null : weekOf(first.at);
  }
  let position = placeIn(kernel, feed);
  for (let limit = 1; ; limit = PAGE) {
    const done = feed.rows(position, limit);
    const first = done.find(({ at }) => isWanted(at));
    if (first !== undefined) return weekOf(first.at);
    const last = done.at(-1);
    if (last === undefined) return null;
    position = last.position;
  }
}

/** The oldest ended week with a change not gathered yet, whoever made it, or with work on rows that an export had
 *  gathered, or `null`; by the feeds, of the weeks after one given, where one is. A copy made from an export reads its
 *  feeds again, so the first change of a feed may be of a closed week. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export const oldestUnsealed = (
  kernel: Kernel,
  feeds: readonly Feed[],
  after: SealWeek | null = null,
): SealWeek | null => {
  const [gathered, unread] = [rowsGathered(kernel), oldestUngathered(kernel, feeds, after)];
  return gathered !== null && gathered <= lastEnded(kernel) && (unread === null || gathered < unread)
    ? gathered
    : unread;
};

/** The first week not closed that has work on rows gathered, or `null`: their feeds tell of it no more. */
export function rowsGathered(kernel: Kernel): SealWeek | null {
  const row = kernel.one(sql`SELECT min(week) AS week FROM ${ROWS_GATHERED} WHERE week > ${kernel.closed() ?? ""}`);
  return row === null ? null : (textOrNull(row, "week") as SealWeek | null);
}

/** The oldest ended week with a change not gathered yet, by the feeds alone. */
export function oldestUngathered(
  kernel: Kernel,
  feeds: readonly Feed[],
  after: SealWeek | null = null,
): SealWeek | null {
  const last = lastEnded(kernel);
  let oldest: SealWeek | null = null;
  for (const feed of feeds) {
    const week = firstUngathered(kernel, feed, after);
    if (week !== null && week <= last && (oldest === null || week < oldest)) oldest = week;
  }
  return oldest;
}
