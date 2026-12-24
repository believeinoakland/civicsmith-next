// The opening of archives, by the alarm: each is listed once, and its files are then cut and filed one at a time, each
// in a transaction of its own. Between any two of them the archive may be opened, limited, handed on or expunged, and
// the run may end, so everything is read anew in the transaction that writes.
import {
  cutPacked,
  decodeText,
  listArchive,
  listPacked,
  type PackedCut,
  type PackedMember,
  type PackedRow,
  type RangeSource,
  streamMember,
  type ArchiveRow as ZipRow,
} from "@civicsmith/found-formats-container";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { archiveRow, archivesDue, countIn, entriesToCut, entryName, type NoFile, type NotFiled } from "./archives.ts";
import { type Filing, file } from "./filing.ts";
import { giveUp, type Kept, keepStream, kindOf, RUN_CLAIM, sourceOf } from "./keep.ts";
import { CAPTURE_LIMITS, LARGEST_FILE, limitFor, overLimit } from "./kinds.ts";
import { cutLarge, listLarge } from "./large.ts";
import { insert, remove, rowOf, update } from "./rows.ts";
import { arrivalRows, seenDoc } from "./sight.ts";
import type { State } from "./state.ts";
import { ARCHIVE, ARRIVAL, type ArchiveRow, DOCUMENT, type DocRow, ENTRY, type EntryRow, OPENING } from "./tables.ts";
import { accept, digestOf, must, refuse } from "./values.ts";

const MiB = 1_048_576;
const MINUTE = 60_000;
const DAY = 86_400_000;
/** The most files cut in one run, whatever the clock says. */
const MOST_FILES = 40;
/** The most files the archive worker is asked for at once, and how long they are taken from the first on: each time it
 *  is asked it unpacks the archive from its beginning, which may take minutes. */
const MOST_BY_WORKER = 1000;
const BY_WORKER_MS = 2 * MINUTE;
/** After so many runs that settled nothing, an archive is tried once a day: what stops it is likely to last. */
const IDLE_RUNS = 3;

/** An archive a run is at, by the mark it wrote on its row. */
type Taken = { readonly document: C.InformationId; readonly mark: string };
type Turn = { readonly state: State; readonly ctx: CallContext; readonly taken: Taken };
/** What a run may still do. */
type Left = { files: number; readonly until: number };
/** How a turn at an archive, or one file of it, ended. `gone`: the archive is held no more, another run has it, or it
 *  was refused. `away`: the store or the archive worker couldn't be reached, or broke off. `busy`: that worker reads
 *  another archive. `soon`: only the instant stood in the way. `stuck`: nothing more can be cut from it, unless it comes
 *  again. */
type End = "settled" | "away" | "busy" | "soon" | "stuck" | "gone";

/** Lists archives and cuts their files, the longest waiting first, each for a bounded turn, after which it goes behind
 *  the others. One that fails keeps no other waiting: what it threw is thrown at the end. A run asks the archive worker
 *  once at most, and ends with that: together, a list and a cut could outlast what an alarm may run. */
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
// canon:xqn32w — An uploaded archive is opened as a fetched one is, and its files take the upload's received grade
export async function workArchives(state: State, ctx: CallContext, until: number): Promise<boolean> {
  const left: Left = { files: MOST_FILES, until };
  const had = new Set<string>();
  const failed: unknown[] = [];
  let moved = false;
  while (left.files > 0 && state.now() < until) {
    const row = take(state, had);
    if (row === null) break;
    had.add(row.document);
    const turn: Turn = { state, ctx, taken: { document: row.document, mark: row.claim_mark ?? "" } };
    let end: End = "away";
    const its: Left = row.by_worker ? { files: MOST_BY_WORKER, until } : left;
    const before = its.files;
    try {
      end = isToBeListed(state, row) ? await listed(turn, its) : await cut(turn, its);
    } catch (error) {
      failed.push(error);
    }
    const settled = its.files < before;
    moved ||= settled;
    leave(turn, end, settled);
    if (row.by_worker) break;
  }
  if (failed.length > 0) throw failed.length === 1 ? failed[0] : new AggregateError(failed, "capture: archives failed");
  return moved;
}

