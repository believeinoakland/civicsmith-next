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
import { feedsFor, firstUngathered, keepProjects, oldestUngathered } from "./feeds.ts";
import { askFocus, type Budget, gather } from "./gather.ts";
import { add, change, DAY, type Kernel, lastEnded, setMark, text } from "./kernel.ts";
import { GATHERED, LINES, MARKS, PROJECTS, WEEKS } from "./tables.ts";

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
      sql`SELECT DISTINCT record, kind FROM ${GATHERED} WHERE week = ${week} AND project = ${project} ORDER BY record, kind`,
    )
    .map((row) => {
      const work = { record: text(row, "record") as Id<string>, as: text(row, "kind") as WorkCounted };
      const salt = draws.digest();
      const place = draws.place(digests);
      digests.set(place, workDigest({ ...work, salt }));
      return { ...work, salt, place };
    });
  const { root, beside } = treeOf(digests, draws);
  kernel.write((tx) => {
    for (const { record, as: kind, salt, place } of lines)
      add(tx, LINES, { week, project, record, kind, salt, place, beside: fromHex(beside.get(place) as string) });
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
    change(tx, sql`DELETE FROM ${GATHERED}`);
    change(tx, sql`DELETE FROM ${MARKS} WHERE mark IN ('gathering', 'focus_asked')`);
    if (leftOut) setMark(tx, "left_out", week);
    setMark(tx, "closed", week);
    if (projects.length > 0) add(tx, WEEKS, { week, team, root, sealed_at: kernel.now() });
  });
}

/** Seals every ended week it can, and returns whether it did anything. It stops at the first thing in its way, which it
 *  keeps with the instant to try again at, or once the budget is spent. */
export function sealWeeks(kernel: Kernel, budget: Budget): boolean {
  if (kernel.waits("seal")) return false;
  let did = false;
  while (budget.left > 0) {
    const last = lastEnded(kernel);
    const closed = kernel.closed();
    const projects = kernel.start.projects();
    const feeds = feedsFor(kernel, projects);
    const gathering = kernel.mark("gathering") as SealWeek | null;
    const oldest = gathering ?? oldestUngathered(kernel, feeds);
    if (projects === null) {
      if (oldest === null && closed !== null && closed >= last) return did;
      // The week first found in the way stays the one told of, however long the projects go unread.
      const before = kernel.wait("seal");
      const week = [oldest, before?.why === "projects_unread" ? before.week : null]
        .filter((one) => one !== null)
        .sort();
      kernel.putOff("seal", week[0] ?? last, "projects_unread");
      return did;
    }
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

    const asked = kernel.mark("focus_asked");
    const first = (asked ?? kernel.now()) as Instant;
    const unsaid = askFocus(kernel, week, new Set(projects));
    if (unsaid) {
      if (asked === null) kernel.write((tx) => setMark(tx, "focus_asked", first));
      const until = instantAt(Date.parse(first) + FOCUS_WAIT, "millisecond");
      if (compareInstants(kernel.now(), until) < 0) {
        kernel.putOff("seal", week, "focus_unsaid", null, until);
        return did;
      }
    }

    const owed = kernel
      .rows(
        sql`SELECT DISTINCT project FROM ${GATHERED} g WHERE week = ${week} AND project IS NOT NULL AND NOT EXISTS (SELECT 1 FROM ${PROJECTS} p WHERE p.week = g.week AND p.project = g.project) ORDER BY project`,
      )
      .map((row) => text(row, "project") as Id<string>);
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
    const leftOut =
      kernel.one(sql`SELECT 1 FROM ${GATHERED} WHERE week = ${week} AND project IS NULL LIMIT 1`) !== null;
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
  let wake: Instant | null = projects === null ? (settled ? present : kernel.now()) : null;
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
