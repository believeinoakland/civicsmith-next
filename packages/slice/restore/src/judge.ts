// Judging a copy whose pages and files were all given: each item's history, each file held in parts, and what rows name
// against what is held; so much at a time, how far it has come being kept between calls.
import {
  canonicalJson,
  type JsonValue,
  type Outcome,
  parseSha256Snapshot,
  type Sha256Hex,
  type Sha256Snapshot,
  startSha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type CopyNotEmpty,
  deleteFile,
  deleteUnnamedFile,
  type FilesUnavailable,
  openRestoration,
  readFile,
  restoredSoFar,
  sql,
} from "@civicsmith/kernel-store";
import {
  type CheckPlace,
  type ExportedFiles,
  type ExportVerdict,
  isSignedFor,
  isWholeHistory,
  kindOf,
} from "@civicsmith/slice-export";
import type { CopyIncomplete, RestorationUnbegun, StepOther } from "../contract.ts";
import { RESTORE_RANGE_BYTES } from "./constants.ts";
import { planOf } from "./fit.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isEveryPage } from "./pages.ts";
import { addFault, addRemark, closeCheck, moveTo, openRun, type Run, runAt } from "./run.ts";
import type { Query, RestoreState } from "./state.ts";
import { FILES, FOUND, GONE, HISTORY, LEFT, TEXTS, WHOLES } from "./tables.ts";

/** How far the judging has come: the last item whose history was judged; or the file held in parts being read, or read
 *  last, with which of its parts, from where in it, and what was read of it so far. */
type At =
  | { readonly of: "histories"; readonly scope: string; readonly item: string }
  | {
      readonly of: "wholes";
      readonly sha256: string;
      readonly part: number;
      readonly offset: number;
      readonly size: number;
      readonly hash: Sha256Snapshot | null;
    };

const HISTORIES: At = { of: "histories", scope: "", item: "" };
const WHOLES_FROM: At = { of: "wholes", sha256: "", part: 0, offset: 0, size: 0, hash: null };

type Answer = Outcome<
  { readonly verdict: ExportVerdict | null },
  RestorationUnbegun | StepOther | CopyIncomplete | CopyNotEmpty | FilesUnavailable
>;

// canon:hv0erp — An export carries its own manifest and is checked on both sides
export async function judgeCopyRun(state: RestoreState, ctx: CallContext): Promise<Answer> {
  const opened = runAt(state.query, "copy", "judged", "refused", "written", "rebuilt", "completed");
  if (!opened.ok) return opened;
  const run = opened.value;
  if (run.step === "copy") return begin(state, ctx, run);
  if (run.step !== "judged") return accept({ verdict: run.verdict });
  if (run.verdict !== null) return ready(state, ctx, run, run.verdict);
  const at = run.at as At;
  if (at.of === "histories") {
    must(
      state.write(ctx, (_tx, query) => accept(moveTo(query, "judged", histories(query, at) as JsonValue))),
      "the histories",
    );
    return accept({ verdict: null });
  }
  const read = await readWhole(state, run, at);
  if (!read.ok) return read;
  const { next, note } = read.value;
  const signed = next === null && kindOf(run.manifest) === "complete" ? await isSignedFor(run.manifest) : true;
  const verdict = state.write(ctx, (_tx, query) => {
    // Another call may have come as far while the file was read, or begun again with another copy; what it kept stands.
    const now = runAt(query, "judged");
    if (!now.ok || now.value.fingerprint !== run.fingerprint) return accept(null);
    if (canonicalJson(now.value.at) !== canonicalJson(run.at)) return accept(null);
    note?.(query);
    if (next !== null) {
      moveTo(query, "judged", next as JsonValue);
      return accept(null);
    }
    closeNames(query, run);
    // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
    if (signed === false) addFault(query, "signature_fault", {});
    const closed = closeCheck(query, run, signed !== null);
    if (closed.verdict === "not_verified") moveTo(query, "refused");
    return accept(closed);
  });
  const closed = must(verdict, "the judging");
  return closed === null || closed.verdict === "not_verified"
    ? accept({ verdict: closed })
    : ready(state, ctx, run, closed);
}

function begin(state: RestoreState, ctx: CallContext, run: Run): Answer {
  const [left] = state.query(sql`SELECT 1 FROM ${FILES} WHERE holding = 'whole' AND held = 0 LIMIT 1`);
  if (left !== undefined || !isEveryPage(state.query, run, "checked")) return refuse("copy_incomplete");
  must(
    state.write(ctx, (_tx, query) => accept(moveTo(query, "judged", HISTORIES as JsonValue))),
    "the judging's beginning",
  );
  return accept({ verdict: null });
}

const REMOVED_AT_ONCE = 200;

