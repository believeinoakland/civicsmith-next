// Rows kept as a file: meant, filed, and then held. What is to be filed is put by whole before capture is asked, so
// that whoever comes after a stop goes on from there, and finds what was filed by its bytes, which nothing else has.

import { KEPT_FILE_MAX, writeLine } from "@civicsmith/found-register-files";
import {
  armCapture,
  arrivalsOf,
  type DocumentUnknown,
  documentFacts,
  holdersOf,
  type InformationId,
} from "@civicsmith/intake-capture";
import type { FilesUnavailable } from "@civicsmith/intake-captured-files";
import type { MemberGone } from "@civicsmith/intake-fetch";
import { admitRegisterPart } from "@civicsmith/intake-gathering";
import { keepReasonBroughtIn } from "@civicsmith/intake-review";
import { type Outcome, type Sha256Hex, startSha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { DocumentNotInUse } from "@civicsmith/kernel-passages";
import type { PartOfRegister } from "@civicsmith/kernel-provenance";
import { heldAndVisible } from "@civicsmith/kernel-record";
import {
  type Actor,
  acquireClaim,
  type Claim,
  deleteFile,
  parseActor,
  releaseClaim,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { describedNow, registerRead } from "@civicsmith/slice-register-list";
import type * as C from "../contract.ts";
import { amends, type Cells, type Column, cellsKept, comparedOf, keptColumns, leftOut } from "./cells.ts";
import { asPlaced, cellsAsRead, displace, notBarred, noteFound, type ToKeep, takePlace, toKeep } from "./comparing.ts";
import { dataHeld, fileAt, fileHeld, judgeLesser, noteFile } from "./files.ts";
import { putStream, streamOf } from "./filing.ts";
import { asksNothing, meets } from "./filter.ts";
import type { World } from "./history.ts";
import {
  hasSaidAll,
  jobOf,
  keysMet,
  keyText,
  type Moving,
  newRow,
  passesOf,
  type RowRow,
  readied,
  restate,
  rowOf,
  writeSay,
} from "./moving.ts";
import {
  barKey,
  barKeyDrawn,
  barsOf,
  bump,
  isBarring,
  isBeingKept,
  markOf,
  noteChanged,
  noteKnownBy,
  parsed,
  rowsIn,
  runIn,
  State,
} from "./state.ts";
import {
  AREA,
  BAR,
  DESCRIBED,
  KEEPING,
  KEPT_FILE,
  KEPT_NONE,
  LET_GO,
  MEANT,
  PASS,
  PUT_BY,
  ROW,
  SAY,
  TEXT,
} from "./tables.ts";
import { accept, jsonOf, must, refuse, there, utf8 } from "./values.ts";

type Refused =
  | C.RegisterMoved
  | C.ComparedStale
  | MemberGone
  | DocumentUnknown
  | DocumentNotInUse
  | C.DocumentLimited
  | FilesUnavailable;
type Kept = Outcome<C.RowsKeptNow, Refused>;
type Also = (tx: Transaction, kept: C.RowsKeptNow) => void;

const ITSELF: Actor = must(parseActor("registers"), "the package's own name as an actor");
/** Longer than a call runs, and by it a run that was stopped is known from one that goes on. */
const CLAIM = 15 * 60_000;
const claimKey = (reading: string, file: number): string => `keep:${reading}:${file}`;
/** How long a derived file that nothing names yet is left alone: longer than a call runs, too. */
const NAMED_WITHIN = 20 * 60_000;
const TRIES = 5;
const AT_A_TIME = 1000;

/** A file that is meant to be kept, as its table has it. */
type Meant = {
  readonly reading: string;
  readonly fileNo: number;
  readonly register: string;
  readonly part: string;
  readonly file: number;
  readonly observed: PartOfRegister;
  readonly name: string;
  readonly columns: readonly Column[];
  readonly sha256: Sha256Hex;
  readonly by: Actor;
  readonly passedOver: number;
  readonly at: string;
};
const meantAt = (state: State, reading: string, file: number): Meant | null => {
  const row = state.one(sql`SELECT * FROM ${MEANT} WHERE reading = ${reading} AND file_no = ${file}`);
  if (row === null) return null;
  return {
    reading,
    fileNo: file,
    register: String(row.register),
    part: String(row.part),
    file: Number(row.file),
    ...parsed<Pick<Meant, "observed" | "name">>(row.keep),
    columns: parsed(row.columns),
    sha256: String(row.sha256) as Sha256Hex,
    by: String(row.by_actor) as Actor,
    passedOver: Number(row.passed_over),
    at: String(row.at),
  };
};
const keptNone = (passedOver: number): C.RowsKeptNow => ({
  document: null,
  added: 0,
  changed: 0,
  behind: 0,
  passedOver,
});
/** What was kept already, as it was answered then. */
const keptAlready = (state: State, reading: string, file: number): C.RowsKeptNow | null => {
  const row = state.one(sql`SELECT * FROM ${KEPT_FILE} WHERE reading = ${reading} AND file_no = ${file}`);
  if (row === null) {
    const none = state.one(sql`SELECT passed_over FROM ${KEPT_NONE} WHERE reading = ${reading} AND file_no = ${file}`);
    return none === null ? null : keptNone(Number(none.passed_over));
  }
  return {
    document: row.document as C.RowsKeptNow["document"],
    added: Number(row.added),
    changed: Number(row.changed),
    behind: Number(row.behind),
    passedOver: Number(row.passed_over),
  };
};

// ---- one run at a time ----

/** One run that keeps a file, known by the claim it has. */
type Run = { readonly reading: string; readonly file: number; readonly claim: Claim };
/** Another run took the file over, as after a stop: this one writes nothing more. */
class TakenOver extends Error {}

/** Claims the keeping of a file. A reading asks for one file at a time, so where it asks again its own run before was
 *  stopped, though the claim says so only once its term ends: it is taken over, as it is from `register-rows`, which
 *  does only what is left and takes it from nobody. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function beginRun(state: State, reading: string, file: number, isReading: boolean): Run | null {
  const { store } = state.given;
  const claiming = () => acquireClaim(store, claimKey(reading, file), ITSELF, CLAIM);
  let claimed = claiming();
  if (!claimed.ok && isReading) {
    const held = state.one(sql`SELECT claim FROM ${KEEPING} WHERE reading = ${reading} AND file_no = ${file}`);
    if (held !== null) releaseClaim(store, parsed<Claim>(held.claim));
    claimed = claiming();
  }
  if (!claimed.ok) return null;
  const claim = claimed.value;
  state.transact(null, (tx) =>
    accept(
      runIn(
        tx,
        sql`INSERT INTO ${KEEPING} (reading, file_no, claim, mark, at) VALUES (${reading}, ${file}, ${JSON.stringify(claim)}, ${claim.mark}, ${state.instant()}) ON CONFLICT (reading, file_no) DO UPDATE SET claim = excluded.claim, mark = excluded.mark, at = excluded.at`,
      ).length,
    ),
  );
  return { reading, file, claim };
}
const isOurs = (state: State, { reading, file, claim }: Run): boolean =>
  state.one(
    sql`SELECT 1 AS held FROM ${KEEPING} WHERE reading = ${reading} AND file_no = ${file} AND mark = ${claim.mark}`,
  ) !== null;
/** Asked in every commit of a run. */
const stillOurs = (state: State, run: Run): void => {
  if (!isOurs(state, run)) throw new TakenOver();
};
/** Ends a run; what it put by of a file that isn't meant goes with it. */
function endRun(state: State, run: Run): void {
  const { reading, file, claim } = run;
  state.transact(null, (tx) => {
    if (!isOurs(state, run)) return accept(false);
    if (meantAt(state, reading, file) === null) forgetPutBy(tx, reading, file);
    runIn(tx, sql`DELETE FROM ${KEEPING} WHERE reading = ${reading} AND file_no = ${file}`);
    return accept(true);
  });
  releaseClaim(state.given.store, claim);
}
const forgetPutBy = (tx: Transaction, reading: string, file: number): void =>
  void runIn(tx, sql`DELETE FROM ${PUT_BY} WHERE reading = ${reading} AND file_no = ${file}`);

/** Has a derived file deleted from an instant on, unless something names it by then. */
export const letGoFrom = (tx: Transaction, sha: string, at: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${LET_GO} (sha256, at) VALUES (${sha}, ${at}) ON CONFLICT (sha256) DO UPDATE SET at = excluded.at`,
  );
export const unlessNamed = (state: State): string => new Date(Date.parse(state.instant()) + NAMED_WITHIN).toISOString();
/** Something names a derived file from now on. */
const isNamedNow = (tx: Transaction, sha: string): void =>
  void runIn(tx, sql`DELETE FROM ${LET_GO} WHERE sha256 = ${sha}`);

export const keepRows: typeof C.keepRows = async (registers, ctx, keep, also) => {
  const state = State.of(registers);
  const { reading, file } = keep;
  const run = beginRun(state, reading, file, true);
  if (run === null) return refuse("compared_stale");
  try {
    const kept = keptAlready(state, reading, file);
    if (kept !== null)
      return state.transact(ctx, (tx) => {
        also(tx, kept);
        return accept(kept);
      });
    if (meantAt(state, reading, file) === null) {
      const meant = await mean(state, ctx, run, keep, also);
      if (!meant.ok || meant.value !== null) return meant as Kept;
    }
    const meant = meantAt(state, reading, file);
    // What was filed under this meaning was expunged this moment.
    return meant === null ? refuse("compared_stale") : await fileIt(state, ctx, run, meant, also);
  } catch (fault) {
    if (fault instanceof TakenOver) return refuse("compared_stale");
    throw fault;
  } finally {
    endRun(state, run);
  }
};
/** Ends a file whose keeping was begun and that nobody asks for again, or takes away what was put by of one that isn't
 *  meant yet; whether it could be. */
export async function endKeeping(state: State, ctx: CallContext, reading: string, file: number): Promise<boolean> {
  const run = beginRun(state, reading, file, false);
  if (run === null) return false;
  try {
    const meant = meantAt(state, reading, file);
    return meant === null || (await fileIt(state, ctx, run, meant, () => undefined, true)).ok;
  } catch (fault) {
    if (fault instanceof TakenOver) return false;
    throw fault;
  } finally {
    endRun(state, run);
  }
}
/** The files whose keeping was begun and not ended, by when somebody last came for each. */
export const begunSince = (state: State) =>
  state
    .rows(
      sql`SELECT reading, file_no, max(at) AS at FROM (SELECT reading, file_no, at FROM ${MEANT} UNION ALL SELECT reading, file_no, at FROM ${KEEPING}) GROUP BY reading, file_no ORDER BY 3`,
    )
    .map((row) => ({ reading: String(row.reading), file: Number(row.file_no), at: String(row.at) }));

// ---- 1. meant ----

/** One row to be kept, put by: what tells it, where its line lies, and all that is written of it but its cells. */
type PutBy = {
  readonly row: C.RowId | null;
  readonly known: string;
  readonly begins: number;
  readonly bytes: number;
  readonly fileLine: number;
  readonly compared: ReturnType<typeof comparedOf>;
  readonly amends: ReturnType<typeof amends>;
  readonly older: Cells["older"] | null;
  /** Of a row nobody held: the last file read before it that says how it stands, and what that says. */
  readonly behind: { readonly file: number; readonly did: "gone" | "not_found" } | null;
};

/** Why rows of this file can't be kept now, asked before they are put by and again as that is written. */
function whyNot(state: State, ctx: CallContext, { read, source }: C.RowsKeep): Refused | null {
  const { register } = read;
  const { part } = source.data;
  const now = registerRead(state.given.list, register);
  if (!now.ok || now.value.stamp !== read.stamp) return "register_moved";
  const { document } = source.from;
  if (document !== null) {
    const facts = documentFacts(state.given.capturing, [document])[0] ?? null;
    if (facts === null) return "document_unknown";
    if (facts.limitedTo !== null) return "document_limited";
    const seen = heldAndVisible(state.given.record, ctx, document);
    if (!seen.ok) return "document_unknown";
    if (seen.value.held === "bundle" && !seen.value.inUse) return "document_not_in_use";
  }
  const barring = state.one(
    sql`SELECT 1 AS held FROM ${KEPT_FILE} WHERE register = ${register} AND part = ${part} AND stands = 'barring' LIMIT 1`,
  );
  if (barring !== null || isBeingKept(state, register, part) || jobOf(state, register, part) !== null)
    return "compared_stale";
  const held = fileHeld(state, register, part, source.from);
  return held !== null && held.data !== dataHeld(state, register, source.data) ? "compared_stale" : null;
}

/** Puts the file by, and writes that it is to be kept; or, where a mark stands against every row, that none is. */
async function mean(
  state: State,
  ctx: CallContext,
  run: Run,
  keep: C.RowsKeep,
  also: Also,
): Promise<Outcome<C.RowsKeptNow | null, Refused>> {
  const { read, reading, file, source } = keep;
  const { register } = read;
  const { part } = source.data;
  for (let tried = 0; tried < TRIES; tried += 1) {
    const refused = whyNot(state, ctx, keep);
    if (refused !== null) return refuse(refused);
    const mark = markOf(state, register, part);
    state.transact(ctx, (tx) => {
      stillOurs(state, run);
      return accept(forgetPutBy(tx, reading, file));
    });
    const columns = keptColumns(read);
    const put = await putRowsBy(state, run, keep, columns);
    const sha = put.rows === 0 ? null : await apart(state, put.hash, []);
    if (sha !== null) {
      // Before any of its bytes is put by, so that they go by themselves whatever stops this run.
      state.transact(null, (tx) => accept(letGoFrom(tx, sha.sha256, unlessNamed(state))));
      const stored = await putStream(state.given.derived, sha.sha256, linesOf(keep, columns, put.barred, sha.blank));
      if (!stored.ok) {
        state.transact(null, (tx) => accept(letGoFrom(tx, sha.sha256, "")));
        return stored;
      }
    }
    let refusedNow: Refused | null = null;
    const written = state.transact(ctx, (tx) => {
      stillOurs(state, run);
      refusedNow = whyNot(state, ctx, keep);
      const isTaken = sha !== null && isNamedBy(state, sha.sha256);
      if (refusedNow !== null || isTaken || markOf(state, register, part) !== mark) {
        forgetPutBy(tx, reading, file);
        if (sha !== null) letGoFrom(tx, sha.sha256, "");
        return accept(null);
      }
      const n = noteFile(state, tx, register, source);
      bump(tx, register, part);
      const at = state.instant();
      if (sha === null) {
        const none = keptNone(put.barred.size);
        runIn(
          tx,
          sql`INSERT INTO ${KEPT_NONE} (reading, file_no, passed_over) VALUES (${reading}, ${file}, ${put.barred.size})`,
        );
        noteKept(tx, reading, n, put.barred.size);
        also(tx, none);
        return accept({ kept: none });
      }
      isNamedNow(tx, sha.sha256);
      barKeyDrawn(state, tx, register);
      noteKnownBy(tx, register, "key", keyText(read.key));
      noteKnownBy(tx, register, "columns", jsonOf(columns));
      const meant = jsonOf({ observed: observedOf(keep), name: nameOf(keep) });
      runIn(
        tx,
        sql`INSERT INTO ${MEANT} (reading, file_no, register, part, file, keep, columns, sha256, by_actor, passed_over, at) VALUES (${reading}, ${file}, ${register}, ${part}, ${n}, ${meant}, ${jsonOf(columns)}, ${sha.sha256}, ${keep.by}, ${put.barred.size}, ${at})`,
      );
      return accept({ kept: null });
    });
    if (refusedNow !== null) return refuse(refusedNow);
    if (written.ok && written.value !== null) return accept(written.value.kept);
  }
  return refuse("compared_stale");
}

/** The rows with what is written of each, a group at a time, but for those a mark stands against. */
async function putRowsBy(state: State, run: Run, keep: C.RowsKeep, columns: readonly Column[]) {
  const { read, reading, file, source } = keep;
  const { register } = read;
  const { part } = source.data;
  const hash = startSha256();
  const head = utf8(writeLine(columns.map(({ heading }) => heading)));
  hash.update(head);
  let [begins, line, seen] = [head.length, 1, 0];
  const barred = new Set<number>();
  const told = new Set<string>();
  const says = behindOf(state, register, source);
  let group: ToKeep[] = [];
  const put = (): void => {
    const { taken } = notBarred(state, register, part, group);
    const behind = says(group.flatMap(({ row, known }) => (row === null ? [known] : [])));
    const isTaken = new Set(taken);
    state.transact(null, (tx) => {
      stillOurs(state, run);
      for (const one of group) {
        if (!isTaken.has(one)) {
          barred.add(seen);
          seen += 1;
          continue;
        }
        seen += 1;
        line += 1;
        const cells = cellsKept(one.kept);
        const bytes = utf8(writeLine(cells.cells));
        hash.update(bytes);
        const row: PutBy = {
          row: one.row,
          known: one.known,
          begins,
          bytes: bytes.length,
          fileLine: one.line,
          compared: comparedOf(cells),
          amends: amends(columns, cells.cells, read.key),
          older: cells.older ?? null,
          behind: one.row === null ? behind(columns, cells, one.known) : null,
        };
        begins += bytes.length;
        noteAreas(tx, cells, told);
        runIn(
          tx,
          sql`INSERT INTO ${PUT_BY} (reading, file_no, line, keep) VALUES (${reading}, ${file}, ${line}, ${JSON.stringify(row)})`,
        );
      }
      return accept(true);
    });
    group = [];
  };
  for await (const one of keep.rows()) {
    group.push(toKeep(one));
    if (group.length === AT_A_TIME) put();
  }
  put();
  if (begins > KEPT_FILE_MAX) throw new TypeError("registers: more rows were given than one file holds");
  return { rows: line - 1, hash, barred };
}
/** Whose map told the areas of a row's addresses, once for each view and town. */
function noteAreas(tx: Transaction, { at, view }: Cells, told: Set<string>): void {
  for (const [, , address] of at)
    for (const kind of ["neighborhood", "district"] as const) {
      const area = address[kind];
      const key = `${kind}\n${address.town ?? ""}`;
      if (!("name" in area) || told.has(key)) continue;
      told.add(key);
      runIn(
        tx,
        sql`INSERT INTO ${AREA} (view, kind, town, told) VALUES (${view}, ${kind}, ${address.town ?? ""}, ${jsonOf({ map: area.map, basis: area.basis })}) ON CONFLICT DO NOTHING`,
      );
    }
}
/** How a row that nobody held stands by the files read before it that are later in order than its own, or by all in
 *  order where its own is out of it: the last of them that can say, read for an import every member could see. */
// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
function behindOf(state: State, register: string, source: C.FileToPlace) {
  const data = dataHeld(state, register, source.data);
  if (data === null) return () => () => null;
  const { n, after } = asPlaced(state, data, fileHeld(state, register, source.data.part, source.from), source);
  const place = after.get(n) ?? null;
  const later = [...after]
    .filter(([file, at]) => file !== n && at !== null && (place === null || at > place))
    .sort(([, a], [, b]) => (b ?? 0) - (a ?? 0));
  const passes = passesOf(state, data);
  const speaking = later.flatMap(([file]) =>
    (passes.get(file) ?? [])
      .filter((pass) => pass.open && hasSaidAll(pass))
      .map((pass) => ({
        ...pass,
        filter: state.askedOf(pass.reading, pass.sha)?.filter ?? null,
      })),
  );
  const isWhole = ({ every, keyed, speaks }: (typeof speaking)[number]): boolean =>
    every && keyed && speaks === "whole";
  /** What they say of some rows that nobody held, told by these; a row of a key that a file has is not gone by it. */
  return (known: readonly string[]) => {
    const met = new Map(
      speaking
        .filter(isWhole)
        .map((pass) => [pass.file, keysMet(state, data, pass.file, known, after, passes.get(pass.file) ?? [])]),
    );
    return (columns: readonly Column[], cells: Cells, itself: string): PutBy["behind"] => {
      for (const pass of speaking) {
        const { file, every, filter } = pass;
        if (isWhole(pass) && met.get(file)?.has(itself) === false) return { file, did: "gone" };
        if (every || (filter !== null && (asksNothing(filter) || meets(filter, cellsAsRead(columns, cells)) === true)))
          return { file, did: "not_found" };
      }
      return null;
    };
  };
}

/** The bytes of the file: its headings, its rows but for those left out, and as many blank lines as tell it apart. */
async function* linesOf(
  keep: C.RowsKeep,
  columns: readonly Column[],
  barred: ReadonlySet<number>,
  blank: number,
): AsyncIterable<Uint8Array> {
  let text = writeLine(columns.map(({ heading }) => heading));
  let seen = 0;
  for await (const one of keep.rows()) {
    if (!barred.has(seen)) text += writeLine(cellsKept(toKeep(one).kept).cells);
    seen += 1;
    if (text.length < 262_144) continue;
    yield utf8(text);
    text = "";
  }
  yield utf8(text + "\n".repeat(blank));
}
/** Bytes that nobody holds: the file's own, with as many blank lines after them as that takes. */
export async function apart(state: State, hash: ReturnType<typeof startSha256>, held: readonly string[]) {
  const line = utf8("\n");
  for (let blank = 0; ; blank += 1) {
    const sha256 = startSha256(hash.snapshot()).digest();
    const isTaken =
      held.includes(sha256) || holdersOf(state.given.capturing, sha256).length > 0 || isNamedBy(state, sha256);
    if (!isTaken) return { sha256, blank };
    hash.update(line);
  }
}

/** What the record is told of a kept file. Of a document whose register states no address of its file, the address of the
 *  register is told only where the profiles give it: a member's own words may be expunged, and a receipt would have them
 *  still, so there the file is named by its digest. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function observedOf({ read, source, fetch, servedBy }: C.RowsKeep): PartOfRegister {
  const { from, data } = source;
  const own = read.listed === "member" ? `sha256:${from.sha256}` : read.then.address;
  const published = read.files.find(({ part }) => part === data.part)?.address;
  return {
    route: "register_part",
    locator: { locator: "address", address: from.address ?? published ?? own },
    fetch,
    servedBy,
    fromDocument: from.document,
    file: from.sha256,
    fileOf: from.of,
    inside: from.inside,
    fileAt: from.at,
    dropped: leftOut(read),
  };
}
/** A file's name: the register's key, or the id of one a member named, never their words, which may be expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const nameOf = ({ read, reading, file, source }: C.RowsKeep): string =>
  read.listed === "member"
    ? `${read.register}-${reading}-${file}.csv`
    : `${read.register}-${source.data.part}-${file}.csv`;

/** Takes from what a reading has still to keep of a file what was kept, or passed over, now. */
const noteKept = (tx: Transaction, reading: string, file: number, rows: number): void =>
  void runIn(tx, sql`UPDATE ${PASS} SET owed = max(0, owed - ${rows}) WHERE file = ${file} AND reading = ${reading}`);

// ---- 2. filed ----

/** The document that was filed under this meaning, if it was: its bytes are nobody else's, so it is the one that arrived
 *  as a register's part since. */
const filedAs = (state: State, { sha256, at }: Meant): InformationId | null =>
  holdersOf(state.given.capturing, sha256).find(({ document }) => {
    const [first] = arrivalsOf(state.given.capturing, document);
    return first?.came === "register_part" && first.at >= at;
  })?.document ?? null;

/** The reason that stands with the file the rows were read from, and whether it is of the member whose bringing in this
 *  is, as whose the record files the document. */
function reasonOf(state: State, { file, by }: Meant) {
  const why = fileAt(state, file)?.why ?? null;
  return why === null ? null : { ...why, isOwn: why.by === by };
}
/** Files what was put by, unless it is filed already, and holds its rows. Where it can't be filed what was put by goes,
 *  but where the team's files can't be reached and nobody else would come back for it. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
async function fileIt(
  state: State,
  ctx: CallContext,
  run: Run,
  begun: Meant,
  also: Also,
  isAlone = false,
): Promise<Kept> {
  let meant = begun;
  for (let tried = 0; tried < TRIES; tried += 1) {
    let document = filedAs(state, meant);
    if (document === null) {
      const { derived, gathering } = state.given;
      const why = reasonOf(state, meant);
      const answered = await admitRegisterPart(
        gathering,
        ctx,
        meant.observed,
        streamOf(derived, meant.sha256),
        meant.name,
        meant.by,
        why?.isOwn === true ? why.reason : null,
      );
      if (!answered.ok) {
        const { code } = answered;
        if (code !== "member_gone" && code !== "document_unknown" && code !== "files_unavailable")
          throw new TypeError(`registers: a kept file was refused (${code})`);
        if (!(isAlone && code === "files_unavailable")) drop(state, run, meant);
        return refuse(code);
      }
      document = filedAs(state, meant);
    }
    if (document !== null) {
      const held = await hold(state, ctx, run, meant, document, also);
      if (held.ok && reasonOf(state, meant)?.isOwn === false) await armCapture(state.given.capturing);
      return held;
    }
    // Somebody brought in the same bytes meanwhile, so that they are no more this file's alone.
    const moved = await tellApart(state, run, meant);
    if (!moved.ok) return moved;
    meant = moved.value;
  }
  throw new TypeError("registers: a kept file could not be told apart");
}
/** Lets what was put by go. */
function drop(state: State, run: Run, { reading, fileNo, register, part, sha256 }: Meant): void {
  state.transact(null, (tx) => {
    stillOurs(state, run);
    forgetPutBy(tx, reading, fileNo);
    runIn(tx, sql`DELETE FROM ${MEANT} WHERE reading = ${reading} AND file_no = ${fileNo}`);
    letGoFrom(tx, sha256, "");
    bump(tx, register, part);
    return accept(true);
  });
}
async function tellApart(state: State, run: Run, meant: Meant): Promise<Outcome<Meant, FilesUnavailable>> {
  const hash = startSha256();
  for await (const piece of streamOf(state.given.derived, meant.sha256)) hash.update(piece);
  const { sha256, blank } = await apart(state, hash, [meant.sha256]);
  const longer = async function* (): AsyncIterable<Uint8Array> {
    yield* streamOf(state.given.derived, meant.sha256);
    yield utf8("\n".repeat(blank));
  };
  state.transact(null, (tx) => accept(letGoFrom(tx, sha256, unlessNamed(state))));
  const stored = await putStream(state.given.derived, sha256, longer());
  if (!stored.ok) return stored;
  state.transact(null, (tx) => {
    stillOurs(state, run);
    isNamedNow(tx, sha256);
    runIn(
      tx,
      sql`UPDATE ${MEANT} SET sha256 = ${sha256} WHERE reading = ${meant.reading} AND file_no = ${meant.fileNo}`,
    );
    letGoFrom(tx, meant.sha256, "");
    return accept(true);
  });
  return accept({ ...meant, sha256 });
}

// ---- 3. kept ----

/** Holds the rows of a filed file, in one commit with what its caller writes. */
async function hold(
  state: State,
  ctx: CallContext,
  run: Run,
  meant: Meant,
  document: InformationId,
  also: Also,
): Promise<Kept> {
  const { reading, fileNo, register, part, file } = meant;
  for (;;) {
    const mark = markOf(state, register, part);
    const { data } = there(fileAt(state, file), "the file rows were read from");
    const versionsOf = state
      .rows(
        sql`SELECT r.* FROM ${PUT_BY} p JOIN ${ROW} r ON r.row = json_extract(p.keep, '$.row') WHERE p.reading = ${reading} AND p.file_no = ${fileNo}`,
      )
      .map(rowOf);
    // Rows that came in as this file was read, and were gone by it: its key stands there on a row that is kept now.
    const notGone = state
      .rows(
        sql`SELECT r.* FROM ${ROW} r JOIN ${SAY} s ON s.row = r.n AND s.file = ${file} AND s.did = 'gone' WHERE r.data = ${data} AND r.into_row IS NULL AND r.frozen = 0 AND r.known IN (SELECT json_extract(keep, '$.known') FROM ${PUT_BY} WHERE reading = ${reading} AND file_no = ${fileNo} AND json_extract(keep, '$.row') IS NULL)`,
      )
      .map(rowOf);
    const ready = await readied(state, [...versionsOf, ...notGone], [data]);
    const held = new Map<string, RowRow>(versionsOf.map((row) => [row.row, row]));
    const done = state.transact(ctx, (tx): Outcome<C.RowsKeptNow | null, C.ComparedStale> => {
      stillOurs(state, run);
      // The document was expunged since it was filed, and what was put by went with it.
      if (meantAt(state, reading, fileNo) === null) return refuse("compared_stale");
      if (markOf(state, register, part) !== mark) return accept(null);
      const at = state.instant();
      const { before, after, changed } = takePlace(state, tx, register, part, file);
      if (changed.length > 0) displace(state, tx, { register, part, data, before, changed, done: [...held.keys()] });
      judgeLesserOnce(state, tx, file, before, after);
      const [made] = runIn(
        tx,
        sql`INSERT INTO ${KEPT_FILE} (reading, file_no, register, part, file, document, stands, columns, left_out, lines, sha256, added, changed, behind, passed_over, at) VALUES (${reading}, ${fileNo}, ${register}, ${part}, ${file}, ${document}, 'waits', ${jsonOf(meant.columns)}, ${jsonOf(meant.observed.dropped)}, 1, ${meant.sha256}, 0, 0, 0, ${meant.passedOver}, ${at}) RETURNING n`,
      );
      const kept = Number(made?.n);
      const described = describedAs(state, tx, register);
      const m: Moving = { state, tx, ctx, register, at, source: true, ready, modified: new Set() };
      for (const row of notGone) {
        const finding = { file, did: "not_found", text: null, isOpen: true } as const;
        restate(m, row, { before, after, changed, finding, isNew: true });
      }
      const counts = { added: 0, changed: 0, behind: 0 };
      for (let line = 0; ; ) {
        const page = runIn(
          tx,
          sql`SELECT line, keep FROM ${PUT_BY} WHERE reading = ${reading} AND file_no = ${fileNo} AND line > ${line} ORDER BY line LIMIT ${AT_A_TIME}`,
        );
        if (page.length === 0) break;
        const rows = page.map((row) => ({ line: Number(row.line), ...parsed<PutBy>(row.keep) }));
        const frozen = barredNow(state, tx, register, part, rows);
        for (const one of rows) {
          line = one.line;
          const { stated, written, view, places } = one.compared;
          const [text] = runIn(
            tx,
            sql`INSERT INTO ${TEXT} (kept, line, begins, bytes, file, file_line, reading, at, described, stated, written, view, places, entry, nth) VALUES (${kept}, ${line}, ${one.begins}, ${one.bytes}, ${file}, ${one.fileLine}, ${reading}, ${at}, ${described}, ${stated}, ${written}, ${view}, ${jsonOf(places)}, ${one.amends?.entry ?? null}, ${one.amends?.nth ?? null}) RETURNING n`,
          );
          const n = Number(text?.n);
          const did = holdOne(m, one, n, { file, data, before, after, changed, kept }, held, frozen.has(one));
          noteFound(tx, reading, did.did, did.row, did.before, n);
          counts[did.did] += 1;
        }
      }
      runIn(
        tx,
        sql`UPDATE ${KEPT_FILE} SET added = ${counts.added}, changed = ${counts.changed}, behind = ${counts.behind}, lines = (SELECT max(line) FROM ${TEXT} WHERE kept = ${kept}) WHERE n = ${kept}`,
      );
      // A reason another member gave of the file is theirs, so gathering can't file it as this one's.
      const why = reasonOf(state, meant);
      if (why?.isOwn === false) keepReasonBroughtIn(state.given.reviewing, tx, document, why.reason, why.by, why.at);
      noteKept(tx, reading, file, counts.added + counts.changed + counts.behind + meant.passedOver);
      forgetPutBy(tx, reading, fileNo);
      runIn(tx, sql`DELETE FROM ${MEANT} WHERE reading = ${reading} AND file_no = ${fileNo}`);
      noteChanged(tx, register, at);
      bump(tx, register, part);
      const answer: C.RowsKeptNow = { document, ...counts, passedOver: meant.passedOver };
      also(tx, answer);
      return accept(answer);
    });
    if (!done.ok) return done;
    if (done.value !== null) return accept(done.value);
  }
}
type Where = {
  readonly file: number;
  readonly data: number;
  readonly before: World;
  readonly after: World;
  readonly changed: readonly number[];
  readonly kept: number;
};
/** Holds one row of a file, as a version of one held or as a row of its own; `isFrozen` where a mark was made of it
 *  since it was put by, so that it is held as one kept in two files is. */
function holdOne(
  m: Moving,
  one: PutBy & { readonly line: number },
  text: number,
  { file, data, before, after, changed, kept }: Where,
  held: ReadonlyMap<string, RowRow>,
  isFrozen: boolean,
): { readonly did: "added" | "changed" | "behind"; readonly row: number; readonly before: number | null } {
  // `restate` compares by these alone, and asks where the text lies.
  m.ready.texts.set(text, {
    ...one.compared,
    n: text,
    kept,
    line: one.line,
    begins: one.begins,
    bytes: one.bytes,
    file,
    fileLine: one.fileLine,
    reading: "",
    at: m.at,
    described: 0,
    entry: null,
    nth: null,
  });
  const finding = { file, did: "reads", text, isOpen: true } as const;
  const was = one.row === null ? undefined : held.get(one.row);
  if (was !== undefined && !was.frozen && !isFrozen) {
    restate(m, was, { before, after, changed, finding, isNew: false });
    const [now] = runIn(m.tx, sql`SELECT shown FROM ${ROW} WHERE n = ${was.n}`);
    return { did: Number(now?.shown) === text ? "changed" : "behind", row: was.n, before: was.shown };
  }
  const row = newRow(m, data, one.known, m.at, isFrozen);
  if (one.behind !== null && !isFrozen) writeSay(m, row.n, { file: one.behind.file, did: one.behind.did, text: null });
  writeSay(m, row.n, { file, did: "reads", text });
  restate(m, row, { before, after, changed, finding: null, isNew: true });
  return { did: "added", row: row.n, before: null };
}
/** Rows a mark was made against since they were put by: they went with another file. */
function barredNow<T extends PutBy>(
  state: State,
  tx: Transaction,
  register: string,
  part: string,
  rows: readonly T[],
): ReadonlySet<T> {
  const secret = isBarring(state, register) ? barKey(state, register) : null;
  if (secret === null) return new Set();
  const bars = rows.map(({ known, compared, older }) =>
    barsOf(secret, part, known, compared.stated, older ?? undefined),
  );
  const stands = new Set(
    rowsIn(
      (statement) => runIn(tx, statement),
      bars.flat(),
      (list) => sql`SELECT bar FROM ${BAR} WHERE bar IN (SELECT value FROM json_each(${list}))`,
    ).map(({ bar }) => String(bar)),
  );
  return new Set(rows.filter((_, at) => (bars[at] as readonly string[]).some((bar) => stands.has(bar))));
}
/** A file by which nothing went until now is judged by those that every member may know as its first rows are held. */
const judgeLesserOnce = (state: State, tx: Transaction, file: number, before: World, after: World): void => {
  if (!before.has(file)) judgeLesser(state, tx, file, after);
};
/** The register as it is described now, once for all rows read while it is so. */
function describedAs(state: State, tx: Transaction, register: string): number {
  const { name, source, address } = there(
    describedNow(state.given.list, register as C.RegisterId),
    "the register",
  ).then;
  const [held] = runIn(
    tx,
    sql`SELECT n FROM ${DESCRIBED} WHERE register = ${register} AND name = ${name} AND source = ${source} AND address = ${address} LIMIT 1`,
  );
  const [made] =
    held === undefined
      ? runIn(
          tx,
          sql`INSERT INTO ${DESCRIBED} (register, name, source, address) VALUES (${register}, ${name}, ${source}, ${address}) RETURNING n`,
        )
      : [held];
  return Number(made?.n);
}

/** Whether a file kept or being kept has these bytes. */
const isNamedBy = (state: State, sha: string): boolean =>
  state.one(
    sql`SELECT 1 AS held FROM ${MEANT} WHERE sha256 = ${sha} UNION ALL SELECT 1 AS held FROM ${KEPT_FILE} WHERE sha256 = ${sha} OR searched = ${sha} LIMIT 1`,
  ) !== null;
/** Deletes derived files that nothing names, and has not in good time. */
export async function letGo(state: State, most: number): Promise<boolean> {
  const rows = state.rows(sql`SELECT sha256 FROM ${LET_GO} WHERE at <= ${state.instant()} LIMIT ${most}`);
  for (const { sha256 } of rows) {
    const sha = String(sha256) as Sha256Hex;
    const gone = isNamedBy(state, sha) ? accept(true) : await deleteFile(state.given.derived, sha);
    if (!gone.ok) return false;
    state.transact(null, (tx) => accept(runIn(tx, sql`DELETE FROM ${LET_GO} WHERE sha256 = ${sha}`).length));
  }
  return rows.length > 0;
}
