// The file a placing carries: put among the published files in parts, and given up once its placing was refused or
// stopped (rule: the file a placing carried). `FILE_MOVES` has how it stands, `carried` where it is.
import { readForUse } from "@civicsmith/intake-file-safety";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { FILE_PART_MIN, type FileUpload, parseFileUpload, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ClearedEntry } from "@civicsmith/slice-public-docket";
import {
  abandonCarrying,
  beginCarrying,
  carryFile,
  carryPart,
  dropCarried,
  finishCarrying,
} from "@civicsmith/slice-publication";
import { readCopy } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import type { Composed } from "./prepare.ts";
import { FILE_MOVES, type FileAt, type FileEvent, moved, runIn, type State } from "./state.ts";
import { CARRIED } from "./tables.ts";
import { accept, must } from "./values.ts";

/** How many bytes are read and put at a time: every part of a file but its last is of this size. */
const PART: number = FILE_PART_MIN;
/** How many parts may still be put in one run: a call puts this many before it leaves the rest to `docket-placing`, and
 *  so does each firing of that. */
export type Budget = { parts: number };
export const PARTS_A_RUN = 2;

/** Keeps that a placing carries a file, before any of it is put. */
export function willCarry(tx: Transaction, placing: C.PlacingId, file: NonNullable<Composed["carries"]>): void {
  const state = moved<FileAt, FileEvent>(FILE_MOVES, "none", "kept");
  runIn(
    tx,
    sql`INSERT INTO ${CARRIED} (placing, sha256, bytes, state) VALUES (${placing}, ${file.sha256}, ${file.bytes}, ${state})`,
  );
}
/** Keeps that a placing's file, where it carries one, is public with its entry, or is to be given up from now on. */
export function carryingEnds(tx: Transaction, placing: C.PlacingId, by: "placed" | "ended", now: string): void {
  const [row] = runIn(tx, sql`SELECT state FROM ${CARRIED} WHERE placing = ${placing}`);
  if (row === undefined) return;
  const to = moved(FILE_MOVES, row.state as FileAt, by);
  if (to === "none") runIn(tx, sql`DELETE FROM ${CARRIED} WHERE placing = ${placing}`);
  else runIn(tx, sql`UPDATE ${CARRIED} SET state = ${to}, try_at = ${now} WHERE placing = ${placing}`);
}

const uploadOf = (state: State, placing: C.PlacingId): FileUpload | null => {
  const [row] = state.rows(sql`SELECT upload FROM ${CARRIED} WHERE placing = ${placing}`);
  return row?.upload == null ? null : must(parseFileUpload(JSON.parse(String(row.upload))), "an upload kept");
};
/** Keeps an upload as it stands, whether its placing goes on or was stopped meanwhile, so that it is always known. */
const keepUpload = (state: State, placing: C.PlacingId, upload: FileUpload | null): void =>
  void state.transact(null, (tx) => {
    const held = upload === null ? null : JSON.stringify(upload);
    runIn(tx, sql`UPDATE ${CARRIED} SET upload = ${held} WHERE placing = ${placing}`);
    return accept(true);
  });

/** What an entry composed carries: the document, the copy of it that goes, and that copy's digest and size. */
type Carries = {
  readonly document: Id<string>;
  readonly isCopy: boolean;
  readonly file: Sha256Hex;
  readonly bytes: number;
};
function carriesOf({ brings, carries, entry: { body } }: Composed): Carries {
  if (brings === null || carries === null || !("captured" in body) || body.captured === null)
    throw new TypeError("docket-signing: an entry owes a file that it doesn't carry");
  const { copy } = body.captured;
  const isCopy = copy !== null && !(copy.as === "cleaned_copy" && copy.nothingToClean);
  return { document: brings, isCopy, file: carries.sha256, bytes: carries.bytes };
}
/** Reads a stretch of the file that goes: of the document's own through file safety, which asks each time whether it is
 *  in use, or of the copy made of it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
async function readPart(state: State, ctx: CallContext, of: Carries, offset: number) {
  const { safety, renditions } = state.given;
  if (of.bytes === 0) return accept(new Uint8Array(0));
  const range = { offset, length: Math.min(PART, of.bytes - offset) };
  const read = of.isCopy
    ? await readCopy(renditions, ctx, of.document, of.file, range)
    : await readForUse(safety, ctx, of.document, null, range);
  return read.ok ? accept(read.value.bytes) : read;
}

/** How far a run came with a file: the store holds it; this run may put no more; the published files or the captured ones
 *  didn't answer; or it couldn't be read or put as it stands, so that the entry is judged again. */