// Removes what the copies given up on the way left and this one does not hold, so much at a time, then opens the copy.
// A published one too: the edition may have lost it for cause since that copy, and none here names it.
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
async function ready(state: RestoreState, ctx: CallContext, run: Run, verdict: ExportVerdict): Promise<Answer> {
  const left = LEFT.flatMap(([files, table]) =>
    state
      .query(
        sql`SELECT sha256 FROM ${table} AS l WHERE NOT EXISTS (SELECT 1 FROM ${FILES} AS f WHERE f.files = ${files} AND f.sha256 = l.sha256 AND f.holding = 'whole') ORDER BY sha256 LIMIT ${REMOVED_AT_ONCE}`,
      )
      .map(({ sha256 }) => ({ files, table, sha256: sha256 as Sha256Hex })),
  ).slice(0, REMOVED_AT_ONCE);
  if (left.length === 0) return open(state, ctx, run, verdict);
  for (const { files, table, sha256 } of left) {
    // Begun again meanwhile with another copy, that one judges for itself what it holds.
    const now = openRun(state.query);
    if (!now.ok || now.value.fingerprint !== run.fingerprint) break;
    const remove = files === "published" ? deleteUnnamedFile : deleteFile;
    const removed = await remove(state.start[files], sha256);
    if (!removed.ok) return refuse("files_unavailable");
    must(
      state.write(ctx, (_tx, query) => accept(query(sql`DELETE FROM ${table} WHERE sha256 = ${sha256}`))),
      "a file removed",
    );
  }
  return accept({ verdict: null });
}

// Opens the copy for the rows of the export just verified. The store opens it in a commit of its own, so a call that
// finds it opened goes on from there.
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
function open(state: RestoreState, ctx: CallContext, { manifest }: Run, verdict: ExportVerdict): Answer {
  const { restorer } = state.start;
  if (restoredSoFar(restorer) === null) {
    const opened = openRestoration(restorer, planOf(manifest, state.tables()), manifest.ids);
    if (!opened.ok) {
      if (opened.code === "copy_not_empty") return refuse("copy_not_empty");
      throw new TypeError(`restore: a table that fitted does not (${opened.code})`);
    }
  }
  must(
    state.write(ctx, (_tx, query) => {
      for (const [, table] of LEFT) query(sql`DELETE FROM ${table}`);
      return accept(moveTo(query, "written"));
    }),
    "the restoration's opening",
  );
  return accept({ verdict });
}

// ---- histories ----

const ITEMS_AT_ONCE = 500;

// Judges the next items' histories, and answers where to go on.
function histories(query: Query, { scope, item }: At & { readonly of: "histories" }): At {
  const items = query(
    sql`SELECT DISTINCT scope, item FROM ${HISTORY} WHERE (scope, item) > (${scope}, ${item}) ORDER BY scope, item LIMIT ${ITEMS_AT_ONCE}`,
  );
  const last = items.at(-1);
  if (last === undefined) return WHOLES_FROM;
  const rows = query(
    sql`SELECT h.*, EXISTS (SELECT 1 FROM ${GONE} AS g WHERE g.scope = h.scope AND g.item = h.item) AS gone FROM ${HISTORY} AS h WHERE (h.scope, h.item) > (${scope}, ${item}) AND (h.scope, h.item) <= (${last.scope ?? ""}, ${last.item ?? ""}) ORDER BY h.scope, h.item, h.rowid`,
  );
  for (let from = 0; from < rows.length; ) {
    const first = rows[from];
    let to = from;
    while (rows[to]?.scope === first?.scope && rows[to]?.item === first?.item && to < rows.length) to += 1;
    const told = rows.slice(from, to);
    from = to;
    // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
    if (first === undefined || first.gone === 1) continue;
    const entries = told
      .filter((row) => row.position !== null)
      .map((row) => ({ entry: String(row.entry), place: Number(row.position), base: row.base as string | null }));
    const standsAt = told.filter((row) => row.position === null).map((row) => String(row.entry));
    if (!isWholeHistory(entries, standsAt))
      addFault(query, "history_broken", {
        ...(JSON.parse(String(first.place)) as CheckPlace),
        item: String(first.item),
      });
  }
  return { of: "histories", scope: String(last.scope), item: String(last.item) };
}

// ---- files held in parts ----

// How many bytes one call reads, so that hashing them stays within one request's time.
const BYTES_AT_ONCE = 4 * RESTORE_RANGE_BYTES;

type ReadOn = { readonly next: At | null; readonly note: ((query: Query) => void) | null };

