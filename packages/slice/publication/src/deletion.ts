// An edition, or the copy a docket entry carried, deleted for cause: whether one is, what of it another edition or entry
// still carries, and the consumer `deleted-editions`, which destroys the rest. The commit that deletes an edition already hides all it said, since every
// read asks here first; the bytes go after, since a bucket has to be waited for.
import {
  compareInstants,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  type Outcome,
  type Sha256Hex,
} from "@civicsmith/kernel-grammar";
import { type ConsumerRun, type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  abandonFile,
  acquireClaim,
  askHold,
  deletePublishedFile,
  deleteUnnamedFile,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  parseFileUpload,
  releaseClaim,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as Contract from "../contract.ts";
import type { DeletionGround, DocketEntry, EditionRef, EntryBody, EntryRef } from "../contract.ts";
import { add, change, inJson, Kernel, keyAsActor, text, textOrNull, whole } from "./kernel.ts";
import { accept, must } from "./outcome.ts";
import {
  ARCHIVES,
  ARCHIVING,
  COPIES_DESTROYED,
  DESTROYED,
  DESTROYING,
  DESTROYING_COPIES,
  DROPPING,
  EDITIONS,
  ENTRIES,
  FILES,
  NAMINGS,
  REMOVED_UNDER_HOLD,
  RESTS,
  STAMPS,
  SYSTEM,
  TEXTS,
  WORDS,
} from "./tables.ts";
import { textOf } from "./texts.ts";

// ---- whether an edition is deleted ----

/** The docket entry that deleted an edition, or `null` for one that stands. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export function deletedBy(kernel: Kernel, { case: of, edition }: EditionRef): EntryRef | null {
  const row = kernel.one(
    sql`SELECT by_case, by_entry FROM ${STAMPS} WHERE case_id = ${of} AND edition = ${edition} AND stamp = 'deleted'`,
  );
  return row === null ? null : { case: text(row, "by_case") as Id<"CASE">, entry: whole(row, "by_entry") };
}

/** The docket entry that deleted the copy an entry carried, or `null` where none did. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export function copyDeletedBy(
  kernel: Kernel,
  of: Id<"CASE">,
  entry: number,
): (EntryRef & { readonly date: string }) | null {
  const row = kernel.one(
    sql`SELECT entry, date FROM ${ENTRIES} WHERE case_id = ${of} AND kind = 'copy_deletion' AND target = ${entry} LIMIT 1`,
  );
  return row === null ? null : { case: of, entry: whole(row, "entry"), date: text(row, "date") };
}

export const anyDeleted = (kernel: Kernel): boolean =>
  kernel.one(sql`SELECT 1 AS held FROM ${STAMPS} WHERE stamp = 'deleted' LIMIT 1`) !== null;

/** What the entry that deleted an edition, or a copy, says, and the day it is dated. It is read whatever an order withholds of it. */
export function deletionAt(
  kernel: Kernel,
  { case: of, entry }: EntryRef,
): Extract<EntryBody, { kind: "deletion" | "copy_deletion" }> & Pick<DocketEntry, "date"> {
  const row = kernel.one(sql`SELECT text_sha256 FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry}`);
  if (row === null) throw new Error("publication: the entry that deleted something is not held");
  const { body, date } = JSON.parse(textOf(kernel, text(row, "text_sha256"))) as DocketEntry;
  if (body.kind !== "deletion" && body.kind !== "copy_deletion")
    throw new Error("publication: something is deleted by an entry of another kind");
  return { ...body, date };
}

/** The first of some files that an edition, or an entry as its copy, deleted and not yet destroyed carried, or that a
 *  removal may still take, or `null`. While one is, no act that carries it is committed, so nothing standing comes to
 *  need a file that is about to go. */
export function beingDestroyed(kernel: Kernel, files: readonly Sha256Hex[]): Sha256Hex | null {
  for (const json of inJson([...new Set(files)])) {
    const row = kernel.one(
      sql`SELECT f.sha256 FROM ${STAMPS} s JOIN ${FILES} f ON f.case_id = s.case_id AND f.edition = s.edition WHERE s.stamp = 'deleted' AND NOT EXISTS (SELECT 1 FROM ${DESTROYED} d WHERE d.case_id = s.case_id AND d.edition = s.edition) AND f.sha256 IN (SELECT value FROM json_each(${json})) LIMIT 1`,
    );
    const copy = kernel.one(
      sql`SELECT n.captured_sha256 FROM ${ENTRIES} d JOIN ${ENTRIES} n ON n.case_id = d.case_id AND n.entry = d.target WHERE d.kind = 'copy_deletion' AND NOT EXISTS (SELECT 1 FROM ${COPIES_DESTROYED} x WHERE x.case_id = d.case_id AND x.entry = d.entry) AND n.captured_sha256 IN (SELECT value FROM json_each(${json})) LIMIT 1`,
    );
    const dropped = kernel.one(
      sql`SELECT sha256 FROM ${DROPPING} WHERE (until IS NULL OR until > ${kernel.now()}) AND sha256 IN (SELECT value FROM json_each(${json})) LIMIT 1`,
    );
    const going =
      row !== null
        ? text(row, "sha256")
        : copy !== null
          ? text(copy, "captured_sha256")
          : dropped && text(dropped, "sha256");
    if (going !== null) return going as Sha256Hex;
  }
  return null;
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
      change(tx, sql`UPDATE ${DROPPING} SET until = ${later(kernel, LANDING_MILLISECONDS)} WHERE until IS NULL`);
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
async function remove<C extends string>(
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
          : sql`UPDATE ${DROPPING} SET until = ${later(kernel, LANDING_MILLISECONDS)} WHERE n = ${row}`,
      );
      return accept(true);
    }),
    "what became of a file that was going",
  );
  if (gone.ok) countRemoved(kernel, sha256);
  return gone;
}

