// The state, which the handle is, and the tables of what goes through states here. It holds nothing read from storage, so
// nothing outlives a request.
//
// An answer that a run works toward (`ANSWER`). Of one run one answer at most goes on.
//
// | From | What comes | To | With it |
// |---|---|---|---|
// | none | `beginRunWeb` | open | whatever the run had open before ends, as by `endRunWeb` |
// | open, ended | `beginRunWeb` again | as it was | nothing |
// | open | `endRunWeb` | ended | its showings and sendings go; whatever is told of it later is dropped, but that a search was made |
// | open, ended | `forgetRunWeb`, `forgetWebOf` | as it was | the words of its searches go, or are withheld until the hold is asked of them, and those of any told later that was made before go |
//
// An address in an open run (`SHOWN`, `SENT`). The one order of showings and sendings is kept by what is written: a
// showing of an address already sent is not written, so every showing held counts, and no row says when it came.
//
// | Held of it | It is shown | It is sent |
// |---|---|---|
// | nothing | shown | sent |
// | shown | shown by that too | shown, and sent: from here no showing adds anything |
// | sent, shown or not | as it was | as it was |
//
// How it then stands is `STANDS` and `MAY` of `shown.ts`; what a search came to, and the look of each, `CAME` and
// `LOOK_OF` of `searches.ts`. A look is owed (`OWED`) -> answered (`SEARCH.look`); words are held (`WORDS`) -> withheld,
// where a hold must yet be asked of them -> gone.
//
// | Fact | The one place that answers it |
// |---|---|
// | whether a run goes on, toward which answer and for whom | `openAnswer`; whether toward this one still, `stillOpen` |
// | how an address stands to a run, and what it may be used for | `judge` of `shown.ts` |
// | which addresses made from others an answer tried, and so how many | the marked rows of `SENT`, which `tryAddress` alone marks |
// | whether a document is confidential | `confidential` of `shown.ts`, asked anew each time |
// | whether the words of a search may be held | `ANSWER.words_gone`, asked by `keepSearch` of `searches.ts` |
// | whether an AI's own search was refused or failed in a run | its rows in `SEARCH` |
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import {
  type Actor,
  joinTransaction,
  parseActor,
  type Row,
  read,
  run as runStatement,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { ANSWER } from "./tables.ts";
import { must } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("run-web"), "the package's own name as an actor");

export class State {
  readonly given: C.RunWebStart;
  constructor(given: C.RunWebStart) {
    this.given = given;
  }
  static of(handle: C.RunWeb | State): State {
    if (!(handle instanceof State)) throw new TypeError("run-web: the handle was not made by startRunWeb");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  /** The caller's open transaction, through which this package writes its own tables in the same commit. */
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }
  /** Thirty-two hexadecimal characters drawn at random. */
  mark(): string {
    const bytes = new Uint8Array(16);
    this.given.randomness.fill(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] =>
  must(runStatement(tx, statement), "a statement");
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);

/** The answer a run works toward now, and the member it is for; `null` for a run that has ended or never began. */
export type OpenAnswer = {
  readonly run: RunId;
  readonly answer: number;
  readonly member: Actor | null;
  readonly over: Id<string> | null;
};
export function openAnswer(state: State, run: RunId): OpenAnswer | null {
  const [row] = state.rows(sql`SELECT * FROM ${ANSWER} WHERE run = ${run} AND is_open = 1`);
  if (row === undefined) return null;
  return {
    run,
    answer: Number(row.answer),
    member: textOrNull(row.member) as Actor | null,
    over: textOrNull(row.over) as Id<string> | null,
  };
}
/** The answer given, where its run still works toward it: what comes for one that has ended is dropped, though the run
 *  works toward another by then. */
export function stillOpen(state: State, { run, answer }: C.RunAnswer): OpenAnswer | null {
  const now = openAnswer(state, run);
  return now?.answer === answer ? now : null;
}

/** Which of these documents the call may see. */
export function documentsSeen(state: State, ctx: CallContext, documents: readonly string[]): ReadonlySet<string> {
  const each = [...new Set(documents)];
  if (each.length === 0) return new Set();
  const stand = thingsSeen(state.given.stances, ctx, each as unknown as readonly Id<string>[]);
  return new Set(each.filter((_, i) => stand[i] === "seen"));
}
