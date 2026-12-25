import sys; sys.path.insert(0,sys.path[0])
from sub import sub
B='/home/user/w5-document-deletion/packages/slice/publication/'
K='// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why\n'
sub(B+'src/case-files.ts',[
("""/** A step as it was kept, or the beginning where it cannot be taken up again; `null` where every part is written. */
function stepKept(kernel: Kernel, work: Work, kept: string | null): Step | null {
  if (kept === null) return nextPart(kernel, work, 1);
""","""/** A step as it was kept, or the beginning where it cannot be taken up again. */
function stepKept(kept: string | null): Step {
  if (kept === null) return partBegun(1);
"""),
("""    const work = workOn(kernel, ref);
    // One deleted""","""    // One deleted"""),
("""    let step = stepKept(kernel, work, owed.step);
    try {
""","""    let step: Step | null = stepKept(owed.step);
    let work: Work | null = null;
    try {
      work = workOn(kernel, ref);
      // Some of its parts may be written already, where a document was taken from another.
      if (owed.step === null) step = nextPart(kernel, work, 1);
"""),
("""      const isLost = error instanceof Lost;
      if (isLost && (""","""      const isLost = error instanceof Lost;
      if (isLost && work !== null && ("""),
])
sub(B+'src/deletion.ts',[
("""// What an entry of the docket deleted for cause, an edition whole or the copy another entry carried: that it is owed to be
""","""// What an entry of the docket deleted for cause, an edition whole, a document or the copy another entry carried: that it is owed to be
"""),
("""  RESTS,
  SYSTEM,
  TEXTS,
  WORDS,
} from "./tables.ts";
""","""  RESTS,
  SYSTEM,
  TAKEN,
  TEXTS,
  WORDS,
} from "./tables.ts";
import { take, takenIn } from "./taken.ts";
"""),
("""/** Writes that what an entry deleted is owed to be destroyed, and forgets the words of an edition deleted. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export function owe(kernel: Kernel, tx: Transaction, deletion: DeletionPlaced): void {
  const { by, ground, key } = deletion;
  if (deletion.deletes === "edition") forgetText(tx, deletion.at);
  const [of, edition, entry, file] =
    deletion.deletes === "edition"
      ? [deletion.at.case, deletion.at.edition, null, null]
      : [deletion.entry.case, null, deletion.entry.entry, deletion.file];
""","""/** Writes that what an entry deleted is owed to be destroyed; keeps what a document's deletion takes, and forgets the words
 *  of an edition deleted. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
"""+K+"""export function owe(kernel: Kernel, tx: Transaction, deletion: DeletionPlaced): void {
  const { by, ground, key } = deletion;
  if (deletion.deletes === "edition") forgetText(tx, deletion.at);
  if (deletion.deletes === "document") take(kernel, tx, by, deletion.from);
  const edition = deletion.deletes === "edition" ? deletion.at.edition : null;
  const [entry, file] = deletion.deletes === "copy" ? [deletion.entry.entry, deletion.file] : [null, null];
"""),
("""${by.entry}, ${of}, ${edition}""","""${by.entry}, ${by.case}, ${edition}"""),
("""  readonly what: { readonly edition: EditionRef } | { readonly file: Sha256Hex };
""","""  readonly what:
    | { readonly edition: EditionRef }
    | { readonly file: Sha256Hex }
    | { readonly document: ReturnType<typeof takenIn> };
"""),
("""const owedOf = (row: Row): Owed => {
  const file = textOrNull(row, "file") as Sha256Hex | null;
  return {
    by: { case: text(row, "by_case") as Id<"CASE">, entry: whole(row, "by_entry") },
    what: file === null ? { edition: editionRef(row) } : { file },
""","""const owedOf = (kernel: Kernel, row: Row): Owed => {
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
"""),
("""owedOf(row);
}""","""owedOf(kernel, row);
}"""),
("""/** Marks something destroyed, now""","""/** The editions whose archives a deletion touches, each once. */
function editionsIn({ what }: Owed): readonly EditionRef[] {
  if ("edition" in what) return [what.edition];
  if ("file" in what) return [];
  return [...new Map(what.document.map(({ at }) => [at.edition, at])).values()];
}

/** Marks something destroyed, now"""),
("""function end(kernel: Kernel, { by, what }: Owed): void {
""","""function end(kernel: Kernel, owed: Owed): void {
  const { by } = owed;
"""),
("""      if ("edition" in what) {
        const { case: of, edition } = what.edition;
        change(tx, sql`DELETE FROM ${ARCHIVING} WHERE case_id = ${of} AND edition = ${edition}`);
      }
""","""      // What was under way of an edition that stands is begun again, without what was taken.
      for (const { case: of, edition } of editionsIn(owed))
        change(tx, sql`DELETE FROM ${ARCHIVING} WHERE case_id = ${of} AND edition = ${edition}`);
"""),
("""/** Files of a deleted edition after a digest that no standing one carries, an archive of it under way among them. */
const filesLeft = (kernel: Kernel, { case: of, edition }: EditionRef, after: string): readonly Sha256Hex[] =>
  kernel
    .rows(
""","""/** Files after a digest that a deletion takes: of an edition all it had, and of a document what was taken with it, an
 *  archive under way among both. */
function filesLeft(kernel: Kernel, { by, what, after }: Owed): readonly Sha256Hex[] {
  if ("file" in what) return [what.file];
  const { case: of, edition } = "edition" in what ? what.edition : { case: by.case, edition: null };
  const rows = kernel.rows(
"""),
("""      sql`SELECT DISTINCT o.sha256 FROM (SELECT sha256 FROM ${FILES} WHERE case_id = ${of} AND edition = ${edition} AND held = 'file' UNION SELECT sha256 FROM ${ARCHIVES} WHERE case_id = ${of} AND edition = ${edition} UNION SELECT json_extract(step, '$.sha256') FROM ${ARCHIVING} WHERE case_id = ${of} AND edition = ${edition} AND json_extract(step, '$.sha256') IS NOT NULL) o WHERE o.sha256 > ${after} AND NOT EXISTS (SELECT 1 FROM ${FILES} f WHERE f.sha256 = o.sha256 AND NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = f.case_id AND d.edition = f.edition)) AND NOT EXISTS (SELECT 1 FROM ${ARCHIVES} a WHERE a.sha256 = o.sha256 AND NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = a.case_id AND d.edition = a.edition)) ORDER BY o.sha256 LIMIT ${FILES_A_RUN}`,
    )
    .map((row) => text(row, "sha256") as Sha256Hex);
""","""    edition === null
      ? sql`SELECT DISTINCT o.sha256 FROM (SELECT sha256 FROM ${TAKEN} WHERE case_id = ${of} AND by_entry = ${by.entry} UNION SELECT json_extract(a.step, '$.sha256') FROM ${ARCHIVING} a WHERE a.case_id = ${of} AND a.edition IN (SELECT edition FROM ${TAKEN} WHERE case_id = ${of} AND by_entry = ${by.entry})) o WHERE o.sha256 > ${after} ORDER BY o.sha256 LIMIT ${FILES_A_RUN}`
      : sql`SELECT DISTINCT o.sha256 FROM (SELECT sha256 FROM ${FILES} WHERE case_id = ${of} AND edition = ${edition} AND held = 'file' UNION SELECT sha256 FROM ${ARCHIVES} WHERE case_id = ${of} AND edition = ${edition} UNION SELECT json_extract(step, '$.sha256') FROM ${ARCHIVING} WHERE case_id = ${of} AND edition = ${edition}) o WHERE o.sha256 > ${after} ORDER BY o.sha256 LIMIT ${FILES_A_RUN}`,
  );
  return rows.map((row) => text(row, "sha256") as Sha256Hex);
}
"""),
("""function noteHold(kernel: Kernel, tx: Transaction, { by }: Owed, { stands }: HoldAnswer): void {""","""function noteHold(kernel: Kernel, tx: Transaction, { by, what }: Owed, { stands }: HoldAnswer): void {"""),
("""  add(tx, REMOVED_UNDER_HOLD, {
    by_case: by.case,
    by_entry: by.entry,
    hold: stands === null ? "unknown" : "in_place",
    at: kernel.now(),
  });
""","""  const from =
    "document" in what
      ? what.document.map(({ at, material }) => ({ from_edition: at.edition, material }))
      : [{ from_edition: 0, material: "" }];
  const hold = stands === null ? "unknown" : "in_place";
  const at = kernel.now();
  for (const one of from) add(tx, REMOVED_UNDER_HOLD, { by_case: by.case, by_entry: by.entry, ...one, hold, at });
"""),
("""    if (spent()) return { failed: false, after, isAll: false };
    const gone""","""    if (spent()) return { failed: false, after, isAll: false };
    if (isCarried(kernel, file)) {
      after = file;
      continue;
    }
    const gone"""),
("""/** Destroys what a deleted edition held, as far as the run's share goes. */
async function destroyEdition(kernel: Kernel, owed: Owed, at: EditionRef, spent: () => boolean): Promise<Came> {
  const { ground, key, after } = owed;
  const actor = keyAsActor(key);
  while (textsLeft(kernel, at).length > 0) {
""","""/** Destroys what something deleted held, as far as the run's share goes: the texts, which only an edition has; then the
 *  uploads of archives under way; then the files. */
"""+K+"""async function destroy(kernel: Kernel, owed: Owed, spent: () => boolean): Promise<Came> {
  const { what, ground, key, after } = owed;
  const actor = keyAsActor(key);
  const at = "edition" in what ? what.edition : null;
  while (at !== null && textsLeft(kernel, at).length > 0) {
"""),
("""  if (!(await dropUpload(kernel, at))) return { done: false, failed: true, after };
  const files = filesLeft(kernel, at, after);
""","""  for (const one of editionsIn(owed))
    if (!(await dropUpload(kernel, one))) return { done: false, failed: true, after };
  const files = filesLeft(kernel, owed);
"""),
(K+"""async function destroyCopy(kernel: Kernel, owed: Owed, file: Sha256Hex, spent: () => boolean): Promise<Came> {
  const came = await removeFiles(kernel, owed, [file], spent);
  return { done: came.isAll, failed: came.failed, after: "" };
}

""",""),
("""    if ("file" in owed.what) {
      if (ended(kernel, owed, await destroyCopy(kernel, owed, owed.what.file, spent))) endedRows = true;
      continue;
    }
    const { edition: at } = owed.what;
    const claim = acquireClaim(kernel.start.store, claimOf(at), SYSTEM, CLAIM_MILLISECONDS);
    if (!claim.ok) {
      if (claim.code !== "claim_held" || claim.until === undefined) throw new Error(`publication: ${claim.code}`);
      // Its archives are being written: that run stops at its next piece, or its claim ends.
      keep(kernel, owed, claim.until, owed.failures, owed.after);
      continue;
    }
    try {
      if (ended(kernel, owed, await destroyEdition(kernel, owed, at, spent))) endedRows = true;
    } finally {
      releaseClaim(kernel.start.store, claim.value);
    }
""","""    const claims: Claim[] = [];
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
"""),
("""  askHold,
""","""  askHold,
  type Claim,
"""),
])
