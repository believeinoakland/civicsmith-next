// What an entry of the docket deleted for cause, an edition whole, a document of some or the copy another entry carried:
// that it is owed to be destroyed, written as the entry is placed, and the consumer `deleted-editions`, which destroys
// what nothing standing carries. The commit that deletes already hides all of it, since every read asks the docket first; the bytes go after,
// since a bucket has to be waited for.
import type { Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type ConsumerRun, type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  abandonFile,
  acquireClaim,
  askHold,
  type Claim,
  deletePublishedFile,
  expunge,
  type HoldAnswer,
  parseFileUpload,
  type Row,
  releaseClaim,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { DeletionPlaced, EditionRef, EntryRef } from "@civicsmith/slice-public-docket";
import { groundOf, isCarried, remove } from "./dropping.ts";
import { add, change, editionRef, type Kernel, keyAsActor, text, textOrNull, whole } from "./kernel.ts";
import { accept, must } from "./outcome.ts";
import {
  ARCHIVES,
  ARCHIVING,
  DELETIONS,
  EDITIONS,
  FILES,
  NAMINGS,
  REMOVED_UNDER_HOLD,
  RESTS,
  SYSTEM,
  TAKEN,
  TEXTS,
  WORDS,
} from "./tables.ts";
import { take, takenIn } from "./taken.ts";

// ---- in the commit that deletes ----

/** Forgets what an edition's text gives again. */
export function forgetText(tx: Transaction, { case: of, edition }: EditionRef): void {
  for (const table of [NAMINGS, RESTS, WORDS])
    change(tx, sql`DELETE FROM ${table} WHERE case_id = ${of} AND edition = ${edition}`);
}

/** Writes that what an entry deleted is owed to be destroyed; keeps what a document's deletion takes, and forgets the words
 *  of an edition deleted. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export function owe(kernel: Kernel, tx: Transaction, deletion: DeletionPlaced): void {
  const { by, ground, key } = deletion;
  if (deletion.deletes === "edition") forgetText(tx, deletion.at);
  if (deletion.deletes === "document") take(kernel, tx, by, deletion.from);
  const edition = deletion.deletes === "edition" ? deletion.at.edition : null;
  const [entry, file] = deletion.deletes === "copy" ? [deletion.entry.entry, deletion.file] : [null, null];
  const order = ground.is === "court_order" ? ground.order : null;
  const at = kernel.now();
  change(
    tx,
    sql`INSERT INTO ${DELETIONS} (by_case, by_entry, case_id, edition, entry, file, ground, order_case, order_entry, signing_key, at, state, due, failures, after, destroyed_at) VALUES (${by.case}, ${by.entry}, ${by.case}, ${edition}, ${entry}, ${file}, ${ground.is}, ${order?.case ?? null}, ${order?.entry ?? null}, ${key}, ${at}, 'owed', ${at}, 0, '', NULL)`,
  );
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

/** Something deleted and not yet destroyed. */
type Owed = {
  readonly by: EntryRef;
  readonly what:
    | { readonly edition: EditionRef }
    | { readonly file: Sha256Hex }
    | { readonly document: ReturnType<typeof takenIn> };
  readonly ground: ReturnType<typeof groundOf>;
  readonly key: string;
  readonly failures: number;
  readonly after: string;
};

const owedOf = (kernel: Kernel, row: Row): Owed => {
  const file = textOrNull(row, "file") as Sha256Hex | null;
  const by = { case: text(row, "by_case") as Id<"CASE">, entry: whole(row, "by_entry") };
  return {
    by,
    what:
      file !== null
        ? { file }
        : row["edition"] !== null
          ? { edition: editionRef(row) }
          : { document: takenIn(kernel, by) },
    ground: groundOf(row),
    key: text(row, "signing_key"),
    failures: whole(row, "failures"),
    after: text(row, "after"),
  };
};

/** What was deleted first of all that is due now, passing over what this run came to already. */
function firstOwed(kernel: Kernel, passed: ReadonlySet<string>): Owed | null {
  const row = kernel
    .rows(
      sql`SELECT * FROM ${DELETIONS} WHERE state <> 'destroyed' AND due <= ${kernel.now()} ORDER BY at, by_case, by_entry LIMIT ${passed.size + 1}`,
    )
    .find((one) => !passed.has(`${text(one, "by_case")} ${whole(one, "by_entry")}`));
  return row === undefined ? null : owedOf(kernel, row);
}

function nextDue(kernel: Kernel): Instant | null {
  const row = kernel.one(sql`SELECT min(due) AS due FROM ${DELETIONS} WHERE state <> 'destroyed'`);
  return row === null ? null : (textOrNull(row, "due") as Instant | null);
}

/** Keeps how far the destruction of something has come, and when it goes on. */
function keep(kernel: Kernel, { by }: Owed, due: Instant, failures: number, after: string): void {
  const state = after === "" ? "owed" : "under_way";
  must(
    kernel.write(SYSTEM, (tx): Outcome<true, never> => {
      change(
        tx,
        sql`UPDATE ${DELETIONS} SET state = ${state}, due = ${due}, failures = ${failures}, after = ${after} WHERE by_case = ${by.case} AND by_entry = ${by.entry} AND state <> 'destroyed'`,
      );
      return accept(true);
    }),
    "how far something deleted is destroyed",
  );
}

/** The editions whose archives a deletion touches, each once. */
function editionsIn({ what }: Owed): readonly EditionRef[] {
  if ("edition" in what) return [what.edition];
  if ("file" in what) return [];
  return [...new Map(what.document.map(({ at }) => [at.edition, at])).values()];
}

/** Marks something destroyed, now that nothing of it is held. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function end(kernel: Kernel, owed: Owed): void {
  const { by } = owed;
  must(
    kernel.write(SYSTEM, (tx): Outcome<true, never> => {
      change(
        tx,
        sql`UPDATE ${DELETIONS} SET state = 'destroyed', destroyed_at = ${kernel.now()} WHERE by_case = ${by.case} AND by_entry = ${by.entry} AND state <> 'destroyed'`,
      );
      // What was under way of an edition that stands is begun again, without what was taken.
      for (const { case: of, edition } of editionsIn(owed))
        change(tx, sql`DELETE FROM ${ARCHIVING} WHERE case_id = ${of} AND edition = ${edition}`);
      return accept(true);
    }),
    "the end of something deleted",
  );
}

/** Texts of a deleted edition that are still held and that no standing one carries. */
const textsLeft = (kernel: Kernel, { case: of, edition }: EditionRef): readonly string[] =>
  kernel
    .rows(
      sql`SELECT DISTINCT t.sha256 FROM (SELECT sha256 FROM ${FILES} WHERE case_id = ${of} AND edition = ${edition} AND held = 'text' UNION SELECT manifest FROM ${EDITIONS} WHERE case_id = ${of} AND edition = ${edition}) o JOIN ${TEXTS} t ON t.sha256 = o.sha256 WHERE NOT EXISTS (SELECT 1 FROM ${FILES} f WHERE f.sha256 = t.sha256 AND NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = f.case_id AND d.edition = f.edition)) AND NOT EXISTS (SELECT 1 FROM ${EDITIONS} e WHERE e.manifest = t.sha256 AND NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = e.case_id AND d.edition = e.edition)) LIMIT ${TEXTS_AT_ONCE}`,
    )
    .map((row) => text(row, "sha256"));

/** Files after a digest that a deletion takes: of an edition all it had, and of a document what was taken with it, an
 *  archive under way among both. */
function filesLeft(kernel: Kernel, { by, what, after }: Owed): readonly Sha256Hex[] {
  if ("file" in what) return [what.file];
  const { case: of, edition } = "edition" in what ? what.edition : { case: by.case, edition: null };
  const rows = kernel.rows(
    edition === null
      ? sql`SELECT DISTINCT o.sha256 FROM (SELECT sha256 FROM ${TAKEN} WHERE case_id = ${of} AND by_entry = ${by.entry} UNION SELECT json_extract(a.step, '$.sha256') FROM ${ARCHIVING} a WHERE a.case_id = ${of} AND a.edition IN (SELECT edition FROM ${TAKEN} WHERE case_id = ${of} AND by_entry = ${by.entry})) o WHERE o.sha256 > ${after} ORDER BY o.sha256 LIMIT ${FILES_A_RUN}`
      : sql`SELECT DISTINCT o.sha256 FROM (SELECT sha256 FROM ${FILES} WHERE case_id = ${of} AND edition = ${edition} AND held = 'file' UNION SELECT sha256 FROM ${ARCHIVES} WHERE case_id = ${of} AND edition = ${edition} UNION SELECT json_extract(step, '$.sha256') FROM ${ARCHIVING} WHERE case_id = ${of} AND edition = ${edition}) o WHERE o.sha256 > ${after} ORDER BY o.sha256 LIMIT ${FILES_A_RUN}`,
  );
  return rows.map((row) => text(row, "sha256") as Sha256Hex);
}

/** Abandons the upload of an archive under way, whose parts hold what the archive would, and says whether none is left. */
export async function dropUpload(kernel: Kernel, { case: of, edition }: EditionRef): Promise<boolean> {
  const row = kernel.one(sql`SELECT step FROM ${ARCHIVING} WHERE case_id = ${of} AND edition = ${edition}`);
  const step = row === null ? null : textOrNull(row, "step");
  const kept = step === null ? null : ((JSON.parse(step) as { readonly upload?: JsonValue }).upload ?? null);
  if (kept === null) return true;
  const upload = parseFileUpload(kept);
  return !upload.ok || (await abandonFile(kernel.start.files, upload.value)).ok;
}

/** Records, the first time, that something deleted goes while a hold stands or can't be asked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function noteHold(kernel: Kernel, tx: Transaction, { by, what }: Owed, { stands }: HoldAnswer): void {
  if (stands === false) return;
  const told = kernel.one(
    sql`SELECT 1 AS told FROM ${REMOVED_UNDER_HOLD} WHERE by_case = ${by.case} AND by_entry = ${by.entry}`,
  );
  if (told !== null) return;
  const from =
    "document" in what
      ? what.document.map(({ at, material }) => ({ from_edition: at.edition, material }))
      : [{ from_edition: 0, material: "" }];
  const hold = stands === null ? "unknown" : "in_place";
  const at = kernel.now();
  for (const one of from) add(tx, REMOVED_UNDER_HOLD, { by_case: by.case, by_entry: by.entry, ...one, hold, at });
}

/** Asks the hold and, in one commit under the key that signed the deletion, records one that stands and does the work
 *  given. */
const underHold = (kernel: Kernel, owed: Owed, work: (tx: Transaction, hold: HoldAnswer) => void): Promise<void> =>
  askHold(kernel.start.store, { form: "whole" }, (hold) => {
    must(
      kernel.write(keyAsActor(owed.key), (tx): Outcome<true, never> => {
        noteHold(kernel, tx, owed, hold);
        work(tx, hold);
        return accept(true);
      }),
      "what is destroyed of something deleted",
    );
  });

/** Removes some files that something deleted carried, but for what something standing carries, and returns the last
 *  removed, with whether the store failed. The store of files asks no hold of its own. */
async function removeFiles(
  kernel: Kernel,
  owed: Owed,
  files: readonly Sha256Hex[],
  spent: () => boolean,
): Promise<{ readonly failed: boolean; readonly after: string; readonly isAll: boolean }> {
  let after = owed.after;
  if (files.some((file) => !isCarried(kernel, file))) await underHold(kernel, owed, () => undefined);
  for (const file of files) {
    if (spent()) return { failed: false, after, isAll: false };
    if (isCarried(kernel, file)) {
      after = file;
      continue;
    }
    const gone = await remove(
      kernel,
      file,
      () => isCarried(kernel, file),
      () => deletePublishedFile(kernel.start.files, file, owed.ground),
    );
    if (gone?.ok === false) return { failed: true, after, isAll: false };
    after = file;
  }
  return { failed: false, after, isAll: true };
}

/** What came of one run at something: whether all of it is gone, whether the store failed, and the last file removed. */
type Came = { readonly done: boolean; readonly failed: boolean; readonly after: string };

/** Destroys what something deleted held, as far as the run's share goes: the texts, which only an edition has; then the
 *  uploads of archives under way; then the files. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
async function destroy(kernel: Kernel, owed: Owed, spent: () => boolean): Promise<Came> {
  const { what, ground, key, after } = owed;
  const actor = keyAsActor(key);
  const at = "edition" in what ? what.edition : null;
  while (at !== null && textsLeft(kernel, at).length > 0) {
    if (spent()) return { done: false, failed: false, after };
    await underHold(kernel, owed, (tx, hold) => {
      // Asking may have taken a while, so what is left is read again.
      for (const sha256 of textsLeft(kernel, at))
        must(expunge(tx, TEXTS, { sha256 }, ground, actor, hold), "a text of a deleted edition");
    });
  }
  for (const one of editionsIn(owed))
    if (!(await dropUpload(kernel, one))) return { done: false, failed: true, after };
  const files = filesLeft(kernel, owed);
  const came = await removeFiles(kernel, owed, files, spent);
  return { done: came.isAll && files.length < FILES_A_RUN, failed: came.failed, after: came.after };
}

/** When the last of what an entry deleted was destroyed, or `null`. */
export function destroyedBy(kernel: Kernel, { case: of, entry }: EntryRef): Instant | null {
  const row = kernel.one(sql`SELECT destroyed_at FROM ${DELETIONS} WHERE by_case = ${of} AND by_entry = ${entry}`);
  return row === null ? null : (textOrNull(row, "destroyed_at") as Instant | null);
}

/** Keeps what came of a run at something. Whatever failed waits longer each time. */
function ended(kernel: Kernel, owed: Owed, { done, failed, after }: Came): boolean {
  if (done) end(kernel, owed);
  else if (failed) {
    const wait = Math.min(FIRST_RETRY_MILLISECONDS * 2 ** owed.failures, LAST_RETRY_MILLISECONDS);
    keep(kernel, owed, kernel.later(wait), owed.failures + 1, after);
  } else keep(kernel, owed, kernel.now(), 0, after);
  return done;
}

// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function runOnce(kernel: Kernel): Promise<ConsumerRun> {
  const began = kernel.start.clock.now();
  const spent = (): boolean => kernel.start.clock.now() - began >= RUN_MILLISECONDS;
  const passed = new Set<string>();
  let endedRows = false;
  while (!spent()) {
    const owed = firstOwed(kernel, passed);
    if (owed === null) break;
    passed.add(`${owed.by.case} ${owed.by.entry}`);
    const claims: Claim[] = [];
    try {
      let until: Instant | null = null;
      for (const at of editionsIn(owed)) {
        const claim = acquireClaim(kernel.start.store, claimOf(at), SYSTEM, CLAIM_MILLISECONDS);
        if (claim.ok) claims.push(claim.value);
        else if (claim.code !== "claim_held" || claim.until === undefined)
          throw new Error(`publication: ${claim.code}`);
        else until = claim.until;
      }
      // Archives of one are being written: that run stops at its next piece, or its claim ends.
      if (until !== null) keep(kernel, owed, until, owed.failures, owed.after);
      else if (ended(kernel, owed, await destroy(kernel, owed, spent))) endedRows = true;
    } finally {
      for (const claim of claims) releaseClaim(kernel.start.store, claim);
    }
  }
  return { endedRows };
}

export const deletedEditions = (kernel: Kernel): ConsumerSpec => ({
  name: "deleted-editions",
  phase: must(parsePhase(PHASE), "the consumer's phase"),
  wake: () => nextDue(kernel),
  due: () => nextDue(kernel),
  run: () => runOnce(kernel),
  holdsItself: false,
});