// ---- a file nothing names ----

/** Whether anything ever committed names a file: an edition, an archive of one, made or under way, or an entry; deleted
 *  since or not. */
const isNamed = (kernel: Kernel, sha256: Sha256Hex): boolean =>
  kernel.one(
    sql`SELECT 1 AS held FROM ${FILES} WHERE sha256 = ${sha256} UNION SELECT 1 FROM ${ARCHIVES} WHERE sha256 = ${sha256} UNION SELECT 1 FROM ${ARCHIVING} WHERE json_extract(step, '$.sha256') = ${sha256} UNION SELECT 1 FROM ${ENTRIES} WHERE captured_sha256 = ${sha256} LIMIT 1`,
  ) !== null;

// canon:2fvj3r — Expunging
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export const dropCarried: typeof Contract.dropCarried = async (publication, sha256) => {
  const kernel = Kernel.of(publication);
  const gone = await remove(
    kernel,
    sha256,
    () => isNamed(kernel, sha256),
    () => deleteUnnamedFile(kernel.start.files, sha256),
  );
  if (gone === null) return accept("named");
  return gone.ok ? accept(gone.value ? "dropped" : "not_held") : gone;
};

/** Forgets what an edition's text gives again, in the commit that deletes it. */
export function forgetText(tx: Transaction, { case: of, edition }: EditionRef): void {
  for (const table of [NAMINGS, RESTS, WORDS])
    change(tx, sql`DELETE FROM ${table} WHERE case_id = ${of} AND edition = ${edition}`);
}

// ---- destroying it ----

const TEXTS_AT_ONCE = 200;
/** What one run does before it leaves the rest to the next. */
const FILES_A_RUN = 400;
const COPIES_A_RUN = 100;
const RUN_MILLISECONDS = 20_000;
const CLAIM_MILLISECONDS = 15 * 60_000;
const FIRST_RETRY_MILLISECONDS = 15_000;
const LAST_RETRY_MILLISECONDS = 60 * 60_000;
/** Before the archives, which must not be written of it. */
const PHASE = 69;

export const claimOf = ({ case: of, edition }: EditionRef): string => `case-file ${of} ${edition}`;

type Owed = {
  readonly ref: EditionRef;
  readonly by: EntryRef;
  readonly failures: number;
  readonly after: string;
};

/** The edition due by an instant that was deleted first, passing over those given. */
function firstOwed(kernel: Kernel, by: Instant, passed: ReadonlySet<string>): Owed | null {
  const row = kernel
    .rows(
      sql`SELECT s.case_id, s.edition, s.by_case, s.by_entry, coalesce(w.failures, 0) AS failures, coalesce(w.after, '') AS after FROM ${STAMPS} s LEFT JOIN ${DESTROYING} w ON w.case_id = s.case_id AND w.edition = s.edition WHERE s.stamp = 'deleted' AND NOT EXISTS (SELECT 1 FROM ${DESTROYED} d WHERE d.case_id = s.case_id AND d.edition = s.edition) AND coalesce(w.due, s.at) <= ${by} ORDER BY s.write_order LIMIT ${passed.size + 1}`,
    )
    .find((one) => !passed.has(`${text(one, "case_id")} ${whole(one, "edition")}`));
  return row === undefined
    ? null
    : {
        ref: { case: text(row, "case_id") as Id<"CASE">, edition: whole(row, "edition") },
        by: { case: text(row, "by_case") as Id<"CASE">, entry: whole(row, "by_entry") },
        failures: whole(row, "failures"),
        after: text(row, "after"),
      };
}

