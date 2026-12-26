// Sealing the weeks that have ended, the oldest first: gathered, given to projects, each project's lines under one root,
// and the projects' under the week's.
import { compareInstants, type Id, type Instant, instantAt, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Randomness, sql } from "@civicsmith/kernel-store";
import {
  pairDigest,
  projectDigest,
  SEAL_DEPTH,
  type SealWeek,
  weekOf,
  weekSpan,
  workDigest,
} from "@civicsmith/slice-seal-format";
import type { WorkCounted } from "../contract.ts";
import { fromHex, toHex } from "./bytes.ts";
import {
  type Feed,
  feedsFor,
  firstUngathered,
  keepProjects,
  oldestUngathered,
  oldestUnsealed,
  rowsGathered,
} from "./feeds.ts";
import { askFocus, type Budget, gather, type LimitedSince, limitedSince } from "./gather.ts";
import { add, change, DAY, earliest, type Kernel, lastEnded, type Mark, setMark, text } from "./kernel.ts";
import { GATHERED, LINES, MARKS, PROJECTS, ROW_LINES, ROWS_GATHERED, WEEKS } from "./tables.ts";

/** How long a week waits for an owner that cannot say a record's focus, from the first asking. */
const FOCUS_WAIT = 3 * DAY;

// ---- a tree of digests ----

/** Draws from the randomness given, a block at a time, since one line takes some twenty-five draws. */
export class Draws {
  readonly #randomness: Randomness;
  readonly #block = new Uint8Array(8_192);
  #used = this.#block.length;

  constructor(randomness: Randomness) {
    this.#randomness = randomness;
  }

