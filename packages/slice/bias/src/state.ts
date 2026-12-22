// Bias' state, which its handle is: the store handle, the holds, the readers the composition root binds, the clock, and
// the slots higher packages fill at startup. It holds nothing read from storage, so nothing outlives a request.
import type { ContributeReader, PositionReader } from "@civicsmith/kernel-authority";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import type { EdgeKind, ProjectReader, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  type Clock,
  type PackageStore,
  parseActor,
  type Randomness,
  type Row,
  read,
  run,
  type Statement,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { WorkHold } from "@civicsmith/kernel-work";
import type { Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type {
  ActiveReader,
  BiasStart,
  MeasureSource,
  TeamDescriptionReader,
  WorkOrder,
  WorkProductSource,
} from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { must } from "./outcome.ts";

/** Who a write is attributed to that no call makes: one told by the owner of a work product that it finished. */
const ITSELF = must(parseActor("slice-bias"), "bias' own name as an actor");

export class BiasState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly projects: ProjectReader;
  readonly position: PositionReader;
  readonly active: ActiveReader;
  readonly contribute: ContributeReader;
  readonly jurisdiction: JurisdictionReader;
  readonly randomness: Randomness;
  readonly #clock: Clock;
  /** Whether bias has served a call: from then on its slots are closed. */
  served = false;
  /** The edge kind by which a set cites the documents its statements rest on. */
  cites: EdgeKind | null = null;
  readonly products = new Map<string, WorkProductSource>();
  readonly measures = new Map<string, MeasureSource>();
  order: WorkOrder | null = null;
  description: TeamDescriptionReader | null = null;

  constructor(given: BiasStart) {
    this.store = given.store;
    this.ops = given.ops;
    this.record = given.record;
    this.scheduler = given.scheduler;
    this.work = given.work;
    this.entities = given.entities;
    this.projects = given.projects;
    this.position = given.position;
    this.active = given.active;
    this.contribute = given.contribute;
    this.jurisdiction = given.jurisdiction;
    this.randomness = given.randomness;
    this.#clock = given.clock;
  }

  static of(value: unknown): BiasState {
    if (!(value instanceof BiasState)) throw new TypeError("bias: the handle was not made by startBias");
    return value;
  }

  /** The state of a handle a call is made through: from then on the slots are closed. */
  static serving(value: unknown): BiasState {
    return BiasState.of(value).serve();
  }

  serve(): BiasState {
    this.served = true;
    return this;
  }

  now(): Instant {
    return instantAt(this.#clock.now(), "millisecond");
  }

  /** The present's year in UTC, which a new id carries. */
  year(): number {
    return new Date(this.#clock.now()).getUTCFullYear();
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }

  /** The first row a read statement answers, or `null`. */
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction, attributed to the caller, or to bias itself where no call makes it; a refusal it
   *  returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    const actor: Actor = ctx?.caller ?? ITSELF;
    return transact(this.store, { producedBy: PRODUCED_BY, actor }, work) as R;
  }

  /** Runs work that refuses nothing as one transaction. */
  write<T>(ctx: CallContext | null, work: (tx: Transaction) => T): T {
    return must(
      this.transact(ctx, (tx): Outcome<T, never> => ({ ok: true, value: work(tx) })),
      "a transaction",
    );
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => rowsOf(run(tx, statement));

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`bias: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own session. */
// canon:kyqjd5 — No machine credential adopts
// canon:tm2t8x — The assistant works under the lens in force and adopts, resolves and writes nothing
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the call sees a project; the team's own (`null`) every call sees. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export const sees = (ctx: CallContext, project: Id<string> | string | null): boolean =>
  project === null ||
  ctx.sight.projects === "all" ||
  (ctx.sight.projects as readonly string[]).includes(project as string);

/** Why a caller's position does not let them act in a project. */
export type PositionRefused = "project_absent" | "not_a_participant" | "not_joined" | "not_an_owner";

/** Why the caller may not act in a project as one who joined it, or as its owner; `null` where they may. */
// canon:9vkpjy — Every act on a project checks the actor's own position
// canon:wvx380 — Revising a project's work needs a joined participant; adopting a bias set, an owner
export function positionRefused(
  state: BiasState,
  ctx: CallContext,
  project: string,
  needs: "joined" | "owner",
): PositionRefused | null {
  const held = state.position(ctx, project as Id<string>);
  if (held === null) return "project_absent";
  if (held === "uninvited") return "not_a_participant";
  if (held === "invited") return "not_joined";
  return needs === "owner" && held !== "owner" ? "not_an_owner" : null;
}