/** Takes the archive that has waited longest and that this run has not had, marking its row. The run is counted before
 *  its work, so that an archive that ends each run that is at it is not tried without end. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
function take(state: State, had: ReadonlySet<string>): ArchiveRow | null {
  const row = archivesDue(state, state.instant(), had.size + 1).find((one) => !had.has(one.document));
  if (row === undefined) return null;
  const idle_runs = row.idle_runs + 1;
  const next_at = state.later(idle_runs >= IDLE_RUNS ? DAY : RUN_CLAIM);
  const marked = { claim_mark: state.word(), next_at, idle_runs };
  state.transact(null, (tx) => accept(update(tx, ARCHIVE, { document: row.document }, marked)));
  return { ...row, ...marked };
}
/** The archive as it is now, for a transaction that is about to write of it: `null` where it is held no more, or the
 *  claim on it ran out and another run took it. */
function standing({ state, ctx, taken }: Turn): { readonly archive: ArchiveRow; readonly own: DocRow } | null {
  const archive = archiveRow(state, taken.document);
  const own = seenDoc(state, ctx, taken.document);
  return archive !== null && archive.claim_mark === taken.mark && own !== null ? { archive, own } : null;
}
const isToBeListed = (state: State, { document, state: is, by_worker }: ArchiveRow): boolean =>
  is === "not_opened" ||
  entriesToCut(state, document, -1, by_worker ? MOST_BY_WORKER : MOST_FILES).some((entry) => entry.row_json === null);
/** Lets go of an archive, and says when it wants to go on. */
function leave(turn: Turn, end: End, settled: boolean): void {
  const { state, taken } = turn;
  state.transact(null, (tx) => {
    const archive = standing(turn)?.archive;
    if (archive === undefined) return accept(undefined);
    const { document } = taken;
    // A worker that is busy is there, so its answer isn't counted against the archive.
    const idle_runs = settled ? 0 : archive.idle_runs - (end === "busy" ? 1 : 0);
    const goesOn =
      end !== "stuck" &&
      (archive.state === "not_opened" ||
        (archive.state === "listed" && entriesToCut(state, document, -1, 1).length > 0));
    const wait = end === "soon" ? 1 : end !== "away" && end !== "busy" ? 0 : idle_runs >= IDLE_RUNS ? DAY : MINUTE;
    const next_at = goesOn ? state.later(wait) : null;
    return accept(update(tx, ARCHIVE, { document }, { claim_mark: null, next_at, idle_runs }));
  });
}

/** The archive's bytes, read ahead: its structures and small files lie one behind another. */
function bytesOf(state: State, { capture }: DocRow): RangeSource | null {
  const source = capture === null ? null : sourceOf(state, capture);
  if (source === null) return null;
  const { size } = source;
  let held = { from: 0, bytes: new Uint8Array() };
  return {
    size,
    async read(offset, length) {
      let { from, bytes } = held;
      if (offset < from || offset + length > from + bytes.length) {
        from = offset;
        bytes = (await source.read(offset, Math.min(Math.max(length, MiB), size - offset))) as typeof bytes;
        held = { from, bytes };
      }
      return bytes.subarray(offset - from, offset - from + length);
    },
  };
}

// ---- listing ----

/** An entry as it is to be written. */
type Stated = Pick<EntryRow, "idx" | "name" | "bytes" | "state" | "why" | "limit_n" | "again" | "row_json">;

/** Reads what an archive holds and writes an entry for each, or why it was refused whole, or that it waits. One listed
 *  before is read again for what its reader stated of the entries that are to be cut again. */
