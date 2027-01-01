// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request.
//
// Which one place answers each fact, for the whole package:
//
//   who may read a project, and who may act in it          `gate`, by the table GATE (`gate.ts`)
//   how a thing named stands to a call                     `thingsSeen`; whether everybody sees it, `openToAll` (`seen.ts`)
//   how far a case opened a project, what tells of a source `openedOf`, `tellsOfSource` (`gate.ts`)
//   whether the project is open                            `lifeOf` (`gate.ts`), by the slot of `slice/projects`
//   what an act wrote                                      its file, by `actKept` (`documents.ts`)
//   in what order acts were done, and where each is        the table ACT
//   what becomes of a stance, and what an act is refused by the table STANCE (`stance-table.ts`)
//   where a stance stands                                  `stanceFrom` (`stance-table.ts`), from the acts of its document
//   what the bar is, and the last act on it                `barFrom` (`bar.ts`), likewise
//   which words an act wrote, and whether they are shown   `textsOf`, `written` (`words.ts`)
//   when a cascade that was replayed had been set off      the table REPLAYED, by `keepReplayed` (`flag-events.ts`)
//   what stands under a flag, and who is told of each      `flagEventsSeen` (`flag-events.ts`), by `isFlagEventTold`
//   whether a call is told of a look at a flag             `flagLookSeen` (`flag-events.ts`), by what the look settled
//   what of it is still to look at, and when it is done    `flagOnStance` (`flags.ts`), by `settledIn` (`stance-table.ts`)
//   whether a reader is told of a stance's question        `Reader.question` (`reader.ts`), by `thingsSeen`
//   whether a reader is told of a statement applied        `Reader.keeps` (`reader.ts`), by what its leg names
//   what a version named is now                            `standingOf` (`versions.ts`), asked of `slice/citing`
//   how the project reads a question                       `readingUnder` (`strength.ts`), over `Reader.chain`
//   what is to be looked at again, and a cause's name      `lookAgainAt` (`look-again.ts`)
//   how a drawing stands, and its number                   `drawingNow` (`drawings.ts`)
//   where a cause may stand                                the table NEEDS_LOOK (`needs-look.ts`), never whether one does
//
// What goes through states:
//
//   a stance            the table STANCE; the bundle's own state is what its last act left
//   the bar             declared, changed, withdrawn, declared again: one state, whose last act says which
//   words               written, then expunged, which nothing undoes. Withheld as a source's is no state but an answer
//   a flag              none; standing, with its events, each open until it is settled by name: by a member's look at
//                       the flag, or, where the stance stands concluded, by a `lookedAgain` or a `conclude`, of a member
//                       who was shown it; cleared by the one that leaves none open that anybody can be told of, or by
//                       `project-stances-moved` where that came of a purge (`clearUnseen`); set again by the next
//                       event
//   a drawing           told under a number (TOLD); to be told while the number worked out is higher
//   a cause to look at  worked out at each reading; settled by name, by the acts whose `settled` holds it; when the same
//                       thing moves again its name is another
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type EdgeKind, onProject, type RecordHold } from "@civicsmith/kernel-record";
import {
  type PackageStore,
  projectStore,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./ids.ts";
import { KEPT } from "./tables.ts";
import { must } from "./values.ts";

export class State {
  readonly given: C.ProjectStancesStart;
  opened: C.OpenedReader | null = null;
  life: C.LifeReader | null = null;
  /** The kind of a stance's edge to its question, once the record has registered it. */
  drawsOn: EdgeKind | null = null;
  constructor(given: C.ProjectStancesStart) {
    this.given = given;
  }
  static of(handle: C.ProjectStances | State): State {
    if (!(handle instanceof State))
      throw new TypeError("project-stances: the handle was not made by startProjectStances");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  record(project: Id<string>): RecordHold {
    return onProject(this.given.record, project);
  }
  store(project: Id<string>): PackageStore {
    return projectStore(this.given.store, project);
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(project: Id<string>, statement: Statement): readonly Row[] {
    return must(read(this.store(project), statement), "a statement");
  }
  /** Runs the work as one transaction in the project's scope, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(
    ctx: CallContext,
    project: Id<string>,
    work: (tx: Transaction) => R,
  ): R {
    return transact(this.store(project), { producedBy: PRODUCED_BY, actor: ctx.caller }, work) as R;
  }
  kept(project: Id<string>, name: string): string | null {
    const [row] = this.rows(project, sql`SELECT value FROM ${KEPT} WHERE project = ${project} AND name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
}

/** The hold of `slice/projects`, which the composition root gives to that package alone. */
export class Joining {
  readonly state: State;
  constructor(state: State) {
    this.state = state;
  }
  static of(hold: C.StancesForProjects | Joining): State {
    if (!(hold instanceof Joining))
      throw new TypeError("project-stances: the hold was not made by startProjectStances");
    return hold.state;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, project: Id<string>, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (project, name, value) VALUES (${project}, ${name}, ${String(value)}) ON CONFLICT (project, name) DO UPDATE SET value = excluded.value`,
  );
/** Forgets a small thing kept of a project. */
export const forget = (tx: Transaction, project: Id<string>, name: string): void =>
  void runIn(tx, sql`DELETE FROM ${KEPT} WHERE project = ${project} AND name = ${name}`);
