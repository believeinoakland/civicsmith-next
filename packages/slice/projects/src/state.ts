// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request.
//
// Which one place answers each fact:
//
//   is the project open, and how was it closed        `lifeNow` (life.ts), by `lifeStands` (life-table.ts)
//   the last act on a thing, which the next names     `lastOn` (documents.ts)
//   the objective, the condition as they stand        `objectiveHeld`, `conditionHeld` (objective.ts)
//   when a need is the same, and its key              `keyed` (needs.ts)
//   which sources the work names                      `sourcesNamed` (sources.ts)
//   which instances a need on a flow reads            `flowRead` (flows.ts)
//   how an instance stands to a need, and why         `instancesRead` (instances.ts), its amount `amountRead` (amounts.ts)
//   how the condition stands, and what is missing     `conditionRead` (progress.ts), for reads, closings and consumers
//   whether the work is watched, by whom, since when  `watchHeld`; and as a reader is told it, `watchedShown` (watching.ts)
//   which steps are the project's, and what goes on   `stepsSeen`, `workNow` (work.ts)
//   the stage                                         `stageRead` (stage.ts)
//   may a call read, act, see a thing, read words     `eyesOf`, `actingIn`, `Eyes` (eyes.ts), by `gate` and `thingsSeen`
//   what the record's flag on the work tells a reader `workFlag`; the flags of all three packages `flagsShown` (flags.ts)
//   which texts an act has, and what is left of it    `textsOf`, `wordless` (texts.ts)
//   which words still stand                           `standing` (texts.ts), those on the life by `lifeSaid` (life-table.ts)
//   what went on under a litigation hold              the act that expunged it, by the feed (feed.ts)
//   the project this one was begun from               `begunFrom` (begin.ts)
//   one page of three packages, and its position      `joinedPage` (joined.ts)
//   what a project is about, for packages beneath     readers.ts
//   what members are told                             items.ts, by the functions of the page
//   where the project stands on a question            `stancesNow` of `slice/project-stances`
//   has it published                                  `slice/publication`
//   the bar                                           `slice/project-stances`
//
// What goes through states:
//
//   a life           the table of life-table.ts, with authority's own acts between
//   the watching     not watched; watched, from the first act that began it, by each act that fits it again; ended by
//                    `watchWork`, by a condition with no need left, or by the closing. The watches are stood up before
//                    it is noted, and stopped before the note is taken off
//   a start from     nothing written; under way, with the project it is from, noted first; done, noted last. While it
//   another          is under way only the same project goes on
//   a quiet spell    none; quiet since an instant, which is its name; set aside. A step or a wait begun ends it, and
//                    the next is another. A project in which no step was ever taken has none; a closed one is not told
//   a flag           set by the record, an event at a time; each event settled by name by a member who was shown it, or
//                    told to nobody any more; cleared once no other is left, by that look or by `project-moves`
//   words            as written; expunged, for good, in every version of the file
//
// The bundle's state is what was last written here of the life, closed or open, and is asked by nothing: it is the
// record's own account of the transitions that bound.
import { type Id, type Instant, instantAt, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type Answer, type CallContext, call, type Nature, type OffendingItems, type Op } from "@civicsmith/kernel-ops";
import { onProject, type RecordHold } from "@civicsmith/kernel-record";
import {
  type PackageStore,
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

/** Which kinds of answer a wrapped call can give beside its own: a call another package's op doesn't admit is a defect,
 *  since every package called is declared and every class given is one it admits. */
const ADMISSION: ReadonlySet<string> = new Set([
  ...["not_a_dependency", "op_unprovided", "assistant_fenced", "session_required", "class_refused"],
  ...["assistant_gate_unready", "password_required"],
]);

export class State {
  readonly given: C.ProjectsStart;
  evaluations: C.EvaluationReader | null = null;
  noneExists: C.NoneExistsReader | null = null;
  constructor(given: C.ProjectsStart) {
    this.given = given;
  }
  static of(handle: C.Projects | State): State {
    if (!(handle instanceof State)) throw new TypeError("projects: the handle was not made by startProjects");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** The scheduler's own context. The bundle is read by it, since a published case lets in a member whose sight doesn't
   *  hold the project; `Eyes` judges what of it is shown. */
  whole(): CallContext {
    return this.given.whole();
  }
  store(project: Id<string>): PackageStore {
    return projectStore(this.given.store, project);
  }
  record(project: Id<string>): RecordHold {
    return onProject(this.given.record, project);
  }
  /** Rows of one project; a statement the store refuses is a defect here. */
  rows(project: Id<string>, statement: Statement): readonly Row[] {
    return must(read(this.store(project), statement), "a statement");
  }
  /** Runs the work as one transaction in the project, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends { readonly ok: true; readonly value: unknown } | { readonly ok: false; readonly code: string }>(
    ctx: CallContext,
    project: Id<string>,
    work: (tx: Transaction) => R,
  ): R {
    const attributed = { producedBy: PRODUCED_BY, actor: ctx.caller };
    return transact(this.store(project), attributed, work as never) as unknown as R;
  }
  /** Calls an op of a package beneath, and answers its answer or one of its own refusals. */
  async ask<A, T extends JsonValue, K extends string, N extends Nature>(
    ctx: CallContext,
    op: Op<A, T, K, N>,
    args: A,
  ): Promise<Outcome<Answer<T, N>, K, OffendingItems>> {
    const answer = await call(this.given.ops, ctx, op, args);
    if (!answer.ok && ADMISSION.has(answer.code)) throw new TypeError(`projects: a call was refused (${answer.code})`);
    return answer as Outcome<Answer<T, N>, K, OffendingItems>;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
