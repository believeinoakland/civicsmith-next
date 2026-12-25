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
import { foundAltered, foundWhole, type Of, readAt, soundAt } from "./altered.ts";
import { markAltered, takeArrived } from "./arrivals.ts";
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

/** Whether a file is read whole within the call that asks. */
const isSmall = ({ bytes }: FileRow): boolean => bytes <= PIECE_BYTES;

/** How long after a reading the next one of the same file waits, whoever asks: a small one is read by its asker. */
const restOf = (row: FileRow): number => (isSmall(row) ? 0 : READ_REST_MS);

const nameOf = (mark: string): string => `bytes ${mark}`;

// ---- one reading ----

/** Takes up the reading a file is owed, or joins the one that goes on here, and waits for it no longer than for any
 *  answer; or `null` where another call has it, or it is not due yet. For whoever reads it within their own call,
 *  `isAsked`, it is due whenever no call has it. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
function takeUp(
  state: SafetyState,
  ctx: CallContext,
  file: FileRow,
  until: number,
  isAsked = false,
): Promise<Waited<Missed>> | null {
  const owed = readingOf(state, file);
  const due = numberOrNull(owed?.due);
  if (owed === null || due === null) return null;
  const going = textOrNull(owed.claim);
  const isGoing = going !== null && state.isGoing(nameOf(going));
  const isDue = due <= state.now();
  if (!isGoing && !isDue && !(isAsked && going === null)) return null;
  const mark = isGoing ? going : state.drawn("claim");
  // One of which a piece is read goes on as it was begun; any other is begun now.
  const begun = isGoing || owed.so_far !== null ? numberOrNull(owed.begun) : lookBegun(state, file);
  if (isDue || !isGoing)
    state.write(null, (tx) =>
      runIn(
        tx,
        sql`UPDATE ${READING} SET due = ${state.now() + CLAIM_MS}, claim = ${mark}, begun = ${begun} WHERE document = ${file.document} AND file = ${file.file}`,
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
  const begun = Number(row.begun);
  const hash = startSha256(
    row.so_far === null ? undefined : must(parseSha256Snapshot(row.so_far), "a reading half made"),
  );
  let from = Number(row.at_byte ?? 0);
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
          ? sql`UPDATE ${READING} SET at_byte = ${from}, so_far = ${hash.snapshot()}, tries = 0, claim = NULL, due = ${state.now()} WHERE document = ${file.document} AND file = ${file.file}`
          : sql`UPDATE ${READING} SET at_byte = ${from}, so_far = ${hash.snapshot()}, tries = 0 WHERE document = ${file.document} AND file = ${file.file}`,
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
    changing(state, tx, ctx, row, () =>
      isWhole ? foundWhole(state, tx, row, begun) : foundAltered(state, tx, row, begun),
    );
    if (isWhole)
      // What was asked for since this one began is owed one of its own (`foundWhole`), once a large file has rested.
      runIn(
        tx,
        sql`UPDATE ${READING} SET ended = ${now}, due = iif(due IS NULL, NULL, max(due, ${now + restOf(row)})) WHERE document = ${document} AND file = ${file}`,
      );
    else if (alteredSince(state, document, file) !== null) readAt(tx, row, now + DAY);
  });
  return null;
}

/** Leaves a reading that the storage gave no bytes for, saying why where it still was its own to end: it is tried again
 *  where that may pass; and a file that is not there is looked for the next day where it is held as altered, and by
 *  whoever asks again where it is not. */
function missed(state: SafetyState, row: FileRow, mark: string, code: FileAbsent | FilesUnavailable): Missed {
  const { document, file } = row;
  const isMine = ifMine(state, row, mark, (tx) => {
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
  return isMine ? code : null;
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
    // One that capture has only just given as not sound is taken up here, and withdrawn, before the next run is.
    if (alteredSince(state, row.document, row.file) === null) takeArrived(state, ctx);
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
  const answer = await judge(state, ctx, { document, file }, msOf(since));
  await state.arm();
  return answer;
}

async function judge(
  state: SafetyState,
  ctx: CallContext,
  asked: { readonly document: Id<string>; readonly file: Sha256Hex | null },
  since: number,
): Promise<Outcome<BytesJudged, DocumentUnknown | FileUnknown | FileAbsent | FilesUnavailable>> {
  // Asked after every wait, before what the wait brought is told: the file may have been expunged, taken from the
  // caller's sight, or judged meanwhile.
  const ask = () => {
    const found = askedFile(state, ctx, asked);
    return found.ok ? accept({ row: found.value, is: known(state, ctx, found.value, since) }) : found;
  };
  const first = ask();
  if (!first.ok) return first;
  if (first.value.is !== "under_way") return accept(first.value.is);
  const { row } = first.value;
  // What follows a reading follows only for a file taken up.
  if (row.no === null) takeArrived(state, ctx);
  const begun = lookBegun(state, row);
  const size = await state.given.raw.size(row.file);
  const second = ask();
  if (!second.ok) return second;
  if (second.value.is !== "under_way") return accept(second.value.is);
  if (!size.ok) return size;
  if (size.value !== row.bytes) markAltered(state, ctx, row, begun);
  else want(state, row, since);
  let ended: Missed | "late" = null;
  // One that was joined may have been begun before the instant asked with; the one after it was not.
  for (let read = 0; ; read += 1) {
    const now = ask();
    if (!now.ok) return now;
    const { is } = now.value;
    if (is !== "under_way" || ended === "late" || !isSmall(row) || since > state.now() || read === 2) return accept(is);
    if (ended !== null) return refuse(ended);
    const waited = await takeUp(state, ctx, row, state.now(), true);
    if (waited === null) return accept(is);
    ended = waited.late ? "late" : waited.value;
  }
}

/** Has a file read whole for whoever waits for a reading begun at an instant or later, once that instant has come, so
 *  that `file-scan` ends it where no call does. A large one read a short while ago rests first, whoever asks. */
function want(state: SafetyState, row: FileRow, since: number): void {
  const { document, file } = row;
  const soonest = Math.max(state.now(), since);
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${READING} (document, file, wanted, due) VALUES (${document}, ${file}, ${since}, ${soonest}) ON CONFLICT (document, file) DO UPDATE SET wanted = max(coalesce(wanted, 0), ${since}), due = iif(due IS NOT NULL AND (claim IS NOT NULL OR tries > 0), due, min(coalesce(due, ${Number.MAX_SAFE_INTEGER}), max(${soonest}, coalesce(ended, 0) + ${restOf(row)})))`,
    ),
  );
}

export function soundSince(safety: FileSafety, document: Id<string>, file: Sha256Hex | null): Instant | null {
  const state = SafetyState.of(safety);
  const digest = file ?? rowOf(state, document, null)?.file ?? null;
  if (digest === null) return null;
  return soundAt(state, { document, file: digest });
}