async function listed(turn: Turn, left: Left): Promise<End> {
  const { state } = turn;
  const now = standing(turn);
  if (now === null) return "gone";
  const list = await listingOf(state, now);
  if (typeof list === "string") return list;
  if (!list.ok) {
    if (list.code === "source-unreadable") return "away";
    // Files of it may be held: a worker of another build, that now refuses it, takes none of them back.
    if (now.archive.by_worker && now.archive.state === "listed") return "away";
    left.files -= 1;
    if (list.code === "over-inline-bound") return change(turn, { by_worker: true });
    if (list.code === "not-the-format") return isNone(turn);
    return refused(turn, list.code, "limit" in list ? list.limit : null);
  }
  left.files -= 1;
  if ("verdict" in list && list.verdict !== "ok") return refused(turn, list.verdict, list.limit ?? null);

  // What the archives inside one come to counts with it: else a small file could unpack to any size.
  const isNew = now.archive.state === "not_opened";
  const { files = 0, unpacked = 0 } = isNew ? openingOf(state, now.archive.opening) : {};
  if (files + list.count > CAPTURE_LIMITS.archiveFiles) return refused(turn, "over-limit", CAPTURE_LIMITS.archiveFiles);
  if (unpacked + list.declaredTotal > CAPTURE_LIMITS.archiveUnpacked)
    return refused(turn, "over-limit", CAPTURE_LIMITS.archiveUnpacked);
  // An earlier run may have been cut off among them; the listing is the same each time.
  const [last] = state.rows(sql`SELECT MAX(idx) AS idx FROM ${ENTRY} WHERE document = ${turn.taken.document}`);
  const after = last?.idx == null ? -1 : Number(last.idx);
  const rows: readonly (ZipRow | PackedRow)[] = list.entries;
  const entries = rows.filter((row) => row.index > after).map(statedOf);
  for (const batch of batches(entries)) if (!written(turn, batch)) return "gone";
  // Those to be cut again were settled, when what the reader stated of them went.
  const bare = entriesToCut(state, turn.taken.document, -1, list.count).filter((entry) => entry.row_json === null);
  const again = new Set(bare.map((entry) => entry.idx));
  const stated = rows.filter((row) => row.index <= after && again.has(row.index));
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  return state.transact(null, (tx) => {
    const archive = standing(turn)?.archive;
    if (archive === undefined) return accept("gone" as const);
    const { document } = archive;
    for (const row of stated) update(tx, ENTRY, { document, idx: row.index }, { row_json: row });
    if (archive.state === "listed") return accept("settled" as const);
    countIn(tx, archive.opening, list.count, list.declaredTotal);
    const to = { state: "listed", tar: "tar" in list && list.tar, count_n: list.count } as const;
    update(tx, ARCHIVE, { document }, to);
    return accept("settled" as const);
  }).value;
}
/** An archive's list as it is read here, or by the archive worker once it was found to need more memory than there is. */
async function listingOf(state: State, { archive, own }: NonNullable<ReturnType<typeof standing>>) {
  const { format, by_worker } = archive;
  if (by_worker && format !== "zip") return listLarge(state, own, format);
  const source = bytesOf(state, own);
  if (source === null) return "away" as const;
  return format === "zip" ? listArchive(source) : listPacked(source, format);
}
const openingOf = (state: State, opening: string): { readonly files?: number; readonly unpacked?: number } => {
  const [row] = state.rows(sql`SELECT * FROM ${OPENING} WHERE opening = ${opening}`);
  return row === undefined ? {} : rowOf(OPENING, row);
};
const change = (turn: Turn, to: Partial<ArchiveRow>): End =>
  turn.state.transact(null, (tx) => {
    if (standing(turn) === null) return accept("gone" as const);
    update(tx, ARCHIVE, { document: turn.taken.document }, to);
    return accept("settled" as const);
  }).value;
/** Refuses an archive whole: no file of it is shown. */
// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
const refused = (turn: Turn, why: C.ArchiveRefused, limit: number | null): End =>
  turn.state.transact(null, (tx) => {
    if (standing(turn) === null) return accept("gone" as const);
    const { document } = turn.taken;
    remove(tx, ENTRY, { document });
    update(tx, ARCHIVE, { document }, { state: "refused", why, limit_n: limit });
    return accept("settled" as const);
  }).value;
/** Takes back that a file is an archive: its first bytes said so, and its reader finds that it is none. */
const isNone = (turn: Turn): End =>
  turn.state.transact(null, (tx) => {
    if (standing(turn) === null) return accept("gone" as const);
    const { document } = turn.taken;
    remove(tx, ARCHIVE, { document });
    update(tx, DOCUMENT, { document }, { packed: null });
    return accept("settled" as const);
  }).value;

