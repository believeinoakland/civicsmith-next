// The change feeds the week is read from: each team-wide scope's but the published, and each project's.
import type { Id } from "@civicsmith/kernel-grammar";
import { type Change, type ProjectorPlace, type ProjectorPosition, projectedChanges } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type SealWeek, weekOf } from "@civicsmith/slice-seal-format";
import { change, type Kernel, lastEnded, text, textOrNull } from "./kernel.ts";
import { POSITIONS } from "./tables.ts";

/** A feed: the name its position is kept by, and where a projector reads it. */
export type Feed = { readonly name: string; readonly place: ProjectorPlace; readonly project: Id<string> | null };

const TEAM_WIDE = ["head", "corpus", "meaning"] as const;
const PAGE = 500;

export const teamFeeds: readonly Feed[] = TEAM_WIDE.map((scope) => ({ name: scope, place: { scope }, project: null }));
export const projectFeed = (project: Id<string>): Feed => ({ name: project, place: { project }, project });

/** The feed of that name. */
export const feedNamed = (name: string): Feed =>
  teamFeeds.find((feed) => feed.name === name) ?? projectFeed(name as Id<string>);

/** Every feed, or only those of the projects seen before where the projects cannot be read now. */
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
export function feedsFor(kernel: Kernel, projects: readonly Id<string>[] | null): readonly Feed[] {
  if (projects !== null) return [...teamFeeds, ...projects.map(projectFeed)];
  const read = kernel.rows(sql`SELECT feed FROM ${POSITIONS} ORDER BY feed`).map((row) => text(row, "feed"));
  return [
    ...teamFeeds,
    ...read.filter((name) => name !== "published" && !teamFeeds.some((feed) => feed.name === name)).map(feedNamed),
  ];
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
export function firstChange(kernel: Kernel, feed: Feed, wanted: (change: Change) => boolean): Change | null {
  let position = positionOf(kernel, feed.name) as ProjectorPosition | null;
  for (let limit = 1; ; limit = PAGE) {
    const { happened, next } = projectedChanges(kernel.start.projector, feed.place, position, limit);
    if (happened.length === 0) return null;
    for (const one of happened) if (one.happened === "changed" && wanted(one.change)) return one.change;
    position = next;
  }
}

/** The week of the first change of a feed not gathered yet, whoever made it, or `null`. */
export function firstUngathered(kernel: Kernel, feed: Feed): SealWeek | null {
  const first = firstChange(kernel, feed, () => true);
  return first === null ? null : weekOf(first.at);
}

/** The oldest ended week with a change not gathered yet, whoever made it, or `null`; of the weeks after one given, where
 *  one is. A copy made from an export reads its feeds again, so the first change of a feed may be of a closed week. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function oldestUngathered(
  kernel: Kernel,
  feeds: readonly Feed[],
  after: SealWeek | null = null,
): SealWeek | null {
  const last = lastEnded(kernel);
  let oldest: SealWeek | null = null;
  for (const feed of feeds) {
    const first = firstChange(kernel, feed, (one) => after === null || weekOf(one.at) > after);
    const week = first === null ? null : weekOf(first.at);
    if (week !== null && week <= last && (oldest === null || week < oldest)) oldest = week;
  }
  return oldest;
}