function nextDue(kernel: Kernel): Instant | null {
  const row = kernel.one(
    sql`SELECT min(coalesce(w.due, s.at)) AS due FROM ${STAMPS} s LEFT JOIN ${DESTROYING} w ON w.case_id = s.case_id AND w.edition = s.edition WHERE s.stamp = 'deleted' AND NOT EXISTS (SELECT 1 FROM ${DESTROYED} d WHERE d.case_id = s.case_id AND d.edition = s.edition)`,
  );
  return row === null ? null : (textOrNull(row, "due") as Instant | null);
}

function keep(kernel: Kernel, { case: of, edition }: EditionRef, due: Instant, failures: number, after: string): void {
  must(
    kernel.write(SYSTEM, (tx): Outcome<true, never> => {
      change(
        tx,
        sql`INSERT INTO ${DESTROYING} (case_id, edition, due, failures, after) VALUES (${of}, ${edition}, ${due}, ${failures}, ${after}) ON CONFLICT (case_id, edition) DO UPDATE SET due = excluded.due, failures = excluded.failures, after = excluded.after`,
      );
      return accept(true);
    }),
    "how far a deleted edition is destroyed",
  );
}

/** The ground as the store keeps it on each tombstone. */
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
function groundOf(
  kernel: Kernel,
  by: EntryRef,
): Extract<ExpungeGround, { ground: "court_order" | "unlawful_to_hold" }> {
  const { ground } = deletionAt(kernel, by);
  return ground.is === "unlawful_to_hold"
    ? { ground: "unlawful_to_hold" }
    : { ground: "court_order", order: `docket entry ${ground.order.entry} of ${ground.order.case}` };
}

/** Texts of the edition that are still held and that nothing standing carries. */
const textsLeft = (kernel: Kernel, { case: of, edition }: EditionRef): readonly string[] =>
  kernel
    .rows(
      sql`SELECT DISTINCT t.sha256 FROM (SELECT sha256 FROM ${FILES} WHERE case_id = ${of} AND edition = ${edition} AND held = 'text' UNION SELECT manifest FROM ${EDITIONS} WHERE case_id = ${of} AND edition = ${edition}) o JOIN ${TEXTS} t ON t.sha256 = o.sha256 WHERE NOT EXISTS (SELECT 1 FROM ${FILES} f WHERE f.sha256 = t.sha256 AND NOT EXISTS (SELECT 1 FROM ${STAMPS} s WHERE s.case_id = f.case_id AND s.edition = f.edition AND s.stamp = 'deleted')) AND NOT EXISTS (SELECT 1 FROM ${EDITIONS} e WHERE e.manifest = t.sha256 AND NOT EXISTS (SELECT 1 FROM ${STAMPS} s WHERE s.case_id = e.case_id AND s.edition = e.edition AND s.stamp = 'deleted')) AND NOT EXISTS (SELECT 1 FROM ${ENTRIES} n WHERE n.text_sha256 = t.sha256 OR n.signature = t.sha256) LIMIT ${TEXTS_AT_ONCE}`,
    )
    .map((row) => text(row, "sha256"));

/** Files of the edition after a digest that nothing standing carries, an archive of it under way among them. */
const filesLeft = (
  kernel: Kernel,
  { case: of, edition }: EditionRef,
  after: string,
  most: number,
): readonly Sha256Hex[] =>
  kernel
    .rows(
      sql`SELECT DISTINCT o.sha256 FROM (SELECT sha256 FROM ${FILES} WHERE case_id = ${of} AND edition = ${edition} AND held = 'file' UNION SELECT sha256 FROM ${ARCHIVES} WHERE case_id = ${of} AND edition = ${edition} UNION SELECT json_extract(step, '$.sha256') FROM ${ARCHIVING} WHERE case_id = ${of} AND edition = ${edition} AND json_extract(step, '$.sha256') IS NOT NULL) o WHERE o.sha256 > ${after} AND NOT EXISTS (SELECT 1 FROM ${FILES} f WHERE f.sha256 = o.sha256 AND NOT EXISTS (SELECT 1 FROM ${STAMPS} s WHERE s.case_id = f.case_id AND s.edition = f.edition AND s.stamp = 'deleted')) AND NOT EXISTS (SELECT 1 FROM ${ARCHIVES} a WHERE a.sha256 = o.sha256 AND NOT EXISTS (SELECT 1 FROM ${STAMPS} s WHERE s.case_id = a.case_id AND s.edition = a.edition AND s.stamp = 'deleted')) AND NOT EXISTS (SELECT 1 FROM ${ENTRIES} n WHERE n.captured_sha256 = o.sha256 AND n.captured_bytes IS NOT NULL AND NOT EXISTS (SELECT 1 FROM ${ENTRIES} d WHERE d.case_id = n.case_id AND d.target = n.entry AND d.kind = 'copy_deletion')) ORDER BY o.sha256 LIMIT ${most}`,
    )
    .map((row) => text(row, "sha256") as Sha256Hex);

