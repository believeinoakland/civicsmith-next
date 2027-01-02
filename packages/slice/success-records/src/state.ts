// The state, which the handle is: what the composition root gave, and the one slot filled at startup. It holds nothing
// read from storage, so nothing outlives a request. And the tables of what goes through states here, each once.
//
// | Thing | It is | Moved by | Comes to |
// |---|---|---|---|
// | a success | stands | another recorded in its place | replaced, for good |
// | an outcome carried | waits | `withdrawCarried` | withdrawn |
// | | waits, or was withdrawn | an edition that states it | published, at that edition |
// | | is published | an edition that states it, told again | no change |
// | a text | held | `expungeFromSuccessRecords` | expunged, for good: its row in `written` stays |
// | the slot of the team's own acts | empty | `registerOwnActs` | filled |
//
// Which one place answers each fact; everything else asks there:
//
// | Fact | Holder |
// |---|---|
// | may this call read a project's records, and act there | `readsProject`, `mayAct` (`eyes.ts`), over `gate` |
// | may it see what a record names, and is something withheld | `Showing` (`eyes.ts`) |
// | was a success replaced | `replacedBy` (`successes.ts`), by the one whose row names it |
// | whose words, and are they gone | `writtenIn` (`words.ts`) |
// | which answer has a question for a project | `answerNow` (`own-acts.ts`) |
// | does what is given show anything but the team's own acts | `ownActsOf`, which waits, then `showsOtherwise` |
// | what does a figure read, and did it move | `figureNow` of `slice/determinations` |
// | does an outcome hold; so does `carryOutcome` refuse it | `outcomeRefused` (`outcomes.ts`) |
// | where an outcome stands, and what moves it on | `OUTCOME_MOVES` below, by `moveOutcome` (`outcomes.ts`) |
// | what a success's document says | `documentOf` (`bundles.ts`), from the tables, never the other way |
// | what happened here, in what order | `tell` below, in the commit of what happened |
// | is a thing held, does it count in a project, is it kept from a call | `isHeld`, `countsIn`, `isKeptFrom` (`held.ts`) |
// | what a case is given, and in what form | `Answering` (`for-cases.ts`), over `Determining` and `determinationStated` (`stating.ts`) |
// | what it states of a rule, by which documents, and which it can't carry | `ruled` (`ruling.ts`), for `settles` and `read` alike; words as they travel, `Walk` (`walked.ts`) |
// | why it states no outcome of a rule | `whyUnstated` (`unstated.ts`) |
// | what it says of an act, and whether anything held shows that act | `actTold`, `actShownBy` (`act-told.ts`) |
// | what shows an outcome still, and was it only that which ended it | `outcomeShownBy`, `isShownNoMore` (`outcomes.ts`) |
// | what showed an outcome as it was carried | `showedBy` (`showed.ts`) |
// | what an earlier edition read of a rule | `Editions` (`earlier.ts`) |
// | which determinations and outcomes are the case's, for `read` and `offices` alike | `onFindings`, `carriedAs` (`for-cases.ts`) |
// | does the team stand by what an edition says: of a rule; of what came of it | `rulesOver` (`rules-over.ts`); `outcomesOver` (`over.ts`) |
// | whether any of that moved since | `movedSince` (`moved.ts`) |
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { PositionMalformed } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./package.ts";
import { FEED, KEPT } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Where an outcome carried stands, and what each move makes of it: `null` where there is no such move, and the same
 *  state where nothing changes. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const OUTCOME_MOVES = {
  waits: { withdrawn: "withdrawn", stated: "published" },
  withdrawn: { withdrawn: null, stated: "published" },
  published: { withdrawn: null, stated: "published" },
} as const;
export type OutcomeState = keyof typeof OUTCOME_MOVES;

/** What the feed tells. */
export const HAPPENED = [
  "success_made",
  "success_replaced",
  "carried",
  "withdrawn",
  "published",
  "success_expunged",
  "carried_expunged",
] as const;
export type Happened = (typeof HAPPENED)[number];

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("success-records"), "the package's own name as an actor");

export class State {
  readonly given: C.SuccessRecordsStart;
  ownActs: C.OwnActsReader | null = null;
  /** The document a creation of this package's own is about to hand the record, for the check that only its acts write
   *  one; set and cleared within one step that waits for nothing. */
  writing: string | null = null;
  /** The call it answers now, `null` for none, by which what that call worked out is found again (`once.ts`). */
  readonly within: CallContext | null;
  constructor(given: C.SuccessRecordsStart, within: CallContext | null = null) {
    this.given = given;
    this.within = within;
  }
  /** The same, while it answers a call what a case is given; it writes nothing. */
  during(within: CallContext): State {
    const its = new State(this.given, within);
    its.ownActs = this.ownActs;
    return its;
  }
  static of(handle: C.Successes | State): State {
    const held: object = handle;
    if (!(held instanceof State))
      throw new TypeError("success-records: the handle was not made by startSuccessRecords");
    return held;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    const actor: Actor = ctx?.caller ?? ITSELF;
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor }, work) as R;
  }
  /** Something nobody can guess, of which nothing can be told. */
  drawn(): string {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes);
  }
  /** The secret of this copy, drawn where none is held: at the start, and in a copy put back. */
  secret(): string {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = 'secret'`);
    if (row !== undefined) return String(row.value);
    const made = this.drawn();
    this.transact(null, (tx) => accept(runIn(tx, sql`INSERT INTO ${KEPT} (name, value) VALUES ('secret', ${made})`)));
    return made;
  }
  /** A digest that nobody without the secret can make again, or learn anything of what is under it by trying. */
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  sealed(...parts: readonly string[]): string {
    return sha256([this.secret(), ...parts].join("\n"));
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");

/** The next place in a feed, made of the clock, so that a copy put back, where no feed is, goes on past the last one
 *  given. */
export const placeAfter = (state: State, last: unknown): number =>
  Math.max(state.given.clock.now(), Number(last ?? 0) + 1);

/** Tells the feed what happened, in the commit in which it did. */
export function tell(
  state: State,
  tx: Transaction,
  did: Happened,
  of: { readonly project: string; readonly what: string; readonly case: string | null },
): void {
  const [last] = runIn(tx, sql`SELECT max(position) AS position FROM ${FEED}`);
  const position = placeAfter(state, last?.position);
  runIn(
    tx,
    sql`INSERT INTO ${FEED} (position, did, project, what, case_id, at) VALUES (${position}, ${did}, ${of.project}, ${of.what}, ${of.case}, ${state.instant()})`,
  );
}

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed over. */
const crossed = (secret: string, mark: string, n: number): number =>
  Number(BigInt(n) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 12)}`));
export function positionAt(state: State, list: string, n: number): string {
  const mark = sha256(`${state.secret()}\n${list}\n${n}`).slice(0, 16);
  return `${mark}${crossed(state.secret(), mark, n).toString(16).padStart(12, "0")}`;
}
export function orderAfter(state: State, list: string, position: string | null): Outcome<number, PositionMalformed> {
  if (position === null) return accept(Number.MAX_SAFE_INTEGER);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}

export const idOf = (value: unknown): Id<string> => String(value) as Id<string>;
