// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request.
//
// Which one place answers each fact, for the whole package:
//
//   who may read a project and act in it            `gate` of `slice/project-stances`, asked by `eyes.ts` alone
//   how a thing named stands to a call              `thingsSeen` there, asked by `eyes.ts` alone
//   what was done, by whom, when and why            the act as its bundle has it (`acts.ts`, `documents.ts`)
//   an act's place in the project's order           the act too; the table `act` is made from the acts
//   where a selection, a milestone, an account      worked out from its acts: `selection.ts`, `milestones.ts`,
//     or a claim stands                             `reports.ts` and `accounts.ts`; kept nowhere
//   whether anybody looked for a claim              the table of `claim-table.ts`
//   what words an act wrote                         `textsOf` of `acts.ts`; whether a text on something is shown, and
//                                                   whether it still stands, `words.ts`
//   whether words are shown, and why not            `Eyes.written`
//   what a search may know of a bundle              the bundle's own surface, made by `surface.ts` from the acts in
//                                                   the same commit, since a search is given the bundle alone
//   what a bundle's edges are                       `edges.ts`, made from the acts likewise
//   how a milestone and a reminder stand            the tables of `milestone-table.ts`
//   what moved under a bundle                       the record's own flag, read by `flags.ts`
//   who has joined, and since when                  authority's readers, asked at each reading
//   a member's own words that were checked          the tables `own` and `own_words`, read by `ownWords` alone; an
//                                                   expunging asks of an act of the caller's own, and nothing else
//                                                   opens them
//
// What goes through states:
//
//   a thing selected    in, by a change that adds it; out, by one that removes it, or that undoes the one that added
//                       it; and back. What was done last decides.
//   a milestone         set; set anew; an item taken off; taken off whole, from which nothing leads back
//                       (`milestone-table.ts` has how one that stands reads)
//   a reminder          none, set, due, ended (`milestone-table.ts`)
//   a report            kept, for good; corrected by others that name it
//   an interview, a     kept; withdrawn by its author, for good, and with it every claim quoted from it, in the same
//     note, a claim     commit
//   a claim, besides    as recalled, by its steps; found, by the last tie of what was found; as recalled again, by a
//                       tie of nothing
//   any words           kept; expunged, for good, whatever else becomes of what they are on
//   own words, checked  kept; expunged. No act withdraws or replaces them.
//   the record's flag   none; standing, with each thing that moved; each settled by a look that was shown it;
//                       cleared once every one was settled or can be told to nobody, or the question that the report
//                       it is on is on was purged, by that look or by `consumer.ts`

import { bounds, localDay } from "@civicsmith/found-civil-time";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import { type EdgeKind, onProject, type RecordHold } from "@civicsmith/kernel-record";
import {
  type Actor,
  type PackageStore,
  parseActor,
  projectStore,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { ActId } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import type { EdgeName } from "./edges.ts";
import { KEPT } from "./tables.ts";
import { must } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("project-journal"), "the package's own name as an actor");

export class State {
  readonly given: C.ProjectJournalStart;
  #kinds: Readonly<Record<EdgeName, EdgeKind>> | null = null;
  confidential: C.ConfidentialReader | null = null;
  checker: C.OwnWordsChecker | null = null;
  constructor(given: C.ProjectJournalStart) {
    this.given = given;
  }
  static of(handle: C.ProjectJournal | State): State {
    if (!(handle instanceof State))
      throw new TypeError("project-journal: the handle was not made by startProjectJournal");
    return handle;
  }
  /** The state behind the hold of `slice/projects`, which the handle is not. */
  static joining(hold: C.JournalForProjects): State {
    if (!(hold instanceof Joining))
      throw new TypeError("project-journal: the hold was not made by startProjectJournal");
    return hold.state;
  }

  /** The kinds of edge as the record registered them, kept as the package starts. */
  keepKinds(kinds: Readonly<Record<EdgeName, EdgeKind>>): void {
    this.#kinds = kinds;
  }
  kinds(): Readonly<Record<EdgeName, EdgeKind>> {
    if (this.#kinds === null) throw new TypeError("project-journal: its kinds of edge aren't registered");
    return this.#kinds;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** The zone in which the team's days are read: UTC while no profile in force names one. */
  zone(): string {
    const stated = this.given.jurisdiction().view.time_zone as { readonly value?: unknown } | undefined;
    return typeof stated?.value === "string" ? stated.value : "UTC";
  }
  /** The day it is for the team, which a milestone's and a reminder's are read against. */
  today(): string {
    return this.dayOf(this.given.clock.now());
  }
  /** The team's day at an instant given in milliseconds. */
  dayOf(at: number): string {
    const day = localDay(instantAt(at, "second"), this.zone());
    if (typeof day !== "string") throw new TypeError(`project-journal: the team's zone gives no day (${day.refused})`);
    return day;
  }
  store(project: Id<string>): PackageStore {
    return projectStore(this.given.store, project);
  }
  record(project: Id<string>): RecordHold {
    return onProject(this.given.record, project);
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(project: Id<string>, statement: Statement): readonly Row[] {
    return must(read(this.store(project), statement), "a statement");
  }
  /** Runs the work as one transaction in the project's scope, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(
    project: Id<string>,
    ctx: { readonly caller: Actor } | null,
    work: (tx: Transaction) => R,
  ): R {
    const attribution = { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF };
    return transact(this.store(project), attribution, work) as R;
  }
  /** The first instant of a day of the team's, and the first after it. */
  within(day: string): { readonly from: Instant; readonly until: Instant } {
    const { earliest, latest } = bounds({ value: day, precision: "day", zone: this.zone() }) as {
      readonly earliest?: string | null;
      readonly latest?: string | null;
    };
    if (typeof earliest !== "string" || typeof latest !== "string")
      throw new TypeError("project-journal: a day that was taken as real has no bounds");
    return { from: instantAt(Date.parse(earliest), "second"), until: instantAt(Date.parse(latest), "second") };
  }
  /** Something drawn at random, for an id that tells nothing. */
  drawn(prefix: string, bytes: number): string {
    const made = new Uint8Array(bytes);
    this.given.randomness.fill(made);
    return `${prefix}${[...made].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  }
  /** An act's id. Its first letters say which of a project's three packages keeps the act's words. */
  newAct(): ActId {
    return this.drawn("JA-", 16) as ActId;
  }
}

/** The hold of `slice/projects`. */
export class Joining {
  readonly state: State;
  constructor(state: State) {
    this.state = state;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");

/** The next place in the project's order of acts, taken in the transaction that writes the act. */
export function nextPlace(tx: Transaction, project: Id<string>): number {
  const [row] = runIn(tx, sql`SELECT value FROM ${KEPT} WHERE project = ${project} AND name = 'last'`);
  const n = (row === undefined ? 0 : Number(row.value)) + 1;
  runIn(
    tx,
    sql`INSERT INTO ${KEPT} (project, name, value) VALUES (${project}, 'last', ${String(n)}) ON CONFLICT (project, name) DO UPDATE SET value = excluded.value`,
  );
  return n;
}
