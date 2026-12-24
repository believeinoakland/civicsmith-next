// This package's state, which its handle is: what the composition root gave it, its edge kinds and the slots filled at
// startup; and a project's shelf, through which that project's rows and bundles are reached. It holds nothing read from
// storage, so nothing outlives a request.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type EdgeKind, type MechanicalOperation, onProject, type RecordHold } from "@civicsmith/kernel-record";
import {
  type Actor,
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
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { AT, CHANGED } from "./tables.ts";
import { idOf, textOrNull } from "./values.ts";

export type Edges = Readonly<Record<"draws_on" | "selects" | "measured_by" | "says_found" | "recounts", EdgeKind>>;

export class ProjectsState {
  readonly given: C.ProjectsStart;
  checker: C.OwnWordsChecker | null = null;
  evaluations: C.EvaluationReader | null = null;
  noneExists: C.NoneExistsReader | null = null;
  opened: C.OpenedReader | null = null;
  confidential: C.ConfidentialReader | null = null;
  #edges: Edges | null = null;
  #forgetting: MechanicalOperation | null = null;

  constructor(given: C.ProjectsStart) {
    this.given = given;
  }

  static of(value: C.Projects): ProjectsState {
    const given: object = value;
    if (!(given instanceof ProjectsState)) throw new TypeError("projects: the handle was not made by startProjects");
    return given;
  }

  get edges(): Edges {
    if (this.#edges === null) throw new TypeError("projects: its kinds of edge were never registered");
    return this.#edges;
  }
  /** The one write to a bundle that no member makes: it says that words of it are gone. */
  get forgetting(): MechanicalOperation {
    if (this.#forgetting === null) throw new TypeError("projects: its mechanical operation was never declared");
    return this.#forgetting;
  }
  registered(edges: Edges, forgetting: MechanicalOperation): void {
    this.#edges = edges;
    this.#forgetting = forgetting;
  }

  /** The present, in milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }
  instant(): Instant {
    return instantAt(this.now(), "millisecond");
  }

  /** So many random bytes as lower-case hexadecimal. */
  draw(bytes: number): string {
    const drawn = new Uint8Array(bytes);
    this.given.randomness.fill(drawn);
    return [...drawn].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  /** The id of an act about to be made. */
  newAct(): C.ActId {
    return `act-${this.draw(16)}` as C.ActId;
  }

  shelf(project: Id<string>): Shelf {
    return new Shelf(this, project);
  }
}

/** One project's rows and bundles. Its store handle may reach other projects' too, so every statement names the
 *  project. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
export class Shelf {
  readonly state: ProjectsState;
  readonly project: Id<string>;
  readonly store: PackageStore;
  readonly record: RecordHold;

  constructor(state: ProjectsState, project: Id<string>) {
    this.state = state;
    this.project = project;
    this.store = projectStore(state.given.store, project);
    this.record = onProject(state.given.record, project);
  }

  /** The context this package reads its own bundles under, once it has judged itself who is asking. */
  get whole(): CallContext {
    return this.state.given.whole();
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction, attributed to the actor; a refusal it returns undoes it. */
  transact<T, C extends string, D extends object = object>(
    actor: Actor,
    work: (tx: Transaction) => Outcome<T, C, D>,
  ): Outcome<T, C, D> {
    return transact(this.store, { producedBy: PRODUCED_BY, actor }, work) as Outcome<T, C, D>;
  }
  /** Runs work that refuses nothing as one transaction. */
  write<T>(actor: Actor, work: (tx: Transaction) => T): T {
    return must(
      this.transact(actor, (tx): Outcome<T, never> => ({ ok: true, value: work(tx) })),
      "a transaction",
    );
  }

  /** What a consumer keeps under a name, or `null`. */
  at(name: string): string | null {
    return textOrNull(this.row(sql`SELECT value FROM ${AT} WHERE project = ${this.project} AND name = ${name}`)?.value);
  }
  atNumber(name: string): number | null {
    const held = this.at(name);
    return held === null ? null : Number(held);
  }
  setAt(tx: Transaction, name: string, value: string | number | null): void {
    if (value === null) runIn(tx, sql`DELETE FROM ${AT} WHERE project = ${this.project} AND name = ${name}`);
    else
      runIn(
        tx,
        sql`INSERT INTO ${AT} (project, name, value) VALUES (${this.project}, ${name}, ${String(value)}) ON CONFLICT (project, name) DO UPDATE SET value = excluded.value`,
      );
  }

  /** Tells the feed that something was done, answering the position. */
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  tell(
    tx: Transaction,
    by: Actor,
    at: Instant,
    did: C.ProjectChanged["did"],
    about: { readonly question?: string | null; readonly act?: string | null } = {},
  ): number {
    const [last] = runIn(tx, sql`SELECT max(position) AS n FROM ${CHANGED} WHERE project = ${this.project}`);
    // Never below the clock, so that positions given before a copy was put back are not given again after.
    const position = Math.max(Number(last?.n ?? 0) + 1, this.state.now());
    runIn(
      tx,
      sql`INSERT INTO ${CHANGED} (project, position, did, question, act, by_actor, at) VALUES (${this.project}, ${position}, ${did}, ${about.question ?? null}, ${about.act ?? null}, ${by}, ${at})`,
    );
    return position;
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => rowsOf(run(tx, statement));

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`projects: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Every project held, for the team's own housekeeping. */
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
export const everyShelf = (state: ProjectsState): readonly Shelf[] =>
  state.given.everyProject().map((project) => state.shelf(idOf(project)));