const written = (turn: Turn, batch: readonly Stated[]): boolean =>
  turn.state.transact(null, (tx) => {
    if (standing(turn) === null) return accept(false);
    for (const one of batch) insert(tx, ENTRY, { ...one, document: turn.taken.document });
    return accept(true);
  }).value;
/** The entries by as many as are written at once. */
function* batches(entries: readonly Stated[]): Generator<readonly Stated[]> {
  let batch: Stated[] = [];
  let size = 0;
  for (const one of entries) {
    const its = one.name.length + (one.row_json === null ? 0 : JSON.stringify(one.row_json).length);
    if (batch.length > 0 && size + its > MiB) {
      yield batch;
      batch = [];
      size = 0;
    }
    batch.push(one);
    size += its;
  }
  if (batch.length > 0) yield batch;
}

/** An entry as the archive states it. What holds no file, or can't be cut, is settled as it is listed. */
function statedOf(row: ZipRow | PackedRow): Stated {
  const bytes = "size" in row ? row.size : row.uncompressed;
  const stated = { idx: row.index, name: nameOf(row), bytes, why: null, limit_n: null, again: null, row_json: null };
  const none = (what: NoFile): Stated => ({ ...stated, state: "no_file", why: what });
  switch (row.verdict) {
    case "directory":
      return none("folder");
    case "symlink":
    case "hard-link":
      return none("link");
    case "special":
      return none("special");
    case "ok":
      // No kind of file may be so large, so it isn't read to find which it is.
      if (bytes > LARGEST_FILE) return { ...stated, state: "not_filed", why: "over-limit", limit_n: LARGEST_FILE };
      return { ...stated, state: "waiting", row_json: row };
    default:
      return { ...stated, state: "not_filed", why: row.verdict, limit_n: ("limit" in row ? row.limit : null) ?? null };
  }
}
/** The name an archive states; empty where it states none (`entryName`); and an entry's place where what it states
 *  can't be shown. */
function nameOf(row: ZipRow | PackedRow): string {
  if (row.name === null && row.nameRaw === "" && "size" in row) return "";
  const read = row.name ?? decoded(row.nameRaw);
  return read.trim() === "" ? String(row.index + 1) : read.replace(/\p{Cs}/gu, "\u{fffd}");
}
/** A name whose bytes aren't in the encoding the archive says. */
function decoded(hex: string): string {
  const text = decodeText(Uint8Array.from(hex.match(/../g) ?? [], (pair) => Number.parseInt(pair, 16)));
  return text.ok ? text.text : "";
}

// ---- cutting ----

type Cutting = {
  readonly entry: EntryRow;
  readonly chunks: AsyncIterable<Uint8Array>;
  readonly done: Promise<PackedCut | Awaited<ReturnType<typeof streamMember>["done"]>>;
};
/** The files of these entries, one after another, each read as it is asked for; or how the turn ends. */
async function cuttingsOf(
  state: State,
  { archive, own }: NonNullable<ReturnType<typeof standing>>,
  entries: readonly EntryRow[],
): Promise<AsyncIterable<Cutting> | "away" | "busy"> {
  const { format, tar, by_worker } = archive;
  const rows = entries.map((entry) => entry.row_json as PackedRow);
  if (by_worker) {
    const members = await cutLarge(state, own, archive, rows);
    return typeof members === "string" ? members : packed(members, entries);
  }
  const source = bytesOf(state, own);
  if (source === null) return "away";
  return format === "zip" ? zipped(source, entries) : packed(cutPacked(source, { format, tar }, rows), entries);
}
async function* zipped(source: RangeSource, entries: readonly EntryRow[]): AsyncGenerator<Cutting> {
  for (const entry of entries) yield { entry, ...streamMember(source, entry.row_json as ZipRow) };
}
async function* packed(members: AsyncIterable<PackedMember>, entries: readonly EntryRow[]): AsyncGenerator<Cutting> {
  const byIndex = new Map(entries.map((entry) => [entry.idx, entry]));
  for await (const { row, chunks, done } of members) {
    const entry = byIndex.get(row.index);
    if (entry !== undefined) yield { entry, chunks, done };
  }
}

