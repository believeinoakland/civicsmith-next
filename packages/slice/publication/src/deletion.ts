// An edition deleted for cause: whether one is, what of it another edition or entry still carries, and the consumer
// `deleted-editions`, which destroys the rest. The commit that deletes an edition already hides all it said, since every
// read asks here first; the bytes go after, since a bucket has to be waited for.
import {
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
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  parseFileUpload,
  releaseClaim,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { DeletionGround, DocketEntry, EditionRef, EntryBody, EntryRef } from "../contract.ts";
import { add, change, inJson, type Kernel, keyAsActor, text, textOrNull, whole } from "./kernel.ts";
import { accept, must } from "./outcome.ts";
import {
  ARCHIVES,
  ARCHIVING,
  DESTROYED,
  DESTROYING,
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

export const anyDeleted = (kernel: Kernel): boolean =>
  kernel.one(sql`SELECT 1 AS held FROM ${STAMPS} WHERE stamp = 'deleted' LIMIT 1`) !== null;

/** What the entry that deleted an edition says, and the day it is dated. It is read whatever an order withholds of it. */
export function deletionAt(
  kernel: Kernel,
  { case: of, entry }: EntryRef,
): Extract<EntryBody, { kind: "deletion" }> & Pick<DocketEntry, "date"> {
  const row = kernel.one(sql`SELECT text_sha256 FROM ${ENTRIES} WHERE case_id = ${of} AND entry = ${entry}`);
  if (row === null) throw new Error("publication: the entry that deleted an edition is not held");
  const { body, date } = JSON.parse(textOf(kernel, text(row, "text_sha256"))) as DocketEntry;
  if (body.kind !== "deletion") throw new Error("publication: an edition is deleted by an entry of another kind");
  return { ...body, date };
}

/** The first of some files that an edition deleted and not yet destroyed carried, or `null`. While one is, no act that
 *  carries it is committed, so nothing standing comes to need a file that is about to go. */
export function beingDestroyed(kernel: Kernel, files: readonly Sha256Hex[]): Sha256Hex | null {
  for (const json of inJson([...new Set(files)])) {
    const row = kernel.one(
      sql`SELECT f.sha256 FROM ${STAMPS} s JOIN ${FILES} f ON f.case_id = s.case_id AND f.edition = s.edition WHERE s.stamp = 'deleted' AND NOT EXISTS (SELECT 1 FROM ${DESTROYED} d WHERE d.case_id = s.case_id AND d.edition = s.edition) AND f.sha256 IN (SELECT value FROM json_each(${json})) LIMIT 1`,
    );
    if (row !== null) return text(row, "sha256") as Sha256Hex;
  }
  return null;
}

/** How many editions were destroyed so far. An act made ready before the last of them may count on a file gone since. */
export const destroyedSoFar = (kernel: Kernel): number =>
  whole(kernel.one(sql`SELECT count(*) AS n FROM ${DESTROYED}`) ?? { n: 0 }, "n");

/** Forgets what an edition's text gives again, in the commit that deletes it. */
export function forgetText(tx: Transaction, { case: of, edition }: EditionRef): void {
  for (const table of [NAMINGS, RESTS, WORDS])
    change(tx, sql`DELETE FROM ${table} WHERE case_id = ${of} AND edition = ${edition}`);
}

// ---- destroying it ----

const TEXTS_AT_ONCE = 200;
/** What one run does before it leaves the rest to the next. */
const FILES_A_RUN = 400;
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
      sql`SELECT DISTINCT o.sha256 FROM (SELECT sha256 FROM ${FILES} WHERE case_id = ${of} AND edition = ${edition} AND held = 'file' UNION SELECT sha256 FROM ${ARCHIVES} WHERE case_id = ${of} AND edition = ${edition} UNION SELECT json_extract(step, '$.sha256') FROM ${ARCHIVING} WHERE case_id = ${of} AND edition = ${edition} AND json_extract(step, '$.sha256') IS NOT NULL) o WHERE o.sha256 > ${after} AND NOT EXISTS (SELECT 1 FROM ${FILES} f WHERE f.sha256 = o.sha256 AND NOT EXISTS (SELECT 1 FROM ${STAMPS} s WHERE s.case_id = f.case_id AND s.edition = f.edition AND s.stamp = 'deleted')) AND NOT EXISTS (SELECT 1 FROM ${ARCHIVES} a WHERE a.sha256 = o.sha256 AND NOT EXISTS (SELECT 1 FROM ${STAMPS} s WHERE s.case_id = a.case_id AND s.edition = a.edition AND s.stamp = 'deleted')) AND NOT EXISTS (SELECT 1 FROM ${ENTRIES} n WHERE n.captured_sha256 = o.sha256 AND n.captured_bytes IS NOT NULL) ORDER BY o.sha256 LIMIT ${most}`,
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
    if (!(await deletePublishedFile(kernel.start.files, digest, ground)).ok)
      return { done: false, failed: true, after: reached };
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

// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function runOnce(kernel: Kernel): Promise<ConsumerRun> {
  const began = kernel.start.clock.now();
  const spent = (): boolean => kernel.start.clock.now() - began >= RUN_MILLISECONDS;
  const passed = new Set<string>();
  let endedRows = false;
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

export function deletedEditions(kernel: Kernel): ConsumerSpec {
  return {
    name: "deleted-editions",
    phase: must(parsePhase(PHASE), "the consumer's phase"),
    wake: () => nextDue(kernel),
    due: () => nextDue(kernel),
    run: () => runOnce(kernel),
    holdsItself: false,
  };
}
