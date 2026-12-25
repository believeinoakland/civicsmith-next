// The consumer `case-files`: writes the archives of each published edition's case file. An archive is held under the
// digest of its bytes, which is known only once they were all read, and its headers state each file's checksum, so each
// part is gone through three times, a piece at a time: the checksums, the digest, the bytes. After each piece the step
// reached is kept, and the next run takes it up from there.
import {
  canonicalJson,
  type Id,
  type Instant,
  type JsonValue,
  type Outcome,
  parseSha256Snapshot,
  type Sha256Hex,
  type Sha256Snapshot,
  startSha256,
} from "@civicsmith/kernel-grammar";
import { arm, type ConsumerRun, type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  acquireClaim,
  beginFile,
  completeFile,
  FILE_PART_MIN,
  type FileUpload,
  hasFile,
  parseFileUpload,
  putFilePart,
  readFile,
  releaseClaim,
  sql,
} from "@civicsmith/kernel-store";
import { MANIFEST_PATH, type Manifest, type ManifestFile } from "@civicsmith/slice-case-judging";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type * as Contract from "../contract.ts";
import { claimOf, dropUpload } from "./deletion.ts";
import { add, change, Kernel, text, textOrNull, whole } from "./kernel.ts";
import { tell } from "./moves.ts";
import { accept, must } from "./outcome.ts";
import { deletedBy } from "./standing.ts";
import { ARCHIVED, ARCHIVES, ARCHIVING, DELETIONS, EDITIONS, FILES, SYSTEM } from "./tables.ts";
import { textOf, textRange } from "./texts.ts";
import { utf8 } from "./utf8.ts";
import { crc32, layOut, type ZipLayout, zipRange } from "./zip.ts";

/** Most bytes read or put at once: the least a part of an upload may be. */
const PIECE = FILE_PART_MIN;
const FILES_A_PIECE = 100;
/** What one run does before it leaves the rest to the next: so many pieces, and no new one after so long. */
const PIECES_A_RUN = 40;
const RUN_MILLISECONDS = 20_000;
/** Longer than a run can take, so a claim ends only with its holder. */
const CLAIM_MILLISECONDS = 15 * 60_000;
const FIRST_RETRY_MILLISECONDS = 15_000;
const LAST_RETRY_MILLISECONDS = 60 * 60_000;
/** After what readers wait for, since a case and its files are read without the archives. */
const PHASE = 70;

/** Where the work on one edition stands: the part it is at, and in it the checksums of the files done, with the file
 *  under way; then how much of the archive its digest is taken over; then the upload. */
type Step = { readonly part: number } & (
  | { readonly doing: "checksums"; readonly done: readonly number[]; readonly offset: number; readonly crc: number }
  | { readonly doing: "digest"; readonly done: readonly number[]; readonly at: number; readonly hash: Sha256Snapshot }
  | {
      readonly doing: "bytes";
      readonly done: readonly number[];
      readonly sha256: Sha256Hex;
      readonly upload: FileUpload | null;
    }
);

const partBegun = (part: number): Step => ({ part, doing: "checksums", done: [], offset: 0, crc: 0 });

/** A file is confirmed gone from the store. */
class Lost extends Error {
  readonly digest: Sha256Hex;
  constructor(digest: Sha256Hex) {
    super("a file of a published case is gone from the store");
    this.digest = digest;
  }
}
/** The store failed or would not take what was put: the work is tried again later, from another step where one is
 *  given. */
class Failed extends Error {
  readonly from: Step | null;
  constructor(message: string, from: Step | null = null) {
    super(message);
    this.from = from;
  }
}

/** The edition a run works on: its case file's files by part, and its manifest's text. */
type Work = {
  readonly ref: EditionRef;
  readonly manifest: Manifest;
  readonly text: Uint8Array;
  readonly held: ReadonlySet<string>;
};

