import sys; sys.path.insert(0,sys.path[0])
from sub import sub
B='/home/user/w5-document-deletion/packages/slice/publication/'
K='// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why\n'
sub(B+'src/tables.ts',[
("""/** Each archive of a case file whose bytes are held. */
export const ARCHIVES = published("archives", ["case_id", "edition", "part"], (t) => [""","""/** Each archive of a case file that was written: of a part, one of which `TAKEN` has no row, and any that did. */
export const ARCHIVES = published("archives", ["case_id", "edition", "part", "sha256"], (t) => ["""),
("""/** That an edition's archives are all written, or stopped at a lost file. An edition with no row here is still owed. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const ARCHIVED = published("archived", ["case_id", "edition"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, lost TEXT, at TEXT NOT NULL)`,
]);

/** What an entry deleted for cause, one row for each such entry (`by_case`, `by_entry`): an edition whole, or the copy
 *  that another entry of the same docket carried, by that entry and its `file`; the ground, with its order; the key that
 *  signed the deletion; and how far its destruction has come. It is `owed`, tried at `due` and again after so many
 *  `failures`; `under_way`, its files destroyed as far as `after`; or `destroyed`, at the instant given. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
""","""/** That an edition's archives are all written, or stopped at a lost file, since so many entries had each `taken` a
 *  document from it. An edition with no row here for as many as have now is still owed. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const ARCHIVED = published("archived", ["case_id", "edition", "taken"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, taken INTEGER NOT NULL, lost TEXT, at TEXT NOT NULL)`,
]);

/** Each file that the deletion of a document took from an edition that stays, and each archive that held one, by its
 *  digest; what the document went by there, `material`; and the entry of the same docket that did it. */
"""+K+"""export const TAKEN = published("taken", ["case_id", "edition", "material", "sha256"], (t) => [
  sql`CREATE TABLE ${t} (case_id TEXT NOT NULL, edition INTEGER NOT NULL, material TEXT NOT NULL, sha256 TEXT NOT NULL, by_entry INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_sha256 ON ${t} (sha256, case_id, edition)`,
  sql`CREATE INDEX ${t}_by_entry ON ${t} (case_id, by_entry)`,
]);

/** What an entry deleted for cause, one row for each such entry (`by_case`, `by_entry`): an edition whole; the copy
 *  that another entry of the same docket carried, by that entry and its `file`; or, where the row names neither, one
 *  document, of which `TAKEN` says what went and from where; the ground, with its order; the key that signed the
 *  deletion; and how far its destruction has come. It is `owed`, tried at `due` and again after so many `failures`;
 *  `under_way`, its files destroyed as far as `after`; or `destroyed`, at the instant given. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
"""+K),
("""/** That what an entry deleted was destroyed while a litigation hold stood, or could not be asked: which, `in_place` or
 *  `unknown`; and when the first of it went so. */
""","""/** That what an entry deleted was destroyed while a litigation hold stood, or could not be asked: which, `in_place` or
 *  `unknown`; and when the first of it went so. Of a document there is a row for each edition it went from and what it
 *  went by there; of anything else one, with 0 and `''` in their place. */
"""),
("""published("removed_under_hold", ["by_case", "by_entry"], (t) => [
  sql`CREATE TABLE ${t} (by_case TEXT NOT NULL, by_entry INTEGER NOT NULL, hold""","""published("removed_under_hold", ["by_case", "by_entry", "from_edition", "material"], (t) => [
  sql`CREATE TABLE ${t} (by_case TEXT NOT NULL, by_entry INTEGER NOT NULL, from_edition INTEGER NOT NULL, material TEXT NOT NULL, hold"""),
("""    ARCHIVED,
    DELETIONS,""","""    ARCHIVED,
    TAKEN,
    DELETIONS,"""),
])
sub(B+'src/readings.ts',[
("""  SIGNATURES,
  TEXTS,
} from""","""  SIGNATURES,
  TAKEN,
  TEXTS,
} from"""),
("""    [DELETIONS.name]: SAYS_NOTHING,
""","""    [TAKEN.name]: SAYS_NOTHING,
    [DELETIONS.name]: SAYS_NOTHING,
"""),
])
sub(B+'src/dropping.ts',[
("""import { ARCHIVES, ARCHIVING, DELETIONS, DROPPING, FILES, SYSTEM } from""","""import { ARCHIVES, ARCHIVING, DELETIONS, DROPPING, FILES, SYSTEM, TAKEN } from"""),
("""/** Whether a standing edition, an archive of one, made or under way, or an entry whose copy stands carries a file. */
export const isCarried = (kernel: Kernel, sha256: Sha256Hex): boolean =>
  kernel.one(
    sql`SELECT 1 AS held FROM (SELECT case_id, edition FROM ${FILES} WHERE sha256 = ${sha256} AND held = 'file' UNION ALL SELECT case_id, edition FROM ${ARCHIVES} WHERE sha256 = ${sha256} UNION ALL SELECT case_id, edition FROM ${ARCHIVING} WHERE json_extract(step, '$.sha256') = ${sha256}) c WHERE NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = c.case_id AND d.edition = c.edition) LIMIT 1`,
  ) !== null || isCopy(kernel, sha256);
""","""/** Whether a standing edition from which it wasn't taken, an archive of one, or an entry whose copy stands carries a
 *  file; an archive under way too, but for one of an edition that something taken is still to be destroyed of. */
export const isCarried = (kernel: Kernel, sha256: Sha256Hex): boolean =>
  kernel.one(
    sql`SELECT 1 AS held FROM (SELECT case_id, edition FROM ${FILES} WHERE sha256 = ${sha256} AND held = 'file' UNION ALL SELECT case_id, edition FROM ${ARCHIVES} WHERE sha256 = ${sha256}) c WHERE NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = c.case_id AND d.edition = c.edition) AND NOT EXISTS (SELECT 1 FROM ${TAKEN} t WHERE t.case_id = c.case_id AND t.edition = c.edition AND t.sha256 = ${sha256}) LIMIT 1`,
  ) !== null ||
  kernel.one(
    sql`SELECT 1 AS held FROM ${ARCHIVING} a WHERE json_extract(a.step, '$.sha256') = ${sha256} AND NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = a.case_id AND d.edition = a.edition) AND NOT EXISTS (SELECT 1 FROM ${TAKEN} t JOIN ${DELETIONS} d ON d.by_case = t.case_id AND d.by_entry = t.by_entry WHERE t.case_id = a.case_id AND t.edition = a.edition AND d.state <> 'destroyed') LIMIT 1`,
  ) !== null ||
  isCopy(kernel, sha256);
"""),
("""/** Those of some files that an edition, or an entry as its copy, deleted and not yet destroyed carried, or that a
 *  removal may still take.""","""/** Those of some files that an edition, a document or an entry's copy, deleted and not yet destroyed, took along, or that
 *  a removal may still take."""),
("""UNION SELECT file FROM ${DELETIONS} WHERE state""","""UNION SELECT t.sha256 FROM ${DELETIONS} d JOIN ${TAKEN} t ON t.case_id = d.by_case AND t.by_entry = d.by_entry WHERE d.state <> 'destroyed' AND t.sha256 IN (SELECT value FROM json_each(${json})) UNION SELECT file FROM ${DELETIONS} WHERE state"""),
("""a.edition = d.edition) ORDER BY d.at""","""a.edition = d.edition) OR EXISTS (SELECT 1 FROM ${TAKEN} t WHERE t.sha256 = ${sha256} AND t.case_id = d.by_case AND t.by_entry = d.by_entry) ORDER BY d.at"""),
])
sub(B+'src/slot.ts',[])
sub(B+'src/reach.ts',[
("""import { ARCHIVES, DELETIONS, EDITIONS, FILES, NAMINGS, SIGNATURES, WORDS } from""","""import { ARCHIVES, DELETIONS, EDITIONS, FILES, NAMINGS, SIGNATURES, TAKEN, WORDS } from"""),
("""  const { at, path } = by;
  let material: Sha256Hex | null = null;
  if (path !== null) {
    const entry = readCaseFilePath(path);
    if (entry === null || !("material" in entry) || !OF_A_DOCUMENT.has(entry.is)) return [];
    const held = kernel.one(
      sql`SELECT 1 AS held FROM ${FILES} WHERE case_id = ${at.case} AND edition = ${at.edition} AND path = ${path}`,
    );
    if (held === null) return [];
    material = entry.material;
  }
  return kernel
    .rows(
      sql`SELECT id, named, case_id, edition FROM ${SIGNATURES} WHERE of_kind = 'material' AND case_id = ${at.case} AND edition = ${at.edition} AND (${material} IS NULL OR named = ${material}) ORDER BY place`,
""","""  const { at, path } = by;
  const entry = readCaseFilePath(path);
  if (entry === null || !("material" in entry) || !OF_A_DOCUMENT.has(entry.is)) return [];
  const held = kernel.one(
    sql`SELECT 1 AS held FROM ${FILES} WHERE case_id = ${at.case} AND edition = ${at.edition} AND path = ${path}`,
  );
  if (held === null) return [];
  return kernel
    .rows(
      sql`SELECT id, named, case_id, edition FROM ${SIGNATURES} WHERE of_kind = 'material' AND case_id = ${at.case} AND edition = ${at.edition} AND named = ${entry.material} ORDER BY place`,
"""),
("""/** Every edition that stands and carries each file: in its case file, as its manifest or as an archive. */""","""/** Every edition that stands and carries each file, and from which it wasn't taken: in its case file, as its manifest or
 *  as an archive. */"""),
("""FROM (SELECT sha256, case_id, edition FROM ${FILES} WHERE sha256 IN (SELECT value FROM json_each(${json})) UNION SELECT manifest, case_id, edition FROM ${EDITIONS} WHERE manifest IN (SELECT value FROM json_each(${json})) UNION SELECT sha256, case_id, edition FROM ${ARCHIVES} WHERE""","""FROM (SELECT f.sha256, f.case_id, f.edition FROM ${FILES} f WHERE f.sha256 IN (SELECT value FROM json_each(${json})) AND (f.held = 'text' OR NOT EXISTS (SELECT 1 FROM ${TAKEN} t WHERE t.case_id = f.case_id AND t.edition = f.edition AND t.sha256 = f.sha256)) UNION SELECT manifest, case_id, edition FROM ${EDITIONS} WHERE manifest IN (SELECT value FROM json_each(${json})) UNION SELECT a.sha256, a.case_id, a.edition FROM ${ARCHIVES} a WHERE NOT EXISTS (SELECT 1 FROM ${TAKEN} t WHERE t.case_id = a.case_id AND t.edition = a.edition AND t.sha256 = a.sha256) AND a."""),
("""/** Every file by which one edition carries a document it states, one deleted since too: the rows of its files stay. */""","""/** Every file by which one edition carries, or carried, a document it states: the rows of its files stay, whatever was
 *  deleted since. */"""),
])
sub(B+'src/where-stands.ts',[
("""import { DELETIONS, FILES, SIGNATURES } from""","""import { DELETIONS, FILES, SIGNATURES, TAKEN } from"""),
("""/** The original an edition carries of a document, or the copy in its place, by the fingerprint it states. */""","""/** The original an edition carries of a document, or the copy in its place, by the fingerprint it states; `null` for one
 *  that was deleted from it too. */"""),
("""sql`SELECT sha256 FROM ${FILES} WHERE case_id = ${of} AND edition = ${edition} AND path IN (${original ?? ""}, ${copy ?? ""}) LIMIT 1`""","""sql`SELECT f.sha256 FROM ${FILES} f WHERE f.case_id = ${of} AND f.edition = ${edition} AND f.path IN (${original ?? ""}, ${copy ?? ""}) AND NOT EXISTS (SELECT 1 FROM ${TAKEN} t WHERE t.case_id = f.case_id AND t.edition = f.edition AND t.sha256 = f.sha256) LIMIT 1`"""),
])
sub(B+'src/reads.ts',[
("""sql`SELECT h.hold, h.at AS removed_at, h.write_order, d.*, e.project""","""sql`SELECT h.hold, h.at AS removed_at, h.write_order, h.from_edition, h.material, d.*, e.project"""),
("""        const what =
          row["edition"] === null
            ? { was: "copy" as const, docket: { case: text(row, "case_id") as Id<"CASE">, entry: whole(row, "entry") } }
            : { was: "edition" as const, edition: editionRef(row) };
""","""        const of = text(row, "case_id") as Id<"CASE">;
        const what =
          row["edition"] !== null
            ? { was: "edition" as const, edition: editionRef(row) }
            : row["entry"] !== null
              ? { was: "copy" as const, docket: { case: of, entry: whole(row, "entry") } }
              : {
                  was: "document" as const,
                  edition: { case: of, edition: whole(row, "from_edition") },
                  material: text(row, "material") as Sha256Hex,
                };
"""),
])
sub(B+'src/files.ts',[
("""import { ARCHIVED, ARCHIVES, EDITIONS, FILES, NAMINGS } from "./tables.ts";
""","""import { ARCHIVED, ARCHIVES, EDITIONS, FILES, NAMINGS } from "./tables.ts";
import { takenBy, takenPaths, timesTaken } from "./taken.ts";
"""),
(""" *  it there; or that it stood in an edition, or as an entry's copy, since deleted. An entry's text is the docket's to
 *  give. */""",""" *  it there; or that it stood in an edition, or as an entry's copy, and was deleted since. An entry's text is the
 *  docket's to give. */"""),
("""  /** A place in an edition as it is now: of one deleted, that it was. */
  const inEdition = (at: EditionRef, placed: () => Placed): Placed => {
    const gone = deletedBy(kernel, at);
""","""  /** A place in an edition as it is now: of one deleted, and of a file or an archive that went with a document, that it
   *  was. */
  const inEdition = (at: EditionRef, held: "text" | "file", placed: () => Placed): Placed => {
    const gone = deletedBy(kernel, at) ?? (held === "file" ? takenBy(kernel, at, digest) : null);
"""),
("""      const path = text(row, "path");
      return inEdition(at, () => ({
        place: { at, path },
        bytes: whole(row, "bytes"),
        held: text(row, "held") as "text" | "file",
""","""      const path = text(row, "path");
      const held = text(row, "held") as "text" | "file";
      return inEdition(at, held, () => ({
        place: { at, path },
        bytes: whole(row, "bytes"),
        held,
"""),
("""      return inEdition(at, () => ({
        place: { at, path: MANIFEST_PATH },""","""      return inEdition(at, "text", () => ({
        place: { at, path: MANIFEST_PATH },"""),
("""      return inEdition(at, () => ({
        place: { at, archive: part },""","""      return inEdition(at, "file", () => ({
        place: { at, archive: part },"""),
("""/** The order that withholds a digest: one that names it, or what it is the bytes of, wherever it is; or, where every
 *  place it still stands in is withheld, the first of those. */
""","""/** The order that withholds a digest: one that names it, or what it is the bytes of, wherever it is; or, where every
 *  place it still stands in is withheld, the first of those. One that stands nowhere any more has nothing to withhold:
 *  that it was published, and which entry deleted it, is said. */
"""),
("""  const named = filesWithheldBy(kernel, [digest]);
  if (named !== null) return named;
  const standing = places.filter(({ place }) => goneFrom(place) === null);
  return standing.every(({ by }) => by !== null) ? (standing[0]?.by ?? null) : null;
""","""  const standing = places.filter(({ place }) => goneFrom(place) === null);
  if (standing.length === 0) return null;
  const named = filesWithheldBy(kernel, [digest]);
  if (named !== null) return named;
  return standing.every(({ by }) => by !== null) ? (standing[0]?.by ?? null) : null;
"""),
("""  const ended = kernel.one(sql`SELECT lost FROM ${ARCHIVED} WHERE case_id = ${ref.case} AND edition = ${ref.edition}`);
""","""  const ended = kernel.one(
    sql`SELECT lost FROM ${ARCHIVED} WHERE case_id = ${ref.case} AND edition = ${ref.edition} AND taken = ${timesTaken(kernel, ref)}`,
  );
"""),
("""    .map((row) => ({ sha256: text(row, "sha256") as Sha256Hex, bytes: whole(row, "bytes") }));
  return { state: "written", parts };""","""    .map((row) => ({ sha256: text(row, "sha256") as Sha256Hex, bytes: whole(row, "bytes") }))
    .filter(({ sha256 }) => takenBy(kernel, ref, sha256) === null);
  return { state: "written", parts };"""),
("""    archives: archivesOf(kernel, ref),
  });""","""    archives: archivesOf(kernel, ref),
    deleted: takenPaths(kernel, ref),
  });"""),
])
sub(B+'src/case-files.ts',[
("""import { ARCHIVED, ARCHIVES, ARCHIVING, DELETIONS, EDITIONS, FILES, SYSTEM } from "./tables.ts";
""","""import { ARCHIVED, ARCHIVES, ARCHIVING, DELETIONS, EDITIONS, FILES, SYSTEM, TAKEN } from "./tables.ts";
import { isBeingTaken, takenBy, takenPaths, timesTaken } from "./taken.ts";
"""),
("""/** The edition a run works on: its case file's files by part, and its manifest's text. */
type Work = {
  readonly ref: EditionRef;
  readonly manifest: Manifest;
""","""/** The edition a run works on: how many entries had each taken a document from it; the files its archives hold, which
 *  are those its manifest lists but for what was taken; how many parts they are in; and the manifest's text. */
type Work = {
  readonly ref: EditionRef;
  readonly taken: number;
  readonly files: readonly ManifestFile[];
  readonly parts: number;
"""),
("""  const manifest = textOf(kernel, text(row, "manifest"));
""","""  const manifest = textOf(kernel, text(row, "manifest"));
  const { files, parts } = JSON.parse(manifest) as Manifest;
  const gone = new Set(takenPaths(kernel, ref).map(({ path }) => path));
"""),
("""  return { ref, manifest: JSON.parse(manifest) as Manifest, text: utf8(manifest), held: new Set(held) };
""","""  return {
    ref,
    taken: timesTaken(kernel, ref),
    files: files.filter(({ path }) => !gone.has(path)),
    parts: parts.length,
    text: utf8(manifest),
    held: new Set(held),
  };
"""),
("""function layoutOf(
  { manifest, text: written }: Work,
  files""","""function layoutOf(
  { text: written }: Work,
  files"""),
("""/** Does one piece of the work and""","""/** Where the next part begins, from one on, that has no archive yet but one taken with a document; `null` where every
 *  part has one. */
function nextPart(kernel: Kernel, { ref, parts }: Work, from: number): Step | null {
  for (let part = from; part <= parts; part++) {
    const made = kernel.rows(
      sql`SELECT sha256 FROM ${ARCHIVES} WHERE case_id = ${ref.case} AND edition = ${ref.edition} AND part = ${part}`,
    );
    if (made.every((row) => takenBy(kernel, ref, text(row, "sha256") as Sha256Hex) !== null)) return partBegun(part);
  }
  return null;
}

/** Does one piece of the work and"""),
("""  const files = work.manifest.files.filter((file) => file.part === part);
""","""  const files = work.files.filter((file) => file.part === part);
"""),
("""      ? written(kernel, work, step.part, step.sha256, layout.bytes)
      : { ...step, upload: begun.value };""","""      ? written(kernel, work, step, layout.bytes)
      : { ...step, upload: begun.value };"""),
("""    : written(kernel, work, step.part, step.sha256, layout.bytes);
}

/** Marks a part's archive written, now that its bytes are held, and goes to the next part. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function written(kernel: Kernel, { ref, manifest }: Work, part: number, digest: Sha256Hex, bytes: number): Step | null {
  must(
    kernel.write(SYSTEM, (tx) => {
      add(tx, ARCHIVES, { case_id: ref.case, edition: ref.edition, part, sha256: digest, bytes });
      return accept(true);
    }),
    "an archive's mark",
  );
  return part < manifest.parts.length ? partBegun(part + 1) : null;
}
""","""    : written(kernel, work, step, layout.bytes);
}

/** Marks a part's archive written, now that its bytes are held, and goes to the next part. Where a document was taken from
 *  the edition meanwhile it marks nothing, and the step stays for the consumer that destroys what was put. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function written(
  kernel: Kernel,
  work: Work,
  step: Extract<Step, { readonly doing: "bytes" }>,
  bytes: number,
): Step | null {
  const { ref } = work;
  if (isBeingTaken(kernel, ref)) return step;
  must(
    kernel.write(SYSTEM, (tx) => {
      add(tx, ARCHIVES, { case_id: ref.case, edition: ref.edition, part: step.part, sha256: step.sha256, bytes });
      return accept(true);
    }),
    "an archive's mark",
  );
  return nextPart(kernel, work, step.part + 1);
}
"""),
("""function end(kernel: Kernel, ref: EditionRef, project: Id<string>, lost: Sha256Hex | null): void {
""","""function end(kernel: Kernel, { ref, taken }: Work, project: Id<string>, lost: Sha256Hex | null): void {
"""),
("""{ case_id: ref.case, edition: ref.edition, lost, at }""","""{ case_id: ref.case, edition: ref.edition, taken, lost, at }"""),
("""/** A step as it was kept, or the beginning where it cannot be taken up again. */
function stepKept(kept: string | null): Step {
  if (kept === null) return partBegun(1);
""","""/** A step as it was kept, or the beginning where it cannot be taken up again; `null` where every part is written. */
function stepKept(kernel: Kernel, work: Work, kept: string | null): Step | null {
  if (kept === null) return nextPart(kernel, work, 1);
"""),
("""/** The edition due by an instant, none deleted, that has waited longest: since it was last worked on, or since it was published. */
""","""/** The edition due by an instant that has waited longest: since it was last worked on, or since it was published. None
 *  is due that was deleted, or that something taken is still to be destroyed of. */
"""),
("""coalesce(a.failures, 0) AS failures, a.step FROM ${EDITIONS} e LEFT JOIN ${ARCHIVING} a ON a.case_id = e.case_id AND a.edition = e.edition WHERE NOT EXISTS (SELECT 1 FROM ${ARCHIVED} d WHERE d.case_id = e.case_id AND d.edition = e.edition) AND NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = e.case_id AND d.edition = e.edition) AND""","""coalesce(a.failures, 0) AS failures, a.step FROM ${EDITIONS} e LEFT JOIN ${ARCHIVING} a ON a.case_id = e.case_id AND a.edition = e.edition WHERE NOT EXISTS (SELECT 1 FROM ${ARCHIVED} d WHERE d.case_id = e.case_id AND d.edition = e.edition AND d.taken = (SELECT count(DISTINCT t.by_entry) FROM ${TAKEN} t WHERE t.case_id = e.case_id AND t.edition = e.edition)) AND NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = e.case_id AND d.edition = e.edition) AND NOT EXISTS (SELECT 1 FROM ${TAKEN} t JOIN ${DELETIONS} d ON d.by_case = t.case_id AND d.by_entry = t.by_entry WHERE t.case_id = e.case_id AND t.edition = e.edition AND d.state <> 'destroyed') AND"""),
("""AS due FROM ${EDITIONS} e LEFT JOIN ${ARCHIVING} a ON a.case_id = e.case_id AND a.edition = e.edition WHERE NOT EXISTS (SELECT 1 FROM ${ARCHIVED} d WHERE d.case_id = e.case_id AND d.edition = e.edition) AND NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = e.case_id AND d.edition = e.edition)`""","""AS due FROM ${EDITIONS} e LEFT JOIN ${ARCHIVING} a ON a.case_id = e.case_id AND a.edition = e.edition WHERE NOT EXISTS (SELECT 1 FROM ${ARCHIVED} d WHERE d.case_id = e.case_id AND d.edition = e.edition AND d.taken = (SELECT count(DISTINCT t.by_entry) FROM ${TAKEN} t WHERE t.case_id = e.case_id AND t.edition = e.edition)) AND NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = e.case_id AND d.edition = e.edition) AND NOT EXISTS (SELECT 1 FROM ${TAKEN} t JOIN ${DELETIONS} d ON d.by_case = t.case_id AND d.by_entry = t.by_entry WHERE t.case_id = e.case_id AND t.edition = e.edition AND d.state <> 'destroyed')`"""),
("""    let step: Step | null = stepKept(owed.step);
    try {
      const work = workOn(kernel, ref);
      // One deleted meanwhile is left where it stands, for the consumer that destroys what was put of it.
      const stands = (): boolean => deletedBy(kernel, ref) === null;
""","""    const work = workOn(kernel, ref);
    // One deleted meanwhile, or that a document was taken from, is left where it stands, for the consumer that destroys
    // what was put of it.
    const stands = (): boolean => deletedBy(kernel, ref) === null && !isBeingTaken(kernel, ref);
    let step = stepKept(kernel, work, owed.step);
    try {
"""),
("""        end(kernel, ref, project, null);
""","""        end(kernel, work, project, null);
"""),
("""        // One deleted meanwhile is left as above.
        if (deletedBy(kernel, ref) !== null) continue;
        end(kernel, ref, project, error.digest);
""","""        // One deleted meanwhile is left as above.
        if (!stands()) continue;
        end(kernel, work, project, error.digest);
"""),
])
