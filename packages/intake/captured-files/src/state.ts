// The state, which the handle is: what the composition root gave, and the reader of a file's use. It holds nothing read
// from storage, so nothing outlives a request. Beside it, a file's row and every change of its state, each made in one
// place, by the tables in `tables.ts`.
import type { FormatKey } from "@civicsmith/found-formats";
import { type Instant, instantAt, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { UseReader } from "@civicsmith/kernel-record";
import { parseActor, read, run, type Statement, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import type { What } from "./kinds.ts";
import { BEGUN, FILE, GIVEN, KEPT, LAST, LONG_AGO, NAMED, OUTSIDE, WORK } from "./tables.ts";
import { accept, DAY, must, type Row, textOrNull } from "./values.ts";

/** The name under which the last position given at the last firing is kept. */
export const FIRED = "position at the last firing";

/** Who a write is attributed to that no call makes. */
export const ITSELF = must(parseActor("captured-files"), "the package's own name as an actor");

export class State {
  readonly given: C.CapturedFilesStart;
  use: UseReader | null = null;
  constructor(given: C.CapturedFilesStart) {
    this.given = given;
  }
  static of(handle: C.FileKeeping): State {
    if (!((handle as object) instanceof State))
      throw new TypeError("captured files: the handle was not made by startCapturedFiles");
    return handle as unknown as State;
  }

  /** The present, so many milliseconds on. */
  instant(later = 0): Instant {
    return instantAt(this.given.clock.now() + later, "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction of this package's own. */
  write<T>(work: (tx: Transaction) => T): T {
    const done = transact(this.given.store, { producedBy: PRODUCED_BY, actor: ITSELF }, (tx) => accept(work(tx)));
    return must(done, "a transaction");
  }
  kept(name: string): string | null {
    return textOrNull(this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`)[0]?.value);
  }
  /** The last position given, 0 for none. */
  lastGiven(): number {
    return Number(this.rows(sql`SELECT position FROM ${LAST}`)[0]?.position ?? 0);
  }
  /** The last position given at the last firing. A file given since then wants a firing, whoever judges it. */
  lastFired(): number {
    return Number(this.kept(FIRED) ?? 0);
  }
}

/** The hold on the captured files: another thing than the handle, so that neither passes for the other. */
export class Hold {
  readonly state: State;
  constructor(state: State) {
    this.state = state;
  }
  static of(hold: C.FileHold): State {
    if (!((hold as object) instanceof Hold)) throw new TypeError("captured files: the hold was not made by fileHold");
    return (hold as unknown as Hold).state;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

/** The next of the numbers given here, none twice. */
export function nextNumber(tx: Transaction): number {
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES ('last number', '1') ON CONFLICT (name) DO UPDATE SET value = CAST(CAST(value AS INTEGER) + 1 AS TEXT) RETURNING value`,
  );
  return Number(row?.value);
}

// ---- a file's row ----

type FileState = "coming" | "making" | "unread" | "held" | "altered" | "going";
export type FileRow = C.FileKept & {
  readonly state: FileState;
  readonly turn: number;
  readonly readTo: number;
  readonly readHash: string | null;
  readonly soundFrom: number | null;
};
export type Facts = What & { readonly capture: Sha256Hex; readonly bytes: number };

export const fileRow = (row: Row): FileRow => ({
  capture: String(row.capture) as Sha256Hex,
  bytes: Number(row.bytes),
  kind: String(row.kind) as C.SizedKind,
  format: textOrNull(row.format) as FormatKey | null,
  state: String(row.state) as FileState,
  turn: Number(row.turn),
  readTo: Number(row.read_to),
  readHash: textOrNull(row.read_hash),
  soundFrom: row.sound_from === null ? null : Number(row.sound_from),
});
/** A file's row in whatever state, or `null`. */
export function fileOf(state: State, capture: string): FileRow | null {
  const [row] = state.rows(sql`SELECT * FROM ${FILE} WHERE capture = ${capture}`);
  return row === undefined ? null : fileRow(row);
}
export const isHeld = (file: FileRow | null): file is FileRow =>
  file !== null && (file.state === "held" || file.state === "unread" || file.state === "altered");
/** What a file held is, or `null`. */
export function knownOf(state: State, capture: string): C.FileKept | null {
  const file = fileOf(state, capture);
  return isHeld(file) ? { capture: file.capture, bytes: file.bytes, kind: file.kind, format: file.format } : null;
}

/** Writes the row of a file before its bytes are put, or as they are found to be there, with a day of its own, so that
 *  it isn't cleared meanwhile. One held already stays as it is, and has its day anew only once it is kept again
 *  (`keptAgain`): where the arrival is refused, nothing was kept. */
export function expect(state: State, tx: Transaction, facts: Facts, as: "coming" | "making"): void {
  const now = state.instant();
  runIn(
    tx,
    sql`INSERT INTO ${FILE} (capture, bytes, kind, format, state, since, kept_from, clear_at, turn) VALUES (${facts.capture}, ${facts.bytes}, ${facts.kind}, ${facts.format}, ${as}, ${now}, ${now}, ${state.instant(DAY)}, ${nextNumber(tx)}) ON CONFLICT (capture) DO UPDATE SET turn = CASE state WHEN 'going' THEN excluded.turn ELSE turn END, state = excluded.state, since = excluded.since, kept_from = excluded.kept_from, clear_at = excluded.clear_at WHERE state IN ('coming', 'going')`,
  );
  if (!isHeld(fileOf(state, facts.capture))) keptAgain(state, tx, facts.capture);
}
/** Has a file cleared at the next run whose bytes were to be put whole, and that is not held, the arrival being
 *  refused. Another that is putting them just then finds the row gone, and puts them again. */
export const notKept = (state: State, tx: Transaction, capture: string): void =>
  void runIn(tx, sql`UPDATE ${FILE} SET clear_at = ${state.instant()} WHERE capture = ${capture} AND state = 'coming'`);

/** Whether anything names a file. */
export const isNamed = (state: State, capture: string): boolean =>
  Number(
    state.rows(
      sql`SELECT EXISTS (SELECT 1 FROM ${NAMED} WHERE capture = ${capture}) OR EXISTS (SELECT 1 FROM ${WORK} WHERE capture = ${capture}) OR EXISTS (SELECT 1 FROM ${OUTSIDE} WHERE capture = ${capture}) AS named`,
    )[0]?.named,
  ) === 1;

/** Gives a file kept again its day anew. */
export function keptAgain(state: State, tx: Transaction, capture: string): void {
  const clearAt = isNamed(state, capture) ? null : state.instant(DAY);
  runIn(tx, sql`UPDATE ${FILE} SET kept_from = ${state.instant()}, clear_at = ${clearAt} WHERE capture = ${capture}`);
}
/** Notes when a file was let go by the last that named it, where nothing names it now. */
export const letGoNow = (state: State, tx: Transaction, capture: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${FILE} SET clear_at = ${state.instant()} WHERE capture = ${capture} AND clear_at = ${LONG_AGO}`,
  );

// ---- its bytes are there, or are not its own ----

/** Moves a file on as its bytes were put whole or read back (`held`), made of parts (`unread`), or found to be its
 *  digest's no longer (`altered`), and gives it to be judged where that says so. */
export function settle(state: State, tx: Transaction, file: FileRow, as: "held" | "unread" | "altered"): void {
  const { capture } = file;
  const now = state.instant();
  runIn(
    tx,
    sql`UPDATE ${FILE} SET state = ${as}, since = ${now}, read_to = 0, read_hash = NULL WHERE capture = ${capture}`,
  );
  runIn(tx, sql`UPDATE ${NAMED} SET checked = ${as} WHERE capture = ${capture}`);
  // What was given as not sound is given again once it is.
  if (file.state === "altered") giveAnew(tx, capture);
  if (as === "unread") return;
  runIn(tx, sql`UPDATE ${BEGUN} SET state = 'done', clear_at = ${now} WHERE whole = ${capture} AND state = 'made'`);
  const naming = state.rows(
    sql`SELECT document, named_as, min(at) AS first FROM ${NAMED} WHERE capture = ${capture} AND named_as <> 'entry' GROUP BY document, named_as ORDER BY first, document, named_as`,
  );
  for (const row of naming) give(state, tx, capture, String(row.document), String(row.named_as));
  runIn(
    tx,
    sql`UPDATE ${FILE} SET sound_from = ${as === "held" ? firstGiven(state, capture) : null} WHERE capture = ${capture}`,
  );
}

/** Lets a file be given anew once it is settled, its bytes being found or said to be altered. */
export const giveAnew = (tx: Transaction, capture: string): void =>
  void runIn(tx, sql`DELETE FROM ${GIVEN} WHERE capture = ${capture}`);
/** The last position at which a file was given, 0 for none. */
export const givenAt = (state: State, capture: string): number =>
  Number(state.rows(sql`SELECT max(position) AS last FROM ${GIVEN} WHERE capture = ${capture}`)[0]?.last ?? 0);

/** The first position at which a file was given that still stands, `null` for none. */
function firstGiven(state: State, capture: string): number | null {
  const first = state.rows(sql`SELECT min(position) AS first FROM ${GIVEN} WHERE capture = ${capture}`)[0]?.first;
  return first === null || first === undefined ? null : Number(first);
}

/** Gives a file to be judged as what one document names it, once. */
export function give(state: State, tx: Transaction, capture: string, document: string, as: string): void {
  const [given] = state.rows(
    sql`SELECT 1 FROM ${GIVEN} WHERE capture = ${capture} AND document = ${document} AND named_as = ${as}`,
  );
  if (given !== undefined) return;
  const [next] = runIn(
    tx,
    sql`INSERT INTO ${LAST} (feed, position) VALUES ('files', 1) ON CONFLICT (feed) DO UPDATE SET position = position + 1 RETURNING position`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${GIVEN} (position, capture, document, named_as) VALUES (${Number(next?.position)}, ${capture}, ${document}, ${as})`,
  );
}