function workOn(kernel: Kernel, ref: EditionRef): Work {
  const row = kernel.one(
    sql`SELECT manifest FROM ${EDITIONS} WHERE case_id = ${ref.case} AND edition = ${ref.edition}`,
  );
  if (row === null) throw new Error("publication: an edition owed its archives is not held");
  const manifest = textOf(kernel, text(row, "manifest"));
  const held = kernel
    .rows(sql`SELECT path FROM ${FILES} WHERE case_id = ${ref.case} AND edition = ${ref.edition} AND held = 'text'`)
    .map((one) => text(one, "path"));
  return { ref, manifest: JSON.parse(manifest) as Manifest, text: utf8(manifest), held: new Set(held) };
}

async function bytesOf(kernel: Kernel, work: Work, file: ManifestFile, offset: number, length: number) {
  if (work.held.has(file.path)) return textRange(kernel, file.sha256, offset, offset + length);
  const read = await readFile(kernel.start.files, file.sha256, { offset, length });
  if (read.ok) return read.value.bytes;
  // One answer that the file is absent is not enough to stop for good.
  if (read.code === "file_absent" && (await hasFile(kernel.start.files, file.sha256)) === false)
    throw new Lost(file.sha256);
  throw new Failed(`a file could not be read (${read.code})`);
}

/** The archive of a part, once the checksum of each of its files is known: the manifest first, then the files. */
function layoutOf(
  { manifest, text: written }: Work,
  files: readonly ManifestFile[],
  crcs: readonly number[],
): ZipLayout {
  return layOut([
    { path: MANIFEST_PATH, bytes: written.length, crc: crc32(0, written) },
    ...files.map(({ path, bytes }, i) => ({ path, bytes, crc: crcs[i] ?? 0 })),
  ]);
}

