// Reading a stored file whole, piece after piece, to say whether it still is the bytes captured: for whoever was told
// that it is not, and each day for a file held as altered. What a reading finds is kept by `altered.ts`.
import type { FileAbsent } from "@civicsmith/intake-capture";
import {
  type Id,
  type Instant,
  type Outcome,
  parseSha256Snapshot,
  type Sha256Hex,
  startSha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type FilesUnavailable, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { BytesJudged, DocumentUnknown, FileSafety, FileUnknown } from "../contract.ts";
import { foundAltered, foundWhole, markAltered, type Of, readAt, soundAt } from "./altered.ts";
import { alteredSince, askedFile, type FileRow, rowOf } from "./files.ts";
import { changing } from "./judge.ts";
import { lookBegun } from "./notes.ts";
import { accept, must, refuse } from "./outcome.ts";
import { runIn, SafetyState, type Waited } from "./state.ts";
import { READING } from "./tables.ts";
import {
  ANSWER_MS,
  CLAIM_MS,
  DAY,
  msOf,
  numberOrNull,
  PIECE_BYTES,
  READ_MS,
  READ_REST_MS,
  retryAfter,
  textOrNull,
} from "./values.ts";

/** Why a reading came to no end of its own, or `null` where it ended, goes on in the next run, or was given up. */
type Missed = FileAbsent | FilesUnavailable | null;

const readingOf = (state: SafetyState, { document, file }: Of): Row | null =>
  state.row(sql`SELECT * FROM ${READING} WHERE document = ${document} AND file = ${file}`);

const nameOf = (mark: string): string => `bytes ${mark}`;

// ---- one reading ----

/** Takes up the reading a file is owed, or joins the one that goes on here, and waits for it no longer than for any
 *  answer; or `null` where another call has it, or it is not due yet. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
function takeUp(state: SafetyState, ctx: CallContext, file: FileRow, until: number): Promise<Waited<Missed>> | null {
  const owed = readingOf(state, file);
  const due = numberOrNull(owed?.due);
  if (owed === null || due === null) return null;
  const going = textOrNull(owed.claim);
  const isGoing = going !== null && state.isGoing(nameOf(going));
  const isDue = due <= state.now();
  if (!isGoing && !isDue) return null;
  const mark = isGoing ? going : state.drawn("claim");
  if (isDue)
    state.write(null, (tx) =>
      runIn(
        tx,
        sql`UPDATE ${READING} SET due = ${state.now() + CLAIM_MS}, claim = ${mark} WHERE document = ${file.document} AND file = ${file.file}`,
      ),
    );
  return state.within(nameOf(mark), ANSWER_MS, () => readOn(state, ctx, file, mark, until));
}

/** Reads a file on from where its reading stands, keeping after each piece how far it has come, until it ends or the
 *  time given is up. What it finds counts only while the claim it was begun under is its own. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
async function readOn(
  state: SafetyState,
  ctx: CallContext,
  file: FileRow,
  mark: string,
  until: number,
): Promise<Missed> {
  const { raw } = state.given;
  const row = readingOf(state, file);
  if (row === null || row.claim !== mark) return null;
  const isBegun = row.so_far !== null;
  const begun = isBegun ? Number(row.begun) : lookBegun(state, file);
  const hash = startSha256(isBegun ? must(parseSha256Snapshot(row.so_far), "a reading half made") : undefined);
  let from = isBegun ? Number(row.at_byte) : 0;
  const size = await raw.size(file.file);
  if (!size.ok) return missed(state, file, mark, size.code);
  // One of another size, or shorter than it said it is, is of other bytes whatever they are.
  if (size.value !== file.bytes) return end(state, ctx, file, mark, begun, false);
  while (from < file.bytes) {
    const got = await raw.read(file.file, from, Math.min(PIECE_BYTES, file.bytes - from));
    if (!got.ok && got.code !== "range_malformed") return missed(state, file, mark, got.code);
    if (!got.ok || got.value.length === 0) return end(state, ctx, file, mark, begun, false);
    hash.update(got.value);
    from += got.value.length;
    if (from >= file.bytes) break;
    const isOver = state.now() >= until;
    const kept = ifMine(state, file, mark, (tx) =>
      runIn(
        tx,
        isOver
          ? sql`UPDATE ${READING} SET begun = ${begun}, at_byte = ${from}, so_far = ${hash.snapshot()}, tries = 0, claim = NULL, due = ${state.now()} WHERE document = ${file.document} AND file = ${file.file}`
          : sql`UPDATE ${READING} SET begun = ${begun}, at_byte = ${from}, so_far = ${hash.snapshot()}, tries = 0 WHERE document = ${file.document} AND file = ${file.file}`,
      ),
    );
    if (!kept || isOver) return null;
  }
  return end(state, ctx, file, mark, begun, hash.digest() === file.file);
}

/** Does work on a reading in one transaction, where the claim is still its own; or answers that it is not. */
const ifMine = (state: SafetyState, { document, file }: Of, mark: string, work: (tx: Transaction) => void): boolean =>
  state.write(null, (tx) => {
    const [row] = runIn(tx, sql`SELECT claim FROM ${READING} WHERE document = ${document} AND file = ${file}`);
    const isMine = row !== undefined && row.claim === mark;
    if (isMine) work(tx);
    return isMine;
  });

/** Ends a reading: the file is withdrawn or found whole, with all that follows, in the commit that says so. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:tnxf4b — The removal of cited material is never silent
// canon:18rb1g — The marker that says a piece of work is complete is written last
function end(state: SafetyState, ctx: CallContext, row: FileRow, mark: string, begun: number, isWhole: boolean): null {
  const { document, file } = row;
  const now = state.now();
  ifMine(state, row, mark, (tx) => {
    changing(state, tx, ctx, row, () => (isWhole ? foundWhole(state, tx, row, begun) : foundAltered(state, tx, row)));
    if (!isWhole) return readAt(tx, row, now + DAY);
    // What was asked for since this one began is owed one of its own, once the file has rested.
    runIn(
      tx,
      sql`UPDATE ${READING} SET claim = NULL, tries = 0, begun = NULL, at_byte = NULL, so_far = NULL, ended = ${now}, due = iif(wanted IS NULL, NULL, ${now + READ_REST_MS}) WHERE document = ${document} AND file = ${file}`,
    );
  });
  return null;
}

/** Leaves a reading that the storage gave no bytes for: it is tried again where that may pass; and a file that is not
 *  there is looked for the next day where it is held as altered, and by whoever asks again where it is not. */
function missed(state: SafetyState, row: FileRow, mark: string, code: FileAbsent | FilesUnavailable): Missed {
  const { document, file } = row;
  ifMine(state, row, mark, (tx) => {
    if (code === "files_unavailable") {
      const tries = Number(readingOf(state, row)?.tries);
      return runIn(
        tx,
        sql`UPDATE ${READING} SET claim = NULL, due = ${state.now() + retryAfter(tries)}, tries = ${tries + 1} WHERE document = ${document} AND file = ${file}`,
      );
    }
    if (alteredSince(state, document, file) !== null) return readAt(tx, row, state.now() + DAY);
    return runIn(tx, sql`DELETE FROM ${READING} WHERE document = ${document} AND file = ${file}`);
  });
  return code;
}

// ---- the consumer's share ----

/** When a stored file is next to be read whole, or `null`. */
export function readingDue(state: SafetyState): number | null {
  return numberOrNull(state.row(sql`SELECT min(due) AS due FROM ${READING} WHERE due IS NOT NULL`)?.due);
}

/** Reads what is due, what has waited longest first, for its share of a run and no longer: what is left of a large file
 *  goes on with the next. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export async function readDue(state: SafetyState, ctx: CallContext, until: number): Promise<boolean> {
  const share = Math.min(until, state.now() + READ_MS);
  let did = false;
  while (state.now() < share) {
    const row = state.row(
      sql`SELECT * FROM ${READING} WHERE due <= ${state.now()} ORDER BY due, document, file LIMIT 1`,
    );
    if (row === null) break;
    did = true;
    const of = { document: String(row.document) as Id<string>, file: String(row.file) as Sha256Hex };
    const file = rowOf(state, of.document, of.file);
    if (file === null)
      state.write(null, (tx) =>
        runIn(tx, sql`DELETE FROM ${READING} WHERE document = ${of.document} AND file = ${of.file}`),
      );
    else await takeUp(state, ctx, file, share);
  }
  return did;
}

// ---- what other packages ask ----

/** What is known now of a file's bytes for whoever was told at an instant that they are others. */
function known(state: SafetyState, ctx: CallContext, row: FileRow, since: number): BytesJudged {
  if (row.alteredAt !== null) {
    // One that capture has only just given as not sound is withdrawn here, before the next run takes that up.
    markAltered(state, ctx, row);
    return "altered";
  }
  const whole = numberOrNull(readingOf(state, row)?.whole);
  return whole !== null && whole >= since ? "captured" : "under_way";
}

// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export async function judgeBytes(
  safety: FileSafety,
  ctx: CallContext,
  document: Id<string>,
  file: Sha256Hex | null,
  since: Instant,
): Promise<Outcome<BytesJudged, DocumentUnknown | FileUnknown | FileAbsent | FilesUnavailable>> {
  const state = SafetyState.of(safety);
  // No reading is begun at an instant that hasn't come, so a word said to come from one is taken as said now.
  const said = Math.min(msOf(since), state.now());
  const answer = await judge(state, ctx, { document, file }, said);
  await state.arm();
  return answer;
}

