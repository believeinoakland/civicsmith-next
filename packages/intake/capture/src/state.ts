// The handle's state, what goes through states, and which one place answers each fact.
//
// **What goes through states.** Each move is made in one place; a move not listed is a defect.
//
// | What                  | State                    | Moves on                                                       | What is written, and put back |
// |-----------------------|--------------------------|----------------------------------------------------------------|-------------------------------|
// | a document            | not held                 | `collected` by a filing (`filing.ts`, `citing.ts`)             | its rows, together            |
// |                       | `collected`              | `verified` by `moveDocument`                                   | a row of `course`             |
// |                       | `verified`               | `retired` by `moveDocument`                                    | a row of `course`             |
// |                       | any of the three         | removed by `forgetCaptured`; a purge leaves nothing of it      | its arrivals' names in `gone_arrival`; what other documents have of it (below) |
// | its use, as told here | `out_since` an instant   | `null` as `useJudged` finds it in use                          | set as it is filed            |
// |                       | `out_since` `null`       | an instant as `useJudged` finds it out of use                  | another `useJudged` out of use changes nothing |
// | its sight             | open                     | limited by `limitDocuments`                                    | the record's; and a row of `holding` |
// |                       | limited                  | open by `openDocuments`                                        | the record's                  |
// | its holder            | whoever brought it in    | another by `passDocuments`, or as it is limited                | a row of `holding`            |
// | its source            | not looked at            | one of four by `recordSourceStatus`, and from each to any      | over the one before           |
// | a letter              | the first                | another, by a second sighting or `markUnprotected`, and by a mark of a paid result or its taking back | a row of `course` for the first two alone |
// | what an arrival has   | read from that document  | kept as it last was, by `forgetCaptured` of that document      | `letter`, `letter_by`, `lowered`, `unprotected`, `from_copy` of the arrival |
// |  of `from_document`   |                          | the same by a purge of it, and is then as it was at the filing |                               |
// | an arrival's address  | none                     | nothing                                                        |                               |
// |                       | whole                    | cut back by `cutArrivals`                                      | the row anew, `address_cut` 1, `said` empty |
// |                       | cut back                 | cut back further by `cutArrivals`                              | the same                      |
// | an arrival's name     | of an arrival held       | of one gone, by `forgetCaptured`; a purge takes either         | a row of `gone_arrival` for that of `arrival` |
// | a place in a feed     | none                     | the last position, at each change                              | over the one before           |
//
// **Which one place answers what.** Everything else here asks there.
//
// - whether a document is held here: a row of `document`; its state: the last of `released` and `retired` in `course`
//   (`stateOf`). The record's own state is what its gate judges by, and moves in the same transaction.
// - whom a document is limited to: the record's `wholeRestriction` (`limitOf`); who may see it: its `heldAndVisible`
//   (`seesDocument`); whether it is in use: `heldAndVisible` too.
// - who holds it: the last row of `holding` (`holderOf`). Who brought it in, for the register of homes: `brought_by`.
// - which documents hold these bytes: `document`, by its `capture`; which files a document names: `intake/captured-files`.
// - its letter: `gradeHeld` of `grade.ts`, from its arrivals, and nothing keeps it but as `course` dates it.
// - what is attested or owed: `intake/attestations`, asked at each reading.
// - how an arrival came: its row of `arrival`, written from what was observed by `observed.ts` alone.
// - its weighing: the last row of `course` that has one. What it was captured for: `purpose`.
// - how whole a page is: `intake/gathering`, through the slot after a filing.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, type MechanicalOperation, wholeRestriction } from "@civicsmith/kernel-record";
import {
  type Actor,
  joinTransaction,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { CHANGED, COURSE, DOCUMENT, DUE, HOLDING, LAST } from "./tables.ts";
import { must } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("capture"), "the package's own name as an actor");

export class State {
  readonly given: C.CaptureStart;
  /** The operation by which a document is filed where no member's own call files it. */
  readonly filing: MechanicalOperation;
  follows: C.FollowsFiling | null = null;
  paid: C.PaidReader | null = null;
  constructor(given: C.CaptureStart, filing: MechanicalOperation) {
    this.given = given;
    this.filing = filing;
  }
  static of(handle: C.Capturing | State): State {
    if (!(handle instanceof State)) throw new TypeError("capture: the handle was not made by startCapture");
    return handle;
  }
  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Joins a caller's open transaction, as this package's own. */
  join(tx: Transaction): Transaction {
    return joinTransaction(tx, this.given.store);
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
}

/** The hold for the three packages of the family: a value of its own, so that no handle passes for it. */
export class Hold {
  readonly state: State;
  constructor(state: State) {
    this.state = state;
  }
  static of(hold: C.CaptureHold | Hold): State {
    if (!(hold instanceof Hold)) throw new TypeError("capture: the hold was not made by captureHold");
    return hold.state;
  }
}
export const captureHold: typeof C.captureHold = (capturing) =>
  new Hold(State.of(capturing)) as object as C.CaptureHold;

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
/** The next number of a table that numbers its rows, or its feed. None is given twice. */
export function nextOf(tx: Transaction, list: TableDeclaration): number {
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${LAST} (list, last) VALUES (${list.name}, 1) ON CONFLICT (list) DO UPDATE SET last = last + 1 RETURNING last`,
  );
  return Number(row?.last);
}
/** Puts a document last in a feed. */
const last = (tx: Transaction, feed: TableDeclaration, document: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${feed} (document, position) VALUES (${document}, ${nextOf(tx, feed)}) ON CONFLICT (document) DO UPDATE SET position = excluded.position`,
  );
export const putChanged = (tx: Transaction, document: string): void => last(tx, CHANGED, document);
export const putDue = (tx: Transaction, document: string): void => last(tx, DUE, document);

// ---- a document as it stands ----

export const documentRow = (state: State, document: string): Row | null =>
  state.rows(sql`SELECT * FROM ${DOCUMENT} WHERE document = ${document}`)[0] ?? null;
/** Its row; one not held is the caller's to have seen to. */
export function heldRow(state: State, document: string): Row {
  const row = documentRow(state, document);
  if (row === null) throw new TypeError("capture: the document is not held");
  return row;
}
/** Whether the call may see a document that is held here. Asked of the record at every read, and never kept. */
export const seesDocument = (state: State, ctx: CallContext, document: string): boolean =>
  documentRow(state, document) !== null && heldAndVisible(state.given.record, ctx, document as Id<string>).ok;
/** Every project it is limited to, `null` for one that is open. */
export const limitOf = (state: State, document: string): readonly Id<string>[] | null =>
  wholeRestriction(state.given.record, document as Id<string>);
export function stateOf(state: State, document: string): C.InformationState {
  const [row] = state.rows(
    sql`SELECT did FROM ${COURSE} WHERE document = ${document} AND did IN ('released', 'retired') ORDER BY n DESC LIMIT 1`,
  );
  if (row === undefined) return "collected";
  return row.did === "released" ? "verified" : "retired";
}
/** Who holds it as last recorded, whether or not they are still on the team. */
export function heldBy(state: State, document: string): Actor | null {
  const [row] = state.rows(sql`SELECT holder FROM ${HOLDING} WHERE document = ${document} ORDER BY n DESC LIMIT 1`);
  return (row?.holder ?? null) as Actor | null;
}
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
/** The member who holds it now, `null` once they have left the team, or where that can't be told. */
export function holderOf(state: State, document: string): Actor | null {
  const holder = heldBy(state, document);
  return holder !== null && state.given.activeMember(holder) === true ? holder : null;
}