  #next(length: number): Uint8Array {
    if (this.#used + length > this.#block.length) {
      this.#randomness.fill(this.#block);
      this.#used = 0;
    }
    this.#used += length;
    return this.#block.slice(this.#used - length, this.#used);
  }

  /** 32 random bytes in hexadecimal: a salt, or what stands where a branch has no line. */
  digest(): Sha256Hex {
    return toHex(this.#next(32)) as Sha256Hex;
  }

  /** A place of the tree no line has yet. */
  place(taken: ReadonlyMap<number, unknown>): number {
    for (let tries = 0; tries < 1_000; tries++) {
      const place = Number.parseInt(toHex(this.#next(4)), 16) % 2 ** SEAL_DEPTH;
      if (!taken.has(place)) return place;
    }
    throw new Error("network: the randomness given draws no free place");
  }
}

/** Sets the digests at their places in a tree of `SEAL_DEPTH` levels, with random bytes for each branch that has none
 *  under it, and returns its root and what stands beside each at every level. */
// canon:m3nb22 — A count is a disclosure
export function treeOf(
  digests: ReadonlyMap<number, Sha256Hex>,
  draws: Draws,
): { readonly root: Sha256Hex; readonly beside: ReadonlyMap<number, string> } {
  const beside = new Map([...digests.keys()].map((place) => [place, ""]));
  let level = new Map(digests);
  for (let depth = 0; depth < SEAL_DEPTH; depth++) {
    const above = new Map<number, Sha256Hex>();
    for (const [at, digest] of [...level]) {
      if (above.has(at >>> 1)) continue;
      const other = level.get(at ^ 1) ?? draws.digest();
      level.set(at ^ 1, other);
      above.set(at >>> 1, at & 1 ? pairDigest(other, digest) : pairDigest(digest, other));
    }
    for (const [place, path] of beside) beside.set(place, path + level.get((place >>> depth) ^ 1));
    level = above;
  }
  return { root: level.get(0) as Sha256Hex, beside };
}

// ---- sealing ----

/** Seals one project's lines of the week, in one commit. */
function sealProject(kernel: Kernel, week: SealWeek, project: Id<string>, budget: Budget): void {
  const draws = new Draws(kernel.start.randomness);
  const digests = new Map<number, Sha256Hex>();
  const lines = kernel
    .rows(
      sql`SELECT DISTINCT record, kind, 0 AS is_row FROM ${GATHERED} WHERE week = ${week} AND EXISTS (SELECT 1 FROM json_each(projects) WHERE value = ${project}) UNION ALL SELECT record, 'itself', 1 FROM ${ROWS_GATHERED} WHERE week = ${week} AND project = ${project} ORDER BY record, kind`,
    )
    .map((row) => {
      const work = { record: text(row, "record") as Id<string>, as: text(row, "kind") as WorkCounted };
      const salt = draws.digest();
      const place = draws.place(digests);
      digests.set(place, workDigest({ ...work, salt }));
      return { ...work, salt, place, isRow: row.is_row === 1 };
    });
  const { root, beside } = treeOf(digests, draws);
  kernel.write((tx) => {
    for (const { record, as: kind, salt, place, isRow } of lines) {
      const line = { week, project, record, salt, place, beside: fromHex(beside.get(place) as string) };
      if (isRow) add(tx, ROW_LINES, line);
      else add(tx, LINES, { ...line, kind });
    }
    change(
      tx,
      sql`INSERT INTO ${PROJECTS} (project, week, root, salt) VALUES (${project}, ${week}, ${root}, ${draws.digest()})`,
    );
  });
  budget.left -= lines.length;
}

/** Puts the projects' weeks under one root and closes the week. A week with no line has no seal. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function close(kernel: Kernel, week: SealWeek, team: string | null, leftOut: boolean): void {
  const draws = new Draws(kernel.start.randomness);
  const digests = new Map<number, Sha256Hex>();
  const projects = kernel
    .rows(sql`SELECT project, root, salt FROM ${PROJECTS} WHERE week = ${week} ORDER BY project`)
    .map((row) => {
      const project = text(row, "project") as Id<string>;
      const place = draws.place(digests);
      digests.set(place, projectDigest({ project, root: text(row, "root") as Sha256Hex, salt: text(row, "salt") }));
      return { project, place };
    });
  const { root, beside } = treeOf(digests, draws);
  kernel.write((tx) => {
    for (const { project, place } of projects)
      change(
        tx,
        sql`UPDATE ${PROJECTS} SET place = ${place}, beside = ${fromHex(beside.get(place) as string)} WHERE project = ${project} AND week = ${week}`,
      );
    change(tx, sql`DELETE FROM ${GATHERED} WHERE week = ${week}`);
    // A copy may have come with the rows of a week closed while it was being made.
    change(tx, sql`DELETE FROM ${ROWS_GATHERED} WHERE week <= ${week}`);
    change(
      tx,
      sql`DELETE FROM ${MARKS} WHERE mark = 'gathering' OR (mark LIKE 'focus_asked %' AND mark <= ${focusAsked(week)})`,
    );
    // A later week gathered while this one waited is no longer found in the feeds. One not ended yet, whose rows alone an
    // export had gathered, is found by them.
    change(
      tx,
      sql`INSERT INTO ${MARKS} (mark, value) SELECT 'gathering', week FROM (SELECT week FROM ${GATHERED} UNION SELECT week FROM ${ROWS_GATHERED}) WHERE week <= ${lastEnded(kernel)} ORDER BY week LIMIT 1`,
    );
    if (leftOut) setMark(tx, "left_out", week);
    setMark(tx, "closed", week);
    if (projects.length > 0) add(tx, WEEKS, { week, team, root, sealed_at: kernel.now() });
  });
}

const focusAsked = (week: SealWeek): Mark => `focus_asked ${week}`;

/** Asks the focuses of the week not said yet, and returns when one still unsaid was first asked for, or `null` where
 *  none is. */
function unsaidSince(
  kernel: Kernel,
  week: SealWeek,
  projects: ReadonlySet<Id<string>>,
  limited: LimitedSince,
): Instant | null {
  const asked = kernel.mark(focusAsked(week)) as Instant | null;
  const first = asked ?? kernel.now();
  if (!askFocus(kernel, week, projects, limited)) return null;
  if (asked === null) kernel.write((tx) => setMark(tx, focusAsked(week), first));
  return first;
}

/** Gathers the ended weeks after one that waits for a focus, and asks theirs, so that a member who does not see the
 *  record waited for is told of them as if nothing waited. Returns whether the budget was enough. */
// canon:m3nb22 — A count is a disclosure
function gatherLater(
  kernel: Kernel,
  feeds: readonly Feed[],
  week: SealWeek,
  projects: ReadonlySet<Id<string>>,
  limited: LimitedSince,
  budget: Budget,
): boolean {
  for (;;) {
    const later = oldestUngathered(kernel, feeds, week);
    if (later === null) break;
    if (!feeds.every((feed) => gather(kernel, feed, later, true, budget))) return false;
  }
  for (const row of kernel.rows(sql`SELECT DISTINCT week FROM ${GATHERED} WHERE week > ${week} ORDER BY week`))
    unsaidSince(kernel, text(row, "week") as SealWeek, projects, limited);
  return true;
}

/** Seals every ended week it can, and returns whether it did anything. It stops at the first thing in its way, which it
 *  keeps with the instant to try again at, or once the budget is spent. */
export function sealWeeks(kernel: Kernel, budget: Budget): boolean {
  if (kernel.waits("seal")) return false;
  let did = false;
  const limited = limitedSince(kernel);
  while (budget.left > 0) {
    const last = lastEnded(kernel);
    const closed = kernel.closed();
    const projects = kernel.start.projects();
    const feeds = feedsFor(kernel, projects);
    const gathering = kernel.mark("gathering") as SealWeek | null;
    if (projects === null) {
      const oldest = gathering ?? oldestUnsealed(kernel, feeds, closed);
      if (oldest === null && closed !== null && closed >= last) {
        kernel.proceed("seal");
        return did;
      }
      // The week first found in the way stays the one told of, however long the projects go unread.
      const before = kernel.wait("seal");
      const week = [oldest, before?.why === "projects_unread" ? before.week : null]
        .filter((one) => one !== null)
        .sort();
      kernel.putOff("seal", week[0] ?? last, "projects_unread");
      return did;
    }
    const oldest = gathering ?? oldestUnsealed(kernel, feeds);
    keepProjects(kernel, projects);
    if (kernel.wait("seal")?.why === "projects_unread") kernel.proceed("seal");
    if (oldest === null) {
      kernel.proceed("seal");
      if (closed === null || closed < last) kernel.write((tx) => setMark(tx, "closed", last));
      return did;
    }

    // What a copy made from an export reads again of a week already closed is passed over.
    const open = closed === null || oldest > closed;
    const week = open ? oldest : closed;
    if (open && gathering === null) kernel.write((tx) => setMark(tx, "gathering", week));
    did = true;
    if (!feeds.every((feed) => gather(kernel, feed, week, open, budget))) return did;
    if (!open) continue;

    const held = new Set(projects);
    const unsaid = unsaidSince(kernel, week, held, limited);
    if (unsaid !== null) {
      const until = instantAt(Date.parse(unsaid) + FOCUS_WAIT, "millisecond");
      if (compareInstants(kernel.now(), until) < 0) {
        if (!gatherLater(kernel, feeds, week, held, limited, budget)) return did;
        // The present week is gathered as it ends, too.
        const most = earliest(until, weekSpan(weekOf(kernel.now())).until);
        kernel.putOff("seal", week, "focus_unsaid", null, most);
        return did;
      }
    }

    const owed = kernel
      .rows(
        sql`SELECT project FROM (SELECT named.value AS project FROM ${GATHERED} g, json_each(g.projects) named WHERE g.week = ${week} UNION SELECT project FROM ${ROWS_GATHERED} WHERE week = ${week}) AS worked WHERE NOT EXISTS (SELECT 1 FROM ${PROJECTS} p WHERE p.week = ${week} AND p.project = worked.project) ORDER BY project`,
      )
      .map((row) => text(row, "project") as Id<string>)
      .filter((project) => held.has(project));
    const sealed = kernel.one(sql`SELECT 1 FROM ${PROJECTS} WHERE week = ${week} LIMIT 1`) !== null;
    const team = kernel.start.team();
    // canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
    if (team === null && (sealed || owed.length > 0)) {
      if (kernel.wait("seal")?.why === "focus_unsaid") kernel.proceed("seal");
      kernel.putOff("seal", week, "team_unrecorded");
      return did;
    }
    for (const project of owed) {
      if (budget.left <= 0) return did;
      sealProject(kernel, week, project, budget);
    }
    // A focus said only after its project was sealed, in a run stopped before the week was, comes too late as well.
    const leftOut =
      kernel.one(
        sql`SELECT 1 FROM ${GATHERED} g LEFT JOIN json_each(g.projects) named WHERE g.week = ${week} AND NOT EXISTS (SELECT 1 FROM ${LINES} l WHERE l.week = g.week AND l.project = named.value AND l.record = g.record AND l.kind = g.kind) LIMIT 1`,
      ) !== null;
    close(kernel, week, team, leftOut);
    kernel.proceed("seal");
  }
  return did;
}

/** When the seals want the alarm: when what is in their way is tried again; at the end of a week in which anything
 *  changed, which is past for one that ended unsealed; or not at all. */
// canon:18xbfb — An idle instance holds no alarm and spends nothing
export function sealWake(kernel: Kernel): Instant | null {
  const wait = kernel.wait("seal");
  if (wait !== null) return wait.until;
  const gathering = kernel.mark("gathering") as SealWeek | null;
  if (gathering !== null) return weekSpan(gathering).until;
  const present = weekSpan(weekOf(kernel.now())).until;
  const last = lastEnded(kernel);
  const closed = kernel.closed();
  const settled = closed !== null && closed >= last;
  const projects = kernel.start.projects();
  const rows = rowsGathered(kernel);
  if (rows !== null && rows <= last) return weekSpan(rows).until;
  let wake: Instant | null = projects === null ? (settled ? present : kernel.now()) : rows === null ? null : present;
  const feeds = feedsFor(kernel, projects);
  // canon:aqe6nw — What a consumer costs a team
  for (const feed of feeds) {
    if (wake !== null && settled) return wake;
    const first = firstUngathered(kernel, feed);
    if (first === null) continue;
    const until = weekSpan(first).until;
    if (first <= last) return until;
    wake ??= until;
  }
  return wake;
}