/** Does one piece of the work and returns the step it then stands at, `null` once every part is written. */
async function advance(kernel: Kernel, work: Work, step: Step): Promise<Step | null> {
  const { part } = step;
  const files = work.manifest.files.filter((file) => file.part === part);
  if (step.doing === "checksums") {
    const done = [...step.done];
    let { offset, crc } = step;
    // Small files are read several at a time, so a case of many takes no more runs than one of as many bytes.
    for (let bytes = 0, read = 0; bytes < PIECE && read < FILES_A_PIECE; read++) {
      const file = files[done.length];
      if (file === undefined) return { part, doing: "digest", done, at: 0, hash: startSha256().snapshot() };
      const length = Math.min(PIECE - bytes, file.bytes - offset);
      if (length > 0) crc = crc32(crc, await bytesOf(kernel, work, file, offset, length));
      bytes += length;
      offset += length;
      if (offset < file.bytes) continue;
      done.push(crc);
      offset = 0;
      crc = 0;
    }
    return { part, doing: "checksums", done, offset, crc };
  }

  const layout = layoutOf(work, files, step.done);
  const pieceFrom = (from: number): Promise<Uint8Array> =>
    zipRange(layout, from, Math.min(from + PIECE, layout.bytes), async (i, offset, length) => {
      const file = files[i - 1];
      return i === 0
        ? work.text.subarray(offset, offset + length)
        : file === undefined
          ? new Uint8Array(0)
          : bytesOf(kernel, work, file, offset, length);
    });
  if (step.doing === "digest") {
    const piece = await pieceFrom(step.at);
    const hash = startSha256(step.hash).update(piece);
    const at = step.at + piece.length;
    return at < layout.bytes
      ? { ...step, at, hash: hash.snapshot() }
      : { part, doing: "bytes", done: step.done, sha256: hash.digest(), upload: null };
  }

  const { files: store } = kernel.start;
  if (step.upload === null) {
    const begun = await beginFile(store, step.sha256);
    if (!begun.ok) throw new Failed(begun.code);
    return begun.value === "held"
      ? written(kernel, work, step.part, step.sha256, layout.bytes)
      : { ...step, upload: begun.value };
  }
  const put =
    step.upload.size < layout.bytes
      ? await putFilePart(store, step.upload, await pieceFrom(step.upload.size))
      : await completeFile(store, step.upload);
  if (!put.ok) {
    // An upload the bucket dropped is begun again; bytes that are no longer the digest's are read again from the start.
    throw new Failed(
      put.code,
      put.code === "upload_lost" ? { ...step, upload: null } : put.code === "digest_mismatch" ? partBegun(part) : null,
    );
  }
  return typeof put.value === "object"
    ? { ...step, upload: put.value }
    : written(kernel, work, step.part, step.sha256, layout.bytes);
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

/** Ends the work on an edition: every archive is written, or one of its files is gone. */
function end(kernel: Kernel, ref: EditionRef, project: Id<string>, lost: Sha256Hex | null): void {
  const at = kernel.now();
  must(
    kernel.write(SYSTEM, (tx) => {
      add(tx, ARCHIVED, { case_id: ref.case, edition: ref.edition, lost, at });
      change(tx, sql`DELETE FROM ${ARCHIVING} WHERE case_id = ${ref.case} AND edition = ${ref.edition}`);
      const archives = lost === null ? "written" : "stopped";
      tell(kernel, tx, { case: ref.case, project, at, happened: "case_file", edition: ref.edition, archives });
      return accept(true);
    }),
    "the end of an edition's archives",
  );
}

/** Keeps where the work on an edition stands, and when it is due again. */
function keep(kernel: Kernel, ref: EditionRef, due: Instant, failures: number, step: Step | null): void {
  const kept = step === null ? null : canonicalJson(step as unknown as JsonValue);
  must(
    kernel.write(SYSTEM, (tx): Outcome<true, never> => {
      change(
        tx,
        sql`INSERT INTO ${ARCHIVING} (case_id, edition, due, worked_at, failures, step) VALUES (${ref.case}, ${ref.edition}, ${due}, ${kernel.now()}, ${failures}, ${kept}) ON CONFLICT (case_id, edition) DO UPDATE SET due = excluded.due, worked_at = excluded.worked_at, failures = excluded.failures, step = excluded.step`,
      );
      return accept(true);
    }),
    "where an edition's archives stand",
  );
}

/** A step as it was kept, or the beginning where it cannot be taken up again. */
function stepKept(kept: string | null): Step {
  if (kept === null) return partBegun(1);
  const step = JSON.parse(kept) as Step;
  if (step.doing === "digest" && !parseSha256Snapshot(step.hash).ok) return partBegun(step.part);
  if (step.doing !== "bytes" || step.upload === null) return step;
  const upload = parseFileUpload(step.upload);
  return { ...step, upload: upload.ok ? upload.value : null };
}

type Owed = {
  readonly ref: EditionRef;
  readonly project: Id<string>;
  readonly failures: number;
  readonly step: string | null;
};

/** The edition due by an instant, none deleted, that has waited longest: since it was last worked on, or since it was published. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function longestWaiting(kernel: Kernel, by: Instant, passed: ReadonlySet<string>): Owed | null {
  const row = kernel
    .rows(
      sql`SELECT e.case_id, e.edition, e.project, coalesce(a.failures, 0) AS failures, a.step FROM ${EDITIONS} e LEFT JOIN ${ARCHIVING} a ON a.case_id = e.case_id AND a.edition = e.edition WHERE NOT EXISTS (SELECT 1 FROM ${ARCHIVED} d WHERE d.case_id = e.case_id AND d.edition = e.edition) AND NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = e.case_id AND d.edition = e.edition) AND coalesce(a.due, e.published_at) <= ${by} ORDER BY coalesce(a.worked_at, e.published_at), e.write_order LIMIT ${passed.size + 1}`,
    )
    .find((one) => !passed.has(`${text(one, "case_id")} ${whole(one, "edition")}`));
  return row === undefined
    ? null
    : {
        ref: { case: text(row, "case_id") as Id<"CASE">, edition: whole(row, "edition") },
        project: text(row, "project") as Id<string>,
        failures: whole(row, "failures"),
        step: textOrNull(row, "step"),
      };
}

/** Works on editions, the longest waiting first, until the run's share is done or none is due. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
async function runOnce(kernel: Kernel): Promise<ConsumerRun> {
  const began = kernel.start.clock.now();
  const spent = (): boolean => kernel.start.clock.now() - began >= RUN_MILLISECONDS;
  const passed = new Set<string>();
  let pieces = 0;
  let endedRows = false;
  while (pieces < PIECES_A_RUN && !spent()) {
    const owed = longestWaiting(kernel, kernel.now(), passed);
    if (owed === null) break;
    const { ref, project, failures } = owed;
    const key = `${ref.case} ${ref.edition}`;
    passed.add(key);
    const claim = acquireClaim(kernel.start.store, claimOf(ref), SYSTEM, CLAIM_MILLISECONDS);
    if (!claim.ok) {
      if (claim.code !== "claim_held" || claim.until === undefined) throw new Error(`publication: ${claim.code}`);
      // Another run has it: this one yields, and looks again once that claim can no longer be live.
      keepDue(kernel, ref, claim.until);
      continue;
    }
    let step: Step | null = stepKept(owed.step);
    try {
      const work = workOn(kernel, ref);
      // One deleted meanwhile is left where it stands, for the consumer that destroys what was put of it.
      const stands = (): boolean => deletedBy(kernel, ref) === null;
      while (step !== null && pieces < PIECES_A_RUN && !spent() && stands()) {
        step = await advance(kernel, work, step);
        pieces++;
        if (step !== null) keep(kernel, ref, kernel.now(), 0, step);
      }
      if (step === null && stands()) {
        end(kernel, ref, project, null);
        endedRows = true;
      }
    } catch (error) {
      const isLost = error instanceof Lost;
      if (isLost && (await dropUpload(kernel, ref))) {
        // One deleted meanwhile is left as above.
        if (deletedBy(kernel, ref) !== null) continue;
        end(kernel, ref, project, error.digest);
        endedRows = true;
        continue;
      }
      const wait = Math.min(FIRST_RETRY_MILLISECONDS * 2 ** failures, LAST_RETRY_MILLISECONDS);
      const failed = isLost
        ? new Failed("an archive under way could not be abandoned")
        : error instanceof Failed
          ? error
          : null;
      keep(kernel, ref, kernel.later(wait), failures + 1, failed?.from ?? step);
      if (failed === null) throw error;
    } finally {
      releaseClaim(kernel.start.store, claim.value);
    }
  }
  return { endedRows };
}

/** Puts off an edition another run is working on, leaving what that run keeps as it is. */
function keepDue(kernel: Kernel, ref: EditionRef, due: Instant): void {
  must(
    kernel.write(SYSTEM, (tx): Outcome<true, never> => {
      change(
        tx,
        sql`INSERT INTO ${ARCHIVING} (case_id, edition, due, worked_at, failures, step) VALUES (${ref.case}, ${ref.edition}, ${due}, ${kernel.now()}, 0, NULL) ON CONFLICT (case_id, edition) DO UPDATE SET due = excluded.due`,
      );
      return accept(true);
    }),
    "an edition's archives put off",
  );
}

/** When the next edition owed its archives is due, or `null` with none owed. */
function nextDue(kernel: Kernel): Instant | null {
  const row = kernel.one(
    sql`SELECT min(coalesce(a.due, e.published_at)) AS due FROM ${EDITIONS} e LEFT JOIN ${ARCHIVING} a ON a.case_id = e.case_id AND a.edition = e.edition WHERE NOT EXISTS (SELECT 1 FROM ${ARCHIVED} d WHERE d.case_id = e.case_id AND d.edition = e.edition) AND NOT EXISTS (SELECT 1 FROM ${DELETIONS} d WHERE d.case_id = e.case_id AND d.edition = e.edition)`,
  );
  return row === null ? null : (textOrNull(row, "due") as Instant | null);
}

export function caseFiles(kernel: Kernel): ConsumerSpec {
  return {
    name: "case-files",
    phase: must(parsePhase(PHASE), "the consumer's phase"),
    wake: () => nextDue(kernel),
    due: () => nextDue(kernel),
    run: () => runOnce(kernel),
    holdsItself: false,
  };
}

// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armCaseFiles: typeof Contract.armCaseFiles = (publication) => arm(Kernel.of(publication).start.scheduler);