/** The upload of an archive that was under way when the edition was deleted: its parts hold what the archive would. */
async function dropUpload(kernel: Kernel, { case: of, edition }: EditionRef): Promise<boolean> {
  const row = kernel.one(sql`SELECT step FROM ${ARCHIVING} WHERE case_id = ${of} AND edition = ${edition}`);
  const step = row === null ? null : textOrNull(row, "step");
  const kept = step === null ? null : ((JSON.parse(step) as { readonly upload?: JsonValue }).upload ?? null);
  if (kept === null) return true;
  const upload = parseFileUpload(kept);
  return !upload.ok || (await abandonFile(kernel.start.files, upload.value)).ok;
}

const later = (kernel: Kernel, milliseconds: number): Instant =>
  instantAt(kernel.start.clock.now() + milliseconds, "millisecond");

/** Records, the first time, that something of a deleted edition goes while a hold stands or can't be asked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function noteHold(
  kernel: Kernel,
  tx: Transaction,
  { case: of, edition }: EditionRef,
  ground: DeletionGround["is"],
  key: string,
  { stands }: HoldAnswer,
): void {
  if (stands === false) return;
  const told = kernel.one(
    sql`SELECT 1 AS told FROM ${REMOVED_UNDER_HOLD} WHERE case_id = ${of} AND edition = ${edition}`,
  );
  if (told !== null) return;
  const row = kernel.one(sql`SELECT project FROM ${EDITIONS} WHERE case_id = ${of} AND edition = ${edition}`);
  if (row === null) throw new Error("publication: a deleted edition is not held");
  add(tx, REMOVED_UNDER_HOLD, {
    case_id: of,
    edition,
    project: text(row, "project"),
    ground,
    signing_key: key,
    hold: stands === null ? "unknown" : "in_place",
    at: kernel.now(),
  });
}

/** Removes a file that something deleted for cause carried, unless something standing carries it, and returns whether
 *  nothing is left to remove. */
async function removePublished(kernel: Kernel, sha256: Sha256Hex, ground: ReturnType<typeof groundOf>) {
  const gone = await remove(
    kernel,
    sha256,
    () => isCarried(kernel, sha256),
    () => deletePublishedFile(kernel.start.files, sha256, ground),
  );
  return gone === null || gone.ok;
}

/** Destroys what a deleted edition held, as far as the run's share goes, and returns whether all of it is gone, whether
 *  the store failed, and the last file destroyed. */
async function destroy(
  kernel: Kernel,
  { ref, by, after }: Owed,
  spent: () => boolean,
): Promise<{ readonly done: boolean; readonly failed: boolean; readonly after: string }> {
  const ground = groundOf(kernel, by);
  const signer = kernel.one(sql`SELECT signing_key FROM ${ENTRIES} WHERE case_id = ${by.case} AND entry = ${by.entry}`);
  if (signer === null) throw new Error("publication: the entry that deleted an edition is not held");
  const key = text(signer, "signing_key");
  const actor = keyAsActor(key);
  for (let left = textsLeft(kernel, ref); left.length > 0; left = textsLeft(kernel, ref)) {
    if (spent()) return { done: false, failed: false, after };
    await askHold(kernel.start.store, { form: "whole" }, (hold) => {
      must(
        kernel.write(actor, (tx): Outcome<true, never> => {
          noteHold(kernel, tx, ref, ground.ground, key, hold);
          // Asking may have taken a while, so what is left is read again.
          for (const sha256 of textsLeft(kernel, ref))
            must(expunge(tx, TEXTS, { sha256 }, ground, actor, hold), "a text of a deleted edition");
          return accept(true);
        }),
        "the texts of a deleted edition",
      );
    });
  }
  let reached = after;
  // The store of files asks no hold of its own, and an edition may have nothing left to remove but files.
  if (filesLeft(kernel, ref, after, 1).length > 0)
    await askHold(kernel.start.store, { form: "whole" }, (hold) => {
      must(
        kernel.write(actor, (tx): Outcome<true, never> => {
          noteHold(kernel, tx, ref, ground.ground, key, hold);
          return accept(true);
        }),
        "a hold that stands over a deleted edition",
      );
    });
  if (!(await dropUpload(kernel, ref))) return { done: false, failed: true, after: reached };
  const files = filesLeft(kernel, ref, after, FILES_A_RUN);
  for (const digest of files) {
    if (spent()) return { done: false, failed: false, after: reached };
    if (!(await removePublished(kernel, digest, ground))) return { done: false, failed: true, after: reached };
    reached = digest;
  }
  return { done: files.length < FILES_A_RUN, failed: false, after: reached };
}