export type CarriedTo = "held" | "more" | "unavailable" | "unread";

/** Puts what is still to be put of a placing's file, as far as this run may, going on from the upload kept. `mayStill`
 *  asks before each part whether the entry may be placed at that instant, and answers it cleared again, or `null`. */
// canon:yz1ber — There are no confidential docket entries
export async function carryOn(
  state: State,
  ctx: CallContext,
  placing: C.PlacingId,
  composed: Composed,
  budget: Budget,
  mayStill: () => ClearedEntry | null,
): Promise<CarriedTo> {
  const { publication } = state.given;
  const of = carriesOf(composed);
  /** The next part's bytes, once the entry was judged after they were read. */
  const next = async (offset: number) => {
    const read = await readPart(state, ctx, of, offset);
    if (!read.ok) return read.code === "files_unavailable" ? "unavailable" : "unread";
    const cleared = mayStill();
    if (cleared === null) return "unread";
    budget.parts -= 1;
    return { bytes: read.value, cleared };
  };
  if (of.bytes <= PART) {
    if (budget.parts <= 0) return "more";
    const part = await next(0);
    if (typeof part === "string") return part;
    const put = await carryFile(publication, part.cleared, of.file, part.bytes);
    if (put.ok) return "held";
    return put.code === "files_unavailable" ? "unavailable" : "unread";
  }
  let upload = uploadOf(state, placing);
  if (upload === null) {
    const cleared = mayStill();
    if (cleared === null) return "unread";
    const begun = await beginCarrying(publication, cleared, of.file);
    if (!begun.ok) return begun.code === "files_unavailable" ? "unavailable" : "unread";
    if (begun.value === null) return "held";
    upload = begun.value;
    keepUpload(state, placing, upload);
  }
  while (upload.size < of.bytes) {
    if (budget.parts <= 0) return "more";
    const part = await next(upload.size);
    if (typeof part === "string") return part;
    const put = await carryPart(publication, upload, part.bytes);
    if (!put.ok) {
      if (put.code === "files_unavailable") return "unavailable";
      if (put.code === "part_malformed")
        throw new TypeError("docket-signing: a part of a file doesn't follow those put");
      keepUpload(state, placing, null);
      return "unread";
    }
    upload = put.value;
    keepUpload(state, placing, upload);
  }
  const cleared = mayStill();
  if (cleared === null) return "unread";
  const whole = await finishCarrying(publication, cleared, upload);
  if (!whole.ok && whole.code === "files_unavailable") return "unavailable";
  // Nothing of the upload is left, whether it is whole now, was lost, or wasn't the file's own bytes.
  keepUpload(state, placing, null);
  return whole.ok ? "held" : "unread";
}

/** Gives up the file of a placing that was refused or stopped: its upload first, then the file itself, unless another
 *  placing here still carries it, with whose end it goes. Answers whether that is done; where the store didn't answer it
 *  is still to do. What something published carries stays, which the store says. */
export async function giveUpFile(state: State, placing: C.PlacingId): Promise<boolean> {
  const [row] = state.rows(sql`SELECT sha256 FROM ${CARRIED} WHERE placing = ${placing} AND state = 'to_drop'`);
  if (row === undefined) return true;
  const { publication } = state.given;
  const file = String(row.sha256) as Sha256Hex;
  const ends = (by: FileEvent): boolean => {
    const isDone = moved(FILE_MOVES, "to_drop", by) === "none";
    if (isDone)
      state.transact(null, (tx) => accept(void runIn(tx, sql`DELETE FROM ${CARRIED} WHERE placing = ${placing}`)));
    return isDone;
  };
  const upload = uploadOf(state, placing);
  if (upload !== null) {
    if (!(await abandonCarrying(publication, upload)).ok) return ends("no_answer");
    keepUpload(state, placing, null);
  }
  const [other] = state.rows(
    sql`SELECT placing FROM ${CARRIED} WHERE sha256 = ${file} AND state = 'carrying' AND placing <> ${placing} LIMIT 1`,
  );
  if (other !== undefined) return ends("carried_by_another");
  return ends((await dropCarried(publication, file)).ok ? "given_up" : "no_answer");
}
