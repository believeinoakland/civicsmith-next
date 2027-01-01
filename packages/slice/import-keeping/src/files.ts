// The one store of imported cases' files: how a file is put as it comes, a part at a time, read back by ranges, and
// removed once nothing names it.
import { type Outcome, type Sha256Hex, startSha256 } from "@civicsmith/kernel-grammar";
import {
  abandonFile,
  beginFile,
  completeFile,
  deleteFile,
  type FileUpload,
  isLocked,
  putFile,
  putFilePart,
  readFile,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { CaseFileGone, FilePut } from "../contract.ts";
import { CLAIM_MS, IMPORT_LIMITS, MINUTE_MS } from "./limits.ts";
import { beginMark, crcSoFar, isStanding, putSoFar, takeUnkept } from "./marks.ts";
import { accept, refuse } from "./outcome.ts";
import { type HeldState, runIn } from "./state.ts";
import { DROP, EDITION, HELD, MARK } from "./tables.ts";
import { crc32, joined, type ReadRange } from "./zip.ts";

const PART = IMPORT_LIMITS.pieceBytes;

/** The bucket failed: nothing is known of any file. It is thrown through readers that answer bytes alone. */
export class FilesDown extends Error {}
/** Whether the bucket failed during a reading that others made, who take a file that can't be read for a damaged one:
 *  what they then answer says nothing of the case. */
export class Trouble {
  isDown = false;
  /** Throws where the bucket failed. */
  check(): void {
    if (this.isDown) throw new FilesDown();
  }
}

// ---- reading ----

/** Reads a stored file by ranges; one gone from the store reads as shorter than it is. */
export const storedFile =
  (state: HeldState, sha: Sha256Hex, trouble: Trouble | null = null): ReadRange =>
  async (offset, length) => {
    const read = await readFile(state.given.files, sha, { offset, length });
    if (read.ok) return read.value.bytes;
    if (read.code !== "files_unavailable") return new Uint8Array(0);
    if (trouble !== null) trouble.isDown = true;
    throw new FilesDown();
  };
/** A file's bytes in order, a part at a time. */
export async function* streamed(read: ReadRange, bytes: number): AsyncGenerator<Uint8Array> {
  for (let at = 0; at < bytes; ) {
    const part = await read(at, Math.min(PART, bytes - at));
    if (part.length === 0) return;
    yield part;
    at += part.length;
  }
}
/** A stored file whole, `null` where it is gone. */
export async function wholeFile(state: HeldState, sha: Sha256Hex, bytes: number): Promise<Uint8Array | null> {
  const read = await storedFile(state, sha)(0, Math.max(1, bytes));
  return read.length === bytes ? read : null;
}

/** Some of a file held, fewer bytes than asked at its end; or that nothing keeps it any more, though its bytes may stand
 *  for a moment yet. */
export async function readHeld(
  state: HeldState,
  sha: Sha256Hex,
  offset: number,
  length: number,
): Promise<Outcome<Uint8Array, CaseFileGone | "files_unavailable">> {
  if (!isNamed(state, sha)) return refuse("case_file_gone");
  const read = await readFile(state.given.files, sha, { offset, length });
  if (read.ok) return accept(read.value.bytes);
  switch (read.code) {
    case "files_unavailable":
      return refuse(read.code);
    case "file_absent":
      return refuse("case_file_gone");
    default:
      return accept(new Uint8Array(0));
  }
}

// ---- putting ----

/** How a file broken off is taken up again: what had been put of it, and where what is put is kept meanwhile. */
type Resuming = { readonly from: FileUpload | null; readonly keep: (upload: FileUpload) => void };
/** One file as it is put, a part at a time, with its size and checksum so far. */
class Putting {
  readonly #state: HeldState;
  readonly #act: string;
  readonly #sha: Sha256Hex;
  readonly #resuming: Resuming | null;
  #upload: FileUpload | null;
  /** Where the store holds the file already, it takes no part, so what comes is judged by a digest of its own. */
  #own: ReturnType<typeof startSha256> | null = null;
  bytes = 0;
  /** `null` where it began before what is known here. */
  crc: number | null = 0;

  constructor(state: HeldState, act: string, sha: Sha256Hex, resuming: Resuming | null) {
    this.#state = state;
    this.#act = act;
    this.#sha = sha;
    this.#resuming = resuming;
    this.#upload = resuming?.from ?? null;
    if (this.#upload === null) return;
    this.bytes = this.#upload.size;
    this.crc = crcSoFar(state, act, sha, this.bytes);
  }

  /** Puts all that comes, answering whether it was the digest's bytes, or that the platform takes none now. */
  // canon:pwc60v — A Worker has a 128 MB memory ceiling
  async all(chunks: AsyncIterable<Uint8Array>): Promise<"held" | "differs" | "files_unavailable"> {
    let waiting: Uint8Array[] = [];
    let length = 0;
    for await (const chunk of chunks) {
      waiting.push(chunk);
      length += chunk.length;
      while (length > PART) {
        const all = joined(...waiting);
        if (!(await this.#part(all.subarray(0, PART)))) return "files_unavailable";
        waiting = [all.slice(PART)];
        length -= PART;
      }
    }
    return this.#last(joined(...waiting));
  }
  /** Drops the parts of a file that will not be taken up again. */
  async abandon(): Promise<void> {
    if (this.#resuming === null && this.#upload !== null) await abandonFile(this.#state.given.files, this.#upload);
  }

  #count(part: Uint8Array): void {
    this.bytes += part.length;
    if (this.crc !== null) this.crc = crc32(this.crc, part);
  }
  async #part(part: Uint8Array): Promise<boolean> {
    const { files } = this.#state.given;
    if (this.#upload === null && this.#own === null) {
      const begun = await beginFile(files, this.#sha);
      if (!begun.ok) return false;
      if (begun.value === "held") this.#own = startSha256();
      else this.#upload = begun.value;
    }
    if (this.#own !== null) this.#own.update(part);
    else if (this.#upload !== null) {
      const put = await putFilePart(files, this.#upload, part);
      if (!put.ok) return false;
      this.#upload = put.value;
    }
    this.#count(part);
    putSoFar(this.#state, this.#act, this.#sha, { bytes: this.bytes, crc: this.crc, isWhole: false });
    if (this.#upload !== null) this.#resuming?.keep(this.#upload);
    return true;
  }
  async #last(rest: Uint8Array): Promise<"held" | "differs" | "files_unavailable"> {
    const { files } = this.#state.given;
    if (this.#upload === null && this.#own === null) {
      this.#count(rest);
      const put = await putFile(files, this.#sha, rest);
      return put.ok ? "held" : put.code === "digest_mismatch" ? "differs" : put.code;
    }
    if (rest.length > 0 && !(await this.#part(rest))) return "files_unavailable";
    if (this.#own !== null) return this.#own.digest() === this.#sha ? "held" : "differs";
    if (this.#upload === null) return "files_unavailable";
    const done = await completeFile(files, this.#upload);
    return done.ok ? "held" : done.code === "digest_mismatch" ? "differs" : "files_unavailable";
  }
}
/** Holds a stream under the digest its bytes are said to have. A stream that throws leaves nothing, but where it can be
 *  taken up again. */
export async function putMarked(
  state: HeldState,
  act: string,
  sha: Sha256Hex,
  chunks: AsyncIterable<Uint8Array>,
  resuming: Resuming | null,
): Promise<Outcome<FilePut, "files_unavailable">> {
  if (isGoing(state, sha)) return refuse("files_unavailable");
  state.write(null, (tx) => {
    runIn(tx, sql`DELETE FROM ${DROP} WHERE sha = ${sha}`);
    beginMark(state, tx, act, sha, resuming?.from != null);
  });
  const putting = new Putting(state, act, sha, resuming);
  let came: Awaited<ReturnType<Putting["all"]>>;
  try {
    came = await putting.all(chunks);
  } catch (error) {
    await putting.abandon();
    throw error;
  }
  if (came === "files_unavailable") {
    await putting.abandon();
    return refuse(came);
  }
  if (came === "differs") return accept({ put: "differs" });
  const { bytes } = putting;
  let { crc } = putting;
  if (crc === null) {
    // Its first parts were put when nothing kept count of them.
    crc = 0;
    try {
      for await (const part of streamed(storedFile(state, sha), bytes)) crc = crc32(crc, part);
    } catch (error) {
      if (error instanceof FilesDown) return refuse("files_unavailable");
      throw error;
    }
  }
  putSoFar(state, act, sha, { bytes, crc, isWhole: true });
  return accept({ put: "held", bytes });
}

// ---- removing ----

/** Asks for files to be removed if nothing names them, nor a locked copy of what was removed under a litigation hold. */
export function mayDrop(state: HeldState, tx: Transaction, digests: Iterable<string>): void {
  for (const sha of new Set(digests))
    runIn(tx, sql`INSERT OR IGNORE INTO ${DROP} (sha, going, due) VALUES (${sha}, NULL, ${state.now()})`);
}
/** Whether a file is being removed now, when putting it would be undone. */
function isGoing(state: HeldState, sha: string): boolean {
  const going = state.row(sql`SELECT going FROM ${DROP} WHERE sha = ${sha} AND going IS NOT NULL`)?.going;
  return going != null && Number(going) > state.now() - CLAIM_MS;
}
/** Whether an edition names a file, or a mark on it stands. */
export const isNamed = (state: HeldState, sha: string): boolean =>
  isStanding(state, sha) ||
  state.has(
    sql`SELECT 1 AS named FROM ${HELD} WHERE sha = ${sha} UNION ALL SELECT 1 FROM ${EDITION} WHERE manifest = ${sha} LIMIT 1`,
  );

/** Files that were put and never kept, as where a run was stopped in between, are looked at once their mark is over. */
function dropUnkept(state: HeldState): boolean {
  return state.write(null, (tx) => {
    const digests = takeUnkept(state, tx);
    mayDrop(state, tx, digests);
    return digests.length > 0;
  });
}
/** The file to be looked at next, up to a time, `null` for none. One that a locked copy names is passed over, and looked
 *  at again at every run; no run is set for it. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function nextToDrop(state: HeldState, until: number): { readonly sha: Sha256Hex; readonly due: number } | null {
  const waiting = (limit: number) =>
    state
      .rows(sql`SELECT sha, due FROM ${DROP} WHERE due <= ${until} ORDER BY due LIMIT ${limit}`)
      .map((row) => ({ sha: String(row.sha) as Sha256Hex, due: Number(row.due) }));
  const { store } = state.given;
  const [first] = waiting(1);
  if (first === undefined || !isLocked(store, null)) return first ?? null;
  return waiting(-1).find(({ sha }) => !isLocked(store, sha)) ?? null;
}
/** Removes one file that nothing names, answering whether there was one to look at. One the store can't remove now is
 *  tried again later. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export async function dropOne(state: HeldState): Promise<boolean> {
  if (dropUnkept(state)) return true;
  const next = nextToDrop(state, state.now());
  if (next === null) return false;
  const { sha } = next;
  const forget = () => state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${DROP} WHERE sha = ${sha}`));
  if (isNamed(state, sha)) {
    // Whoever lets go of it asks for this again.
    forget();
    return true;
  }
  state.write(null, (tx) => runIn(tx, sql`UPDATE ${DROP} SET going = ${state.now()} WHERE sha = ${sha}`));
  const gone = await deleteFile(state.given.files, sha);
  if (gone.ok) forget();
  else
    state.write(null, (tx) =>
      runIn(tx, sql`UPDATE ${DROP} SET going = NULL, due = ${state.now() + 5 * MINUTE_MS} WHERE sha = ${sha}`),
    );
  return true;
}
/** When the next file is looked at, in milliseconds since the epoch. */
export function dropDue(state: HeldState): number | null {
  const dues = [
    nextToDrop(state, Number.MAX_SAFE_INTEGER)?.due,
    state.row(sql`SELECT min(until) AS due FROM ${MARK}`)?.due,
  ].flatMap((due) => (due == null ? [] : [Number(due)]));
  return dues.length === 0 ? null : Math.min(...dues);
}