/** Marks a deleted edition destroyed, now that nothing of it is held. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function end(kernel: Kernel, { case: of, edition }: EditionRef): void {
  must(
    kernel.write(SYSTEM, (tx): Outcome<true, never> => {
      add(tx, DESTROYED, { case_id: of, edition, at: kernel.now() });
      for (const table of [ARCHIVING, DESTROYING])
        change(tx, sql`DELETE FROM ${table} WHERE case_id = ${of} AND edition = ${edition}`);
      return accept(true);
    }),
    "the end of a deleted edition",
  );
}

// ---- destroying the copy an entry carried ----

type CopyOwed = { readonly by: EntryRef; readonly sha256: Sha256Hex; readonly failures: number };

const copiesOwed = (kernel: Kernel, by: Instant): readonly CopyOwed[] =>
  kernel
    .rows(
      sql`SELECT d.case_id, d.entry, n.captured_sha256, coalesce(w.failures, 0) AS failures FROM ${ENTRIES} d JOIN ${ENTRIES} n ON n.case_id = d.case_id AND n.entry = d.target LEFT JOIN ${DESTROYING_COPIES} w ON w.case_id = d.case_id AND w.entry = d.entry WHERE d.kind = 'copy_deletion' AND NOT EXISTS (SELECT 1 FROM ${COPIES_DESTROYED} x WHERE x.case_id = d.case_id AND x.entry = d.entry) AND coalesce(w.due, d.published_at) <= ${by} ORDER BY d.write_order LIMIT ${COPIES_A_RUN}`,
    )
    .map((row) => ({
      by: { case: text(row, "case_id") as Id<"CASE">, entry: whole(row, "entry") },
      sha256: text(row, "captured_sha256") as Sha256Hex,
      failures: whole(row, "failures"),
    }));

function nextCopyDue(kernel: Kernel): Instant | null {
  const row = kernel.one(
    sql`SELECT min(coalesce(w.due, d.published_at)) AS due FROM ${ENTRIES} d LEFT JOIN ${DESTROYING_COPIES} w ON w.case_id = d.case_id AND w.entry = d.entry WHERE d.kind = 'copy_deletion' AND NOT EXISTS (SELECT 1 FROM ${COPIES_DESTROYED} x WHERE x.case_id = d.case_id AND x.entry = d.entry)`,
  );
  return row === null ? null : (textOrNull(row, "due") as Instant | null);
}

/** Whether a standing edition, an archive of one, or an entry whose copy stands carries a file. */
const isCarried = (kernel: Kernel, sha256: Sha256Hex): boolean =>
  kernel.one(
    sql`SELECT 1 AS held FROM ${FILES} f WHERE f.sha256 = ${sha256} AND f.held = 'file' AND NOT EXISTS (SELECT 1 FROM ${STAMPS} s WHERE s.case_id = f.case_id AND s.edition = f.edition AND s.stamp = 'deleted') UNION SELECT 1 FROM ${ARCHIVES} a WHERE a.sha256 = ${sha256} AND NOT EXISTS (SELECT 1 FROM ${STAMPS} s WHERE s.case_id = a.case_id AND s.edition = a.edition AND s.stamp = 'deleted') UNION SELECT 1 FROM ${ENTRIES} n WHERE n.captured_sha256 = ${sha256} AND n.captured_bytes IS NOT NULL AND NOT EXISTS (SELECT 1 FROM ${ENTRIES} d WHERE d.case_id = n.case_id AND d.target = n.entry AND d.kind = 'copy_deletion') LIMIT 1`,
  ) !== null;

