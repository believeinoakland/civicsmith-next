// Removing a file from the published store: what still carries it, that it is going, so that no act counts on it
// meanwhile, and dropping one carried for an act that came to nothing.
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { deletePublishedFile, deleteUnnamedFile, type ExpungeGround, type Row, sql } from "@civicsmith/kernel-store";
import { entriesCarrying } from "@civicsmith/slice-public-docket";
import type * as Contract from "../contract.ts";
import { change, inJson, Kernel, text, whole } from "./kernel.ts";
import { accept, must, refuse } from "./outcome.ts";
import { ARCHIVES, ARCHIVING, DELETIONS, DROPPING, FILES, SYSTEM, TAKEN } from "./tables.ts";

// ---- what carries a file ----

/** Whether an entry of the docket, whose copy stands, carries a file. */
const isCopy = (kernel: Kernel, sha256: Sha256Hex): boolean =>
  entriesCarrying(kernel.start.docket, sha256).some((one) => one.as === "captured_copy" && one.deletedBy === null);

/** Whether a standing edition from which it wasn't taken, an archive of one, or an entry whose copy stands carries a
 *  file; an archive under way too, but for one of an edition that something taken is still to be destroyed of. */
export const isCarried = (kernel: Kernel, sha256: Sha256Hex): boolean =>
  kernel.one(
    sql`SELECT 1 AS held FROM (SELECT case_id, edition FROM ${FILES} WHERE sha256 = ${sha256} AND held = 'file' UNION ALL SELECT case_id, edition FROM ${ARCHIVES} WHERE sha256 = ${sha256}) c WHERE NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = c.case_id AND d.edition = c.edition) AND NOT EXISTS (SELECT 1 FROM ${TAKEN} t WHERE t.case_id = c.case_id AND t.edition = c.edition AND t.sha256 = ${sha256}) LIMIT 1`,
  ) !== null ||
  kernel.one(
    sql`SELECT 1 AS held FROM ${ARCHIVING} a WHERE json_extract(a.step, '$.sha256') = ${sha256} AND NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = a.case_id AND d.edition = a.edition) AND NOT EXISTS (SELECT 1 FROM ${TAKEN} t JOIN ${DELETIONS} d ON d.by_case = t.case_id AND d.by_entry = t.by_entry WHERE t.case_id = a.case_id AND t.edition = a.edition AND d.state <> 'destroyed') LIMIT 1`,
  ) !== null ||
  isCopy(kernel, sha256);

/** The ground on which something was deleted, as the store keeps it on each tombstone. */
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const groundOf = (deletion: Row): Extract<ExpungeGround, { ground: "court_order" | "unlawful_to_hold" }> =>
  deletion["ground"] === "unlawful_to_hold"
    ? { ground: "unlawful_to_hold" }
    : {
        ground: "court_order",
        order: `docket entry ${whole(deletion, "order_entry")} of ${text(deletion, "order_case")}`,
      };

// ---- what is going ----

/** Those of some files that an edition, a document or an entry's copy, deleted and not yet destroyed, took along, or that
 *  a removal may still take. While one is, no act that carries it is committed, so nothing standing comes to need a file
 *  that is about to go. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export function beingDestroyed(kernel: Kernel, files: readonly Sha256Hex[]): readonly Sha256Hex[] {
  const going = new Set<string>();
  for (const json of inJson(new Set(files)))
    for (const row of kernel.rows(
      sql`SELECT f.sha256 FROM ${DELETIONS} d JOIN ${FILES} f ON f.case_id = d.case_id AND f.edition = d.edition WHERE d.state <> 'destroyed' AND f.sha256 IN (SELECT value FROM json_each(${json})) UNION SELECT t.sha256 FROM ${DELETIONS} d JOIN ${TAKEN} t ON t.case_id = d.by_case AND t.by_entry = d.by_entry WHERE d.state <> 'destroyed' AND t.sha256 IN (SELECT value FROM json_each(${json})) UNION SELECT file FROM ${DELETIONS} WHERE state <> 'destroyed' AND file IN (SELECT value FROM json_each(${json})) UNION SELECT sha256 FROM ${DROPPING} WHERE (until IS NULL OR until > ${kernel.now()}) AND sha256 IN (SELECT value FROM json_each(${json}))`,
    ))
      going.add(text(row, "sha256"));
  return [...new Set(files)].filter((file) => going.has(file));
}

/** How many removals of each file ended so far, in the order given, those among them that ended as their time ran out.
 *  An act made ready before one of them may count on a file gone since. */
export function removalsOf(kernel: Kernel, files: readonly Sha256Hex[]): readonly number[] {
  const landed = new Map<string, number>();
  for (const json of inJson([...new Set(files)]))
    for (const row of kernel.rows(
      sql`SELECT sha256, count(*) AS n FROM ${DROPPING} WHERE until <= ${kernel.now()} AND sha256 IN (SELECT value FROM json_each(${json})) GROUP BY sha256`,
    ))
      landed.set(text(row, "sha256"), whole(row, "n"));
  return files.map((file) => (kernel.removed.get(file) ?? 0) + (landed.get(file) ?? 0));
}

/** The first of some files a removal of which ended since `before` was read of them, or `null`. */
export function removedSince(kernel: Kernel, files: readonly Sha256Hex[], before: readonly number[]): Sha256Hex | null {
  const now = removalsOf(kernel, files);
  return files.find((_, i) => now[i] !== before[i]) ?? null;
}