/** Cuts the next files of a listed archive, and files each. */
async function cut(turn: Turn, left: Left): Promise<End> {
  const { state } = turn;
  const now = standing(turn);
  if (now === null) return "gone";
  const { by_worker } = now.archive;
  const entries = entriesToCut(state, turn.taken.document, -1, left.files);
  if (entries.length === 0) return "settled";
  const cuttings = await cuttingsOf(state, now, entries);
  if (typeof cuttings === "string") return cuttings;
  let until = by_worker ? null : left.until;
  // A worker that gave none of what it was asked for is asked again later, and not at once.
  let last: End = by_worker ? "away" : "settled";
  for await (const cutting of cuttings) {
    until ??= state.now() + BY_WORKER_MS;
    const end = await cutOne(turn, now.own, cutting);
    if (end === "needs_memory") return by_worker ? "away" : change(turn, { by_worker: true });
    if (end === "settled") {
      left.files -= 1;
      if (last === "away") last = "settled";
    } else if (end === "soon") last = "soon";
    else return end;
    if (state.now() >= until) break;
  }
  return last;
}

/** Keeps one file as it is cut, and files it once it is proved to be the archive's. What is kept is held to the digest
 *  of the proof, since the bytes may have come from another program. One listed here may yet be found to need more
 *  memory as it is cut (`needs_memory`). */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
async function cutOne(turn: Turn, own: DocRow, { entry, chunks, done }: Cutting): Promise<End | "needs_memory"> {
  const { state } = turn;
  const { idx } = entry;
  const kept = await keepStream(state, own.document, chunks, LARGEST_FILE);
  if (!kept.ok) {
    if (kept.code === "files_unavailable") return "away";
    return settle(turn, idx, { state: "not_filed", why: "over-limit", limit_n: LARGEST_FILE });
  }
  let filed = false;
  try {
    const proof = await done;
    if (!proof.ok) {
      if (proof.code === "source-unreadable") return "away";
      if (proof.code === "over-inline-bound") return "needs_memory";
      const limit = "limit" in proof ? (proof.limit ?? null) : null;
      return settle(turn, idx, { state: "not_filed", why: notFiled(proof.code), limit_n: limit });
    }
    if (digestOf(proof.sha256) !== kept.value.digest || proof.size !== kept.value.bytes) return "away";
    const kind = await kindOf(state, kept.value, null, baseOf(entryName(entry, own)));
    if (!kind.ok) return "away";
    const { sized } = kind.value;
    if (overLimit(sized, kept.value.bytes) !== null)
      return settle(turn, idx, { state: "not_filed", why: "over-limit", limit_n: limitFor(sized) });
    const answer = fileOne(turn, idx, { kept: kept.value, kind: kind.value });
    filed = answer.filed;
    return answer.end;
  } finally {
    if (!filed) giveUp(state, kept.value);
  }
}
/** Why a file that was to be cut is not filed. One the listing said holds none is never asked for. */
function notFiled(code: string): NotFiled {
  switch (code) {
    case "member-corrupt":
    case "member-encrypted":
    case "member-method-unsupported":
    case "member-ambiguous":
    case "over-limit":
      return code;
    default:
      throw new TypeError(`capture: an entry was not cut as it was listed (${code})`);
  }
}
/** The file's own name: the archive's says which folder it lay in, too. */
const baseOf = (name: string): string => name.split(/[/\\]/).at(-1)?.trim() || name;

/** Settles an entry that is still to be cut; what its reader stated of it goes. One cut again stands as it stood. */
const settle = (turn: Turn, idx: number, to: Partial<EntryRow>): End =>
  turn.state.transact(null, (tx) => accept(settleIn(tx, turn, idx, to) ? ("settled" as const) : ("gone" as const)))
    .value;
function settleIn(tx: Transaction, turn: Turn, idx: number, to: Partial<EntryRow>): boolean {
  const { document } = turn.taken;
  const entry = standing(turn) === null ? null : entryToCut(turn, idx);
  if (entry === null) return false;
  update(tx, ENTRY, { document, idx }, { ...(entry.again ? {} : to), again: null, row_json: null });
  return true;
}
const entryToCut = ({ state, taken }: Turn, idx: number): EntryRow | null =>
  entriesToCut(state, taken.document, idx - 1, 1).find((row) => row.idx === idx) ?? null;

