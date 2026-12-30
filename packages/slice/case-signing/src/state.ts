// The states of what this package keeps, as tables, and the handle over which its code runs. It holds nothing read from
// storage, so nothing outlives a request.
//
// Each fact is answered in one place, and everything else asks there:
//
//   | Fact | Answered by |
//   |---|---|
//   | who calls, and what of the project they are | `doorFor` of `door.ts` |
//   | where a signing stands, whether its edition is public included | `standsOf` of `signings.ts` |
//   | whether one that reads `publishing` may go on, by its hours and its owners' agreement | `whyOver` of `signings.ts` |
//   | what a caller is told of a signing | `shown` of `signings.ts` |
//   | what the key signs | `statementsOf` of `statements.ts`, from the text alone |
//   | when a case was signed, as the public is told it | `momentSigned` of `statements.ts` |
//   | whether a case may go out now | `road.ts`; what refuses it, and whether that is for good, `faults.ts` |
//   | where a file of a signing stands | `FILE_MOVES` below, through `moveFile` of `files.ts` |
//   | what is left to do of a signing | its row of `owing`, through `owe` and `settled` of `signings.ts` |
//   | by what something withheld is known again | `marks.ts` |
//   | what was judged of a project's thinking, and what its published cases withhold | `thinking.ts` |
//   | which askings stand | `askingsFor` of `asking.ts`; of one draft, `askedToSignRun` there |
//   | whether what is held to be linked is looked at | `dueNow` of `references.ts` |
//
// Where a signing stands is the contract's table (rule: where a signing stands). A file's states are `FILE_MOVES`. The
// other three things that have states:
//
//   A held reference (`reference`), one for each finding and question named:
//   | Stands | When | Leaves it by |
//   |---|---|---|
//   | held | written with the signing | `linked`; or its signing stops, and its row goes |
//   | linked | `linked_at` is written, once its own edition and one with the other question are public | nothing |
//
//   An asking (`asking`), at most one of a draft that stands:
//   | Stands | When | Leaves it by |
//   |---|---|---|
//   | asked | a member asked; nobody is told of it while the draft is set aside, which `slice/case-drafts` alone says | `ended` |
//   | ended | `ended_at` is written: it was taken back, a signing of the draft's case was recorded, or the draft was published | nothing; asking again is another |
//
//   A thing of a project's thinking (`judgment`, `covered`), by its last judgment:
//   | Stands | When | Leaves it by |
//   |---|---|---|
//   | `not_judged` | none was made; or it was made of another version; or it cleared the thing and `lapsed`, or what it covers leaves out something withheld by a published case of the project or by the case asked about | a judgment |
//   | `tells` | the last says so | a judgment; a newer version of the thing |
//   | `tells_of_none` | the last says so, and covers all that is withheld | a judgment; a newer version; an edition that withholds another source; a copy put back |
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  type PackageStore,
  parseActor,
  projectStore,
  type Row,
  read,
  run,
  type Statement,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { must } from "./values.ts";

/** Where a file of a signing stands (rule: a file carried). `owed_again` is owed of one that the public store may hold
 *  already, or may have held. */
export type FileState = "owed" | "owed_again" | "being_put" | "held" | "to_drop";
/** What moves a file: a carrier begins it; the store has it whole; the store lost it, or it is being destroyed there;
 *  its signing stopped; the edition is published; the store gave it up. */
export type FileEvent = "begun" | "stored" | "lost" | "stopped" | "published" | "dropped";
/** Each state, what moves it on and to what; `gone` is that its row goes. What isn't here can't happen. A file that a
 *  second call still had half put as the edition came out is dropped as one of a stopped signing is, for its upload. */
export const FILE_MOVES: Readonly<Record<FileState, Partial<Readonly<Record<FileEvent, FileState | "gone">>>>> = {
  owed: { begun: "being_put", stopped: "gone", published: "gone" },
  owed_again: { begun: "being_put", stopped: "to_drop", published: "gone" },
  being_put: { begun: "being_put", stored: "held", lost: "owed_again", stopped: "to_drop", published: "to_drop" },
  held: { stored: "held", lost: "owed_again", stopped: "to_drop", published: "gone" },
  to_drop: { dropped: "gone" },
};

/** Who a write is attributed to that no call makes. */
export const ITSELF: Actor = must(parseActor("case-signing"), "the package's own name as an actor");

export class State {
  readonly given: C.CaseSigningStart;
  requests: C.OpenRequestsReader | null = null;
  constructor(given: C.CaseSigningStart) {
    this.given = given;
  }
  static of(handle: C.CaseSigning | State): State {
    if (!(handle instanceof State)) throw new TypeError("case-signing: the handle was not made by startCaseSigning");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  store(project: Id<string>): PackageStore {
    return projectStore(this.given.store, project);
  }
  /** Rows a read of one project answers; a statement the store refuses is a defect here. */
  rows(project: Id<string>, statement: Statement): readonly Row[] {
    return must(read(this.store(project), statement), "a statement");
  }
  /** Runs the work as one transaction in the project's scope, attributed to the caller; a refusal undoes it. */
  transact<R extends Outcome<unknown, string, object>>(
    project: Id<string>,
    ctx: CallContext | null,
    work: (tx: Transaction) => R,
  ): R {
    const attribution = { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF };
    return transact(this.store(project), attribution, work) as R;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