// ---- removing a file ----

/** How long after the store failed, or after the instance that asked it stopped, a removal it was asked for may still take
 *  the file. The store names no such time; this is far longer than a request to it lives. */
const LANDING_MILLISECONDS = 15 * 60_000;

const countRemoved = (kernel: Kernel, sha256: string): void =>
  void kernel.removed.set(sha256, (kernel.removed.get(sha256) ?? 0) + 1);

/** Forgets the removals whose time ran out, each counted as ended. */
function endLanded(kernel: Kernel): void {
  const now = kernel.now();
  const landed = kernel.rows(sql`SELECT sha256 FROM ${DROPPING} WHERE until <= ${now}`);
  if (landed.length === 0) return;
  must(
    kernel.write(SYSTEM, (tx): Outcome<true, never> => {
      change(tx, sql`DELETE FROM ${DROPPING} WHERE until <= ${now}`);
      return accept(true);
    }),
    "the removals whose time ran out",
  );
  for (const row of landed) countRemoved(kernel, text(row, "sha256"));
}

/** Gives each removal that an instance before this one was waiting for its time to land, counted from now, since that
 *  instance may have asked the store until it stopped. Run once, as the published record starts. */
// canon:5mwm51 — Recovery from interruption, and overlapping runs
export function takeUpRemovals(kernel: Kernel): void {
  endLanded(kernel);
  if (kernel.one(sql`SELECT 1 AS held FROM ${DROPPING} WHERE until IS NULL LIMIT 1`) === null) return;
  must(
    kernel.write(SYSTEM, (tx): Outcome<true, never> => {
      change(tx, sql`UPDATE ${DROPPING} SET until = ${kernel.later(LANDING_MILLISECONDS)} WHERE until IS NULL`);
      return accept(true);
    }),
    "the removals a stopped instance left",
  );
}

/** Asks the store to remove a file, unless it is needed, and returns its answer, or `null` where it is needed. That it is
 *  not is seen in the commit that says it is going, after which no act that carries it is committed until this removal,
 *  and every other of the same file, can no longer take it: each has a row of its own, which ends as the store says the
 *  file is gone, or where it fails, once the time to land has passed. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export async function remove<C extends string>(
  kernel: Kernel,
  sha256: Sha256Hex,
  isNeeded: () => boolean,
  ask: () => Promise<Outcome<boolean, C>>,
): Promise<Outcome<boolean, C> | null> {
  endLanded(kernel);
  const row = must(
    kernel.write(SYSTEM, (tx): Outcome<number | null, never> => {
      if (isNeeded()) return accept(null);
      const { n } = kernel.one(sql`SELECT coalesce(max(n), 0) + 1 AS n FROM ${DROPPING}`) ?? { n: 1 };
      change(tx, sql`INSERT INTO ${DROPPING} (n, sha256, until) VALUES (${Number(n)}, ${sha256}, NULL)`);
      return accept(Number(n));
    }),
    "that a file is going",
  );
  if (row === null) return null;
  const gone = await ask();
  must(
    kernel.write(SYSTEM, (tx): Outcome<true, never> => {
      change(
        tx,
        gone.ok
          ? sql`DELETE FROM ${DROPPING} WHERE n = ${row}`
          : sql`UPDATE ${DROPPING} SET until = ${kernel.later(LANDING_MILLISECONDS)} WHERE n = ${row}`,
      );
      return accept(true);
    }),
    "what became of a file that was going",
  );
  if (gone.ok) countRemoved(kernel, sha256);
  return gone;
}

// ---- a file no act needs any more ----

/** The first deletion that took a file from what carried it, or `null` for a file that nothing published ever carried. */
const deletionOf = (kernel: Kernel, sha256: Sha256Hex): Row | null =>
  kernel.one(
    sql`SELECT d.ground, d.order_case, d.order_entry FROM ${DELETIONS} d WHERE d.file = ${sha256} OR EXISTS (SELECT 1 FROM ${FILES} f WHERE f.sha256 = ${sha256} AND f.held = 'file' AND f.case_id = d.case_id AND f.edition = d.edition) OR EXISTS (SELECT 1 FROM ${ARCHIVES} a WHERE a.sha256 = ${sha256} AND a.case_id = d.case_id AND a.edition = d.edition) OR EXISTS (SELECT 1 FROM ${TAKEN} t WHERE t.sha256 = ${sha256} AND t.case_id = d.by_case AND t.by_entry = d.by_entry) ORDER BY d.at, d.by_case, d.by_entry LIMIT 1`,
  );

// canon:2fvj3r — Expunging
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const dropCarried: typeof Contract.dropCarried = async (publication, sha256) => {
  const kernel = Kernel.of(publication);
  const deletion = deletionOf(kernel, sha256);
  const { files } = kernel.start;
  const gone = await remove(
    kernel,
    sha256,
    () => isCarried(kernel, sha256),
    async () =>
      deletion === null
        ? await deleteUnnamedFile(files, sha256)
        : await deletePublishedFile(files, sha256, groundOf(deletion)),
  );
  if (gone === null) return accept("named");
  if (gone.ok) return accept(gone.value ? "dropped" : "not_held");
  if (gone.code === "ground_incomplete") throw new Error("publication: a deletion names no ground");
  return refuse(gone.code);
};