/** Files one cut file and settles its entry, in one transaction that reads the archive anew: whether it is still held,
 *  whom it is limited to, who brought it and who holds it now. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function fileOne(
  turn: Turn,
  idx: number,
  cutOut: { readonly kept: Kept; readonly kind: Filing["kind"] },
): { readonly end: End; readonly filed: boolean } {
  const { state, ctx } = turn;
  const done = state.transact(ctx, (tx): Outcome<true, Unfiled, { readonly items?: readonly C.InformationId[] }> => {
    const now = standing(turn);
    const entry = entryToCut(turn, idx);
    if (now === null || entry === null || now.own.capture === null) return refuse("gone");
    const { archive, own } = now;
    if (hasArrivedNow(state, cutOut.kept, entry.again ? null : own.document)) return refuse("soon");
    const filed = file(state, tx, ctx, {
      ...cutOut,
      name: baseOf(entryName(entry, own)),
      // A name taken from the archive's own goes with that when its address is cut.
      nameFromAddress: entry.name === "" && own.name_from_address,
      mediaType: null,
      // Who brought it in is another fact: nobody did where a run or another package's act fetched it for a member.
      by: arrivalRows(state, own.document)[0]?.by_actor ?? null,
      receivedBy: own.received_by,
      holder: own.holder,
      limitedTo: null,
      observed: {
        route: "unpacked",
        container: now.own.capture,
        containerDocument: own.document,
        // The archive's own name is no path inside it, and a receipt could not be cut with it.
        innerPath: entry.name === "" ? String(idx + 1) : entry.name,
      },
      evidence: null,
      letter: null,
      fetched: null,
      // A second sighting by the same way has no receipt, and this one is made for its receipt.
      partsAnew: entry.again === true,
      weighing: null,
      askedFor: "as_its_source",
      asked: null,
      ownAct: false,
      archiveSave: "team_setting",
      place: null,
      archive: { opening: archive.opening, depth: archive.depth },
    });
    if (!filed.ok) return filed;
    const is = filed.value.confirmed === null ? "filed" : "already_held";
    settleIn(tx, turn, idx, { state: is, filed_as: filed.value.document });
    return accept(true);
  });
  if (done.ok) return { end: "settled", filed: true };
  const unfiled = (end: End) => ({ end, filed: false });
  // Nothing waits between that transaction and the next, so what it judged still holds.
  switch (done.code) {
    case "gone":
    case "soon":
      return unfiled(done.code);
    case "files_unavailable":
      return unfiled("away");
    case "held_openly":
      return unfiled(settle(turn, idx, { state: "already_held", filed_as: done.items?.[0] ?? null }));
    case "container_too_deep":
      return unfiled(tooDeep(turn));
    default:
      return must(done, "a file cut from an archive");
  }
}
type Unfiled = Extract<ReturnType<typeof file>, { readonly ok: false }>["code"] | "gone" | "soon";

/** What provenance finds to lie too deep is refused whole, as one this package finds so; but where files of it were
 *  filed before, those stay, and the rest wait. */
function tooDeep(turn: Turn): End {
  const { document } = turn.taken;
  const [some] = turn.state.rows(
    sql`SELECT 1 AS held FROM ${ENTRY} WHERE document = ${document} AND filed_as IS NOT NULL LIMIT 1`,
  );
  if (some !== undefined) return "stuck";
  refused(turn, "container_too_deep", null);
  return "gone";
}
/** Whether a document of these bytes had a receipt at this very instant, by which each is named; a second file of the
 *  archive given needs none. */
const hasArrivedNow = (state: State, { digest }: Kept, archive: C.InformationId | null): boolean =>
  state.rows(
    sql`SELECT 1 AS found FROM ${DOCUMENT} AS d JOIN ${ARRIVAL} AS a ON a.document = d.document
        WHERE d.capture = ${digest} AND a.receipt = 1 AND a.at = ${state.instant()}
          AND (${archive} IS NULL OR a.from_document IS NOT ${archive}) LIMIT 1`,
  ).length > 0;