/** Destroys the copies due that nothing standing carries, each marked once it is gone. Whether a litigation hold stood is
 *  recorded with the act by the package that keeps who made it. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:18rb1g — The marker that says a piece of work is complete is written last
async function destroyCopies(kernel: Kernel): Promise<boolean> {
  let ended = false;
  for (const { by, sha256, failures } of copiesOwed(kernel, kernel.now())) {
    const isGone = await removePublished(kernel, sha256, groundOf(kernel, by));
    ended ||= isGone;
    must(
      kernel.write(SYSTEM, (tx): Outcome<true, never> => {
        const { case: of, entry } = by;
        if (!isGone) {
          const due = later(kernel, Math.min(FIRST_RETRY_MILLISECONDS * 2 ** failures, LAST_RETRY_MILLISECONDS));
          change(
            tx,
            sql`INSERT INTO ${DESTROYING_COPIES} (case_id, entry, due, failures) VALUES (${of}, ${entry}, ${due}, ${failures + 1}) ON CONFLICT (case_id, entry) DO UPDATE SET due = excluded.due, failures = excluded.failures`,
          );
          return accept(true);
        }
        change(tx, sql`DELETE FROM ${DESTROYING_COPIES} WHERE case_id = ${of} AND entry = ${entry}`);
        // Another run may have ended it meanwhile.
        const done = kernel.one(
          sql`SELECT 1 AS held FROM ${COPIES_DESTROYED} WHERE case_id = ${of} AND entry = ${entry}`,
        );
        if (done === null) add(tx, COPIES_DESTROYED, { case_id: of, entry, at: kernel.now() });
        return accept(true);
      }),
      "how far a deleted copy is destroyed",
    );
  }
  return ended;
}

/** When the last of what an entry deleted was destroyed, or `null`. */
export function destroyedBy(kernel: Kernel, { case: of, entry }: EntryRef): Instant | null {
  const row = kernel.one(
    sql`SELECT x.at FROM ${COPIES_DESTROYED} x WHERE x.case_id = ${of} AND x.entry = ${entry} UNION SELECT d.at FROM ${DESTROYED} d JOIN ${STAMPS} s ON s.case_id = d.case_id AND s.edition = d.edition AND s.stamp = 'deleted' WHERE s.by_case = ${of} AND s.by_entry = ${entry}`,
  );
  return row === null ? null : (text(row, "at") as Instant);
}

// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function runOnce(kernel: Kernel): Promise<ConsumerRun> {
  const began = kernel.start.clock.now();
  const spent = (): boolean => kernel.start.clock.now() - began >= RUN_MILLISECONDS;
  const passed = new Set<string>();
  let endedRows = await destroyCopies(kernel);
  while (!spent()) {
    const owed = firstOwed(kernel, kernel.now(), passed);
    if (owed === null) break;
    const { ref, failures, after } = owed;
    passed.add(`${ref.case} ${ref.edition}`);
    const claim = acquireClaim(kernel.start.store, claimOf(ref), SYSTEM, CLAIM_MILLISECONDS);
    if (!claim.ok) {
      if (claim.code !== "claim_held" || claim.until === undefined) throw new Error(`publication: ${claim.code}`);
      // Its archives are being written: that run stops at its next piece, or its claim ends.
      keep(kernel, ref, claim.until, failures, after);
      continue;
    }
    try {
      const came = await destroy(kernel, owed, spent);
      if (came.done) {
        end(kernel, ref);
        endedRows = true;
      } else if (came.failed) {
        const wait = Math.min(FIRST_RETRY_MILLISECONDS * 2 ** failures, LAST_RETRY_MILLISECONDS);
        keep(kernel, ref, later(kernel, wait), failures + 1, came.after);
      } else keep(kernel, ref, kernel.now(), 0, came.after);
    } finally {
      releaseClaim(kernel.start.store, claim.value);
    }
  }
  return { endedRows };
}

const firstOf = (one: Instant | null, other: Instant | null): Instant | null =>
  one === null || (other !== null && compareInstants(other, one) < 0) ? other : one;

export function deletedEditions(kernel: Kernel): ConsumerSpec {
  return {
    name: "deleted-editions",
    phase: must(parsePhase(PHASE), "the consumer's phase"),
    wake: () => firstOf(nextDue(kernel), nextCopyDue(kernel)),
    due: () => firstOf(nextDue(kernel), nextCopyDue(kernel)),
    run: () => runOnce(kernel),
    holdsItself: false,
  };
}