// Reads on in the file held in parts being read, or in the next: answers where to go on, `null` when none is left, and
// what was found of one read to its end.
// canon:hv0erp — An export carries its own manifest and is checked on both sides
async function readWhole(
  state: RestoreState,
  run: Run,
  at: At & { readonly of: "wholes" },
): Promise<Outcome<ReadOn, FilesUnavailable>> {
  const isBegun = at.hash !== null;
  const [file] = state.query(
    isBegun
      ? sql`SELECT * FROM ${FILES} WHERE files = 'captured' AND sha256 = ${at.sha256}`
      : sql`SELECT * FROM ${FILES} WHERE holding = 'in_parts' AND (files || ' ' || sha256) > ${at.sha256} ORDER BY files, sha256 LIMIT 1`,
  );
  if (file === undefined) return accept({ next: null, note: null });
  const { files, sha256 } = file as { readonly files: ExportedFiles; readonly sha256: Sha256Hex };
  const place: CheckPlace = { files, sha256 };
  const after: At = { of: "wholes", part: 0, offset: 0, size: 0, hash: null, sha256: `${files} ${sha256}` };
  const parts = files === "captured" ? partsOf(state.query, sha256) : [];
  // Where some row was not read, it may be the one that lists the parts.
  if (parts.length === 0 && run.blind) return accept({ next: after, note: null });
  if (parts.length === 0 || parts.some(({ size }) => size === null))
    return accept({ next: after, note: (query) => addFault(query, "file_missing", place) });
  const hash = startSha256(at.hash === null ? undefined : must(parseSha256Snapshot(at.hash), "a hash kept"));
  let { part, offset, size } = at;
  for (let read = 0; part < parts.length && read < BYTES_AT_ONCE; ) {
    const of = parts[part];
    if (of === undefined || of.size === null || offset >= of.size) {
      part += 1;
      offset = 0;
      continue;
    }
    const range = await readFile(state.start.captured, of.sha256, { offset, length: RESTORE_RANGE_BYTES });
    if (!range.ok) return refuse("files_unavailable");
    hash.update(range.value.bytes);
    offset += range.value.bytes.length;
    size += range.value.bytes.length;
    read += range.value.bytes.length;
  }
  if (part < parts.length)
    return accept({ next: { of: "wholes", sha256, part, offset, size, hash: hash.snapshot() }, note: null });
  const digest = hash.digest();
  const isMisstated = [file.least, file.most].some((stated) => stated !== null && stated !== size);
  return accept({
    next: after,
    note: (query) => {
      if (digest !== sha256) addFault(query, "file_altered", place);
      else if (isMisstated) addRemark(query, "size_misstated", place);
    },
  });
}

/** The parts a whole is held in, each with its size, `null` where the copy does not carry it whole. */
function partsOf(query: Query, whole: string): readonly { readonly sha256: Sha256Hex; readonly size: number | null }[] {
  const rows = query(
    sql`SELECT j.value AS sha256, f.size FROM ${WHOLES} AS w, json_each(w.parts) AS j LEFT JOIN ${FILES} AS f ON f.files = 'captured' AND f.sha256 = j.value AND f.holding = 'whole' WHERE w.sha256 = ${whole} ORDER BY j.key`,
  );
  return rows.map((row) => ({ sha256: row.sha256 as Sha256Hex, size: row.size === null ? null : Number(row.size) }));
}

// ---- what rows name ----

// Holds every text and file a row names to what the copy holds, and every file listed to the rows.
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:xvmk0h — A source's records are exempt from purge and never leak
function closeNames(query: Query, { blind }: Run): void {
  query(
    sql`INSERT INTO ${FOUND} (fault, code, place) SELECT 1, 'text_missing', json_set(place, '$.sha256', sha256) FROM ${TEXTS} WHERE named = 1 AND held = 0 AND gone = 0 ORDER BY sha256`,
  );
  query(
    sql`INSERT INTO ${FOUND} (fault, code, place) SELECT 1, 'file_unlisted', json_set(place, '$.files', files, '$.sha256', sha256) FROM ${FILES} WHERE holding IS NULL ORDER BY files, sha256`,
  );
  if (!blind)
    query(
      sql`INSERT INTO ${FOUND} (fault, code, place) SELECT 1, 'file_stray', json_object('files', files, 'sha256', sha256) FROM ${FILES} WHERE holding IS NOT NULL AND named = 0 ORDER BY files, sha256`,
    );
  // canon:ftnt87 — A large file's bytes are not checked for existence at the write
  query(
    sql`INSERT INTO ${FOUND} (fault, code, place) SELECT 0, iif(holding = 'absent', 'absent_at_source', 'size_misstated'), json_object('files', files, 'sha256', sha256) FROM ${FILES} WHERE holding = 'absent' OR (holding = 'whole' AND (least <> size OR most <> size)) ORDER BY files, sha256`,
  );
}