async function judge(
  state: SafetyState,
  ctx: CallContext,
  asked: { readonly document: Id<string>; readonly file: Sha256Hex | null },
  said: number,
): Promise<Outcome<BytesJudged, DocumentUnknown | FileUnknown | FileAbsent | FilesUnavailable>> {
  const found = askedFile(state, ctx, asked);
  if (!found.ok) return found;
  const before = known(state, ctx, found.value, said);
  if (before !== "under_way") return accept(before);
  const size = await state.given.raw.size(found.value.file);
  if (!size.ok) return size;
  // It may have been expunged, or taken from the caller's sight, while the storage was asked.
  const still = askedFile(state, ctx, asked);
  if (!still.ok) return still;
  const row = still.value;
  const meanwhile = known(state, ctx, row, said);
  if (meanwhile !== "under_way") return accept(meanwhile);
  if (size.value !== row.bytes) markAltered(state, ctx, row);
  else want(state, row, said);
  if (row.bytes <= PIECE_BYTES) {
    const waited = await takeUp(state, ctx, row, state.now());
    if (waited !== null && !waited.late && waited.value !== null) return refuse(waited.value);
  }
  const after = askedFile(state, ctx, asked);
  return after.ok ? accept(known(state, ctx, after.value, said)) : after;
}

/** Has a file read whole for whoever waits for a reading begun at an instant or later, so that `file-scan` ends it
 *  where no call does. One read a short while ago rests first, whoever asks. */
function want(state: SafetyState, { document, file }: Of, said: number): void {
  const now = state.now();
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${READING} (document, file, wanted, due) VALUES (${document}, ${file}, ${said}, ${now}) ON CONFLICT (document, file) DO UPDATE SET wanted = max(coalesce(wanted, 0), ${said}), due = coalesce(due, max(${now}, coalesce(ended + ${READ_REST_MS}, 0)))`,
    ),
  );
}

export function soundSince(safety: FileSafety, document: Id<string>, file: Sha256Hex | null): Instant | null {
  const state = SafetyState.of(safety);
  const digest = file ?? rowOf(state, document, null)?.file ?? null;
  if (digest === null) return null;
  return soundAt(state, { document, file: digest });
}
