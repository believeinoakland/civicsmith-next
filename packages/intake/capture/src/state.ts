// The handle's state, what goes through states, and which one place answers each fact.
//
// **What goes through states.** Each move is made in one place; a move not listed is a defect.
//
// | What                  | State                    | Moves on                                                       | What is written, and put back |
// |-----------------------|--------------------------|----------------------------------------------------------------|-------------------------------|
// | a document            | not held                 | `collected` by a filing (`filing.ts`, `citing.ts`)             | its rows, together            |
// |                       | `collected`              | `verified` by `moveDocument`                                   | a row of `course`             |
// |                       | `verified`               | `retired` by `moveDocument`                                    | a row of `course`             |
// |                       | any of the three         | removed by `forgetCaptured`; a purge leaves nothing of it      | its arrivals' names in `gone_arrival`, and its rows of `material`; what other documents have of it (below) |
// | its file              | the one that came        | a copy without a passage, by `replaceFile`                     | its digest and size, in `gave_way`; the copy's in `document` |
// |                       | a copy                   | another copy, by the same                                      | the copy's in `document`; of the one that goes nothing is kept, here or by provenance (`forgetFile`) |
// | the digest it came by | plain                    | a mark, by `coverCame`, for good                               | the mark in its place, here and by provenance |
// | its use, as told here | `out_since` an instant   | `null` as `useJudged` finds it in use                          | set as it is filed            |
// |                       | `out_since` `null`       | an instant as `useJudged` finds it out of use                  | another `useJudged` out of use changes nothing, nor does one by which it can't be told |
// | its sight             | open                     | limited by `limitDocuments`                                    | the record's; and a row of `holding` |
// |                       | limited                  | open by `openDocuments`                                        | the record's                  |
// | its holder            | whoever brought it in    | another by `passDocuments`, or as it is limited                | a row of `holding`            |
// | its source            | not looked at            | one of four by `recordSourceStatus`, and from each to any      | over the one before; since when, anew as it moves, or as a change names another version or none, or a call says it is anew; and who told which change (`SOURCE_TOLD`) |
// | a letter              | the first                | another, by a second sighting, its own or of an archive it was cut from (`below.ts`), or by `markUnprotected`; and by a mark of a paid result or its taking back | a row of `course` for the first two alone |
// | what an arrival has   | read from that document  | kept as it last was, by `forgetCaptured` of that document (`below.ts`) | `kept`, with the marks of then, `from_copy`, `public` of the arrival |
// |  of `from_document`   |                          | the same by a purge of it, and is then as that document last stood, and lowered by a mark of a paid result whenever that was made | the same, written at the filing and as an arrival of that document, or `markUnprotected`, changes it (`changing` of `below.ts`) |
// | a stranger's note     | none                     | here, as its arrival is filed                                  | a row of `note` and one of `noted` |
// |                       | here                     | not here, in a team's copy put back                            | the row of `noted` alone      |
// |                       | not here                 | here, as a part that holds it is opened (`locked.ts`)          | a row of `note`               |
// | an arrival's address  | none                     | nothing                                                        |                               |
// |                       | whole                    | cut back by `cutArrivals`                                      | the row anew, `address_cut` 1, `said` empty |
// |                       | cut back                 | cut back further by `cutArrivals`                              | the same                      |
// | where a cut file's    | whole, or none           | cut back by `cutArrivals`, and further                         | `root_address` of its arrival |
// |  archive came from    |                          |                                                                |                               |
// | an arrival's name     | of an arrival held       | of one gone, by `forgetCaptured`; a purge takes either         | a row of `gone_arrival` for that of `arrival` |
// | a place in a feed     | none                     | the last position, at each change                              | over the one before           |
//
// **Which one place answers what.** Everything else here asks there.
//
// - whether a document is held here: a row of `document`; its state: the last of `released` and `retired` in `course`
//   (`stateOf`). The record's own state is what its gate judges by, and moves in the same transaction.
// - whom a document is limited to: the record's `wholeRestriction` (`limitOf`); who may see it: its `heldAndVisible`
//   (`seesDocument`); whether it is in use: `heldAndVisible` too.
// - whose it is for a litigation hold: the record's every limit of it, and `material`, as `startCapture` registers.
// - who holds it: the last row of `holding` (`holderOf`). Who brought it in, for the register of homes: `brought_by`.
// - how it came, where its file gave way since: its row of `gave_way` (`captureCame` of `giving-way.ts`), by which
//   its arrivals' receipts and what is attested of it go; whether bytes are those that gave way: `hasGivenWay`.
// - which documents hold these bytes: `document`, by its `capture`; which files a document names: `intake/captured-files`.
// - its letter: `gradeHeld` of `grade.ts`, from its arrivals, and nothing keeps it but as `course` dates it.
// - what is attested or owed: `intake/attestations`, asked at each reading.
// - how an arrival came: its row of `arrival`, written from what was observed by `observed.ts` alone. Whether a document
//   is public, so that it can't be limited: `isPublic` of `holding.ts`, from its arrivals and those of what it came of.
// - what it is called and its address: `calledBy` of `facts.ts`, from its arrivals. Who captured it, and for whom:
//   `captorOf` of `brought.ts`, from the first of them. From which documents its bytes came, at any depth and
//   whether or not an arrival says so: `above`, written by `putAbove` of `below.ts` alone.
// - which other documents are the same file: `capture` of `document` (`tiesOf` of `ways.ts`).
// - whether a file of its own is in use, where no call asks: the reader that `intake/captured-files` holds.
// - which arrivals a call is told of: `kernel/provenance`, by whether it shows their receipt (`isReceiptSeen` of `grade.ts`);
//   and which bettered letters: `isSightingTold`, by those.
// - in how many archives a file lies: `depth` of its arrivals, as the chain of each receipt was built (`depthOf` of
//   `filing.ts`), and never what holds the file now.
// - what order a position shown to a member stands for: `placeRead`, one numbering for every list here.
// - its weighing: the last row of `course` that has one. What it was captured for: `purpose`.
// - how whole a page is: `intake/gathering`, through the slot after a filing.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  heldAndVisible,
  type MechanicalOperation,
  positionRead,
  positionShown,
  wholeRestriction,
} from "@civicsmith/kernel-record";
import {
  type Actor,
  joinTransaction,
  type PackageName,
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
import { ARRIVAL, CHANGED, COURSE, DOCUMENT, DUE, HOLDING, LAST, MATERIAL, PURPOSE } from "./tables.ts";
import { must } from "./values.ts";

/** Who a write is attributed to that no call makes. */
export const ITSELF = must(parseActor("capture"), "the package's own name as an actor");

export class State {
  readonly given: C.CaptureStart;
  /** The operation by which a document is filed where no member's own call files it. */
  readonly filing: MechanicalOperation;
  /** The operation by which an edge of a document is written or withdrawn as no member's act. */
  readonly linking: MechanicalOperation;
  /** What arms the alarm for the consumers of each package of the family (`registerWake`). */
  readonly wakes = new Map<PackageName, () => Promise<void>>();
  follows: C.FollowsFiling | null = null;
  paid: C.PaidReader | null = null;
  constructor(given: C.CaptureStart, filing: MechanicalOperation, linking: MechanicalOperation) {
    this.given = given;
    this.filing = filing;
    this.linking = linking;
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
/** The last number given to the rows of a table. */
export const lastOf = (state: State, list: TableDeclaration): number =>
  Number(state.rows(sql`SELECT last FROM ${LAST} WHERE list = ${list.name}`)[0]?.last ?? 0);
/** Puts a document last in a feed. */
const last = (tx: Transaction, feed: TableDeclaration, document: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${feed} (document, position) VALUES (${document}, ${nextOf(tx, feed)}) ON CONFLICT (document) DO UPDATE SET position = excluded.position`,
  );
export const putChanged = (tx: Transaction, document: string): void => last(tx, CHANGED, document);
export const putDue = (tx: Transaction, document: string): void => last(tx, DUE, document);

/** What another package's own act writes here is never the act of a member who is away. */
export function notAway(ctx: CallContext): void {
  if (ctx.away) throw new TypeError("capture: something was stated of a document for a member who is away");
}

// ---- positions a member is shown ----

/** The lists that are read by page, each a place in the one numbering the record hides for this package, so that a
 *  position of one is none of another. */
const LISTS = ["observations", "brought", "limited"] as const;
export type List = (typeof LISTS)[number];
// canon:dcw5xt — An id carries no count and is never issued again
// canon:m3nb22 — A count is a disclosure
export function placeShown(state: State, list: List, n: number): string {
  const shown = positionShown(state.given.record, n * LISTS.length + LISTS.indexOf(list));
  if (shown === null) throw new TypeError("capture: a list has a row and the record no change");
  return String(shown);
}
/** The number a position stands for in its list, `null` for what is no position of it. Whether a row ever had that
 *  number is its reader's to judge. */
export function placeRead(state: State, list: List, position: string): number | null {
  if (!/^(0|[1-9]\d{0,15})$/.test(position) || !Number.isSafeInteger(Number(position))) return null;
  const order = positionRead(state.given.record, Number(position));
  if (order === null || order % LISTS.length !== LISTS.indexOf(list)) return null;
  return (order - (order % LISTS.length)) / LISTS.length;
}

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
/** The projects whose confidential material it was captured from, by the document it came from (`MATERIAL`). */
export const materialOf = (state: State, document: string): readonly Id<string>[] =>
  state
    .rows(sql`SELECT project FROM ${MATERIAL} WHERE document = ${document}`)
    .map((row) => String(row.project) as Id<string>);
export function stateOf(state: State, document: string): C.InformationState {
  const [row] = state.rows(
    sql`SELECT did FROM ${COURSE} WHERE document = ${document} AND did IN ('released', 'retired') ORDER BY n DESC LIMIT 1`,
  );
  if (row === undefined) return "collected";
  return row.did === "released" ? "verified" : "retired";
}
/** The documents after a number that stand at a state, `null` for any, in the order they came in, by the same rule as
 *  `stateOf`; of those that a member captured or that were captured for them, for a project, or for a question. */
export function documentsAfter(
  state: State,
  after: number,
  at: C.InformationState | null,
  of: { readonly member?: string; readonly project?: string; readonly question?: string },
  most: number,
): readonly { readonly n: number; readonly document: C.InformationId }[] {
  const { member = null, project = null, question = null } = of;
  const did = at === null ? null : { collected: "none", verified: "released", retired: "retired" }[at];
  return state
    .rows(
      sql`SELECT d.n, d.document FROM ${DOCUMENT} d WHERE d.n > ${after}
        AND (${did} IS NULL OR ${did} = coalesce((SELECT c.did FROM ${COURSE} c WHERE c.document = d.document AND c.did IN ('released', 'retired') ORDER BY c.n DESC LIMIT 1), 'none'))
        AND (${member} IS NULL OR EXISTS (SELECT 1 FROM ${ARRIVAL} a WHERE a.document = d.document AND a.confirmed = 'first' AND (a.caller = ${member} OR (a.by_actor = ${member} AND a.came <> 'redacted'))))
        AND (${project} IS NULL OR EXISTS (SELECT 1 FROM ${PURPOSE} p WHERE p.document = d.document AND p.project = ${project}))
        AND (${question} IS NULL OR EXISTS (SELECT 1 FROM ${PURPOSE} p WHERE p.document = d.document AND p.question = ${question}))
        ORDER BY d.n LIMIT ${most}`,
    )
    .map((row) => ({ n: Number(row.n), document: String(row.document) as C.InformationId }));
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
