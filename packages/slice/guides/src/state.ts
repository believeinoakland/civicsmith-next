// Guides' state, which its handle is: what it is given at startup, the library, and the one slot. It holds nothing read
// from storage, so nothing outlives a request.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  append,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { Guides, GuidesStart, LibraryGuide, RulesCheck, RulesCheckRegistered } from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import type { Judges } from "./judge.ts";
import { accept, must, refuse } from "./outcome.ts";

/** This package, as the actor of what no member asked for. */
export const ITSELF = must(parseActor(PACKAGE_NAME), "guides as an actor");

export class GuidesState {
  readonly given: GuidesStart;
  readonly library: readonly LibraryGuide[];
  rules: RulesCheck | null = null;

  constructor(given: GuidesStart, library: readonly LibraryGuide[]) {
    this.given = given;
    this.library = library;
  }

  static of(value: Guides): GuidesState {
    const given: object = value;
    if (!(given instanceof GuidesState)) throw new TypeError("guides: the handle was not made by startGuides");
    return given;
  }

  /** What a guide's text is judged by now. */
  get judges(): Judges {
    return { actionKinds: this.given.actionKinds, rules: this.rules };
  }

  /** The present, to the millisecond. */
  now(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }

  /** A new position, which no one can guess and which says nothing. */
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  newPosition(): string {
    const bytes = new Uint8Array(16);
    this.given.randomness.fill(bytes);
    return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** Runs the work as one transaction in the meaning scope, attributed to the actor. An act judges its refusals and
   *  writes inside one, with nothing awaited between, so no other act comes between the two. */
  act<T, C extends string = never>(actor: Actor, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor }, work);
  }
}

// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export function registerRulesCheck(guides: Guides, check: RulesCheck): Outcome<true, RulesCheckRegistered> {
  const state = GuidesState.of(guides);
  if (state.rules !== null) return refuse("rules_check_registered");
  state.rules = check;
  return accept(true);
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

/** Adds a new row to an append-only table; that its key is held already is a defect here. */
export function add(tx: Transaction, table: TableDeclaration, row: Row): void {
  const added = append(tx, table, row);
  if (!added.ok || added.value !== "appended")
    throw new TypeError(`guides: a row of ${table.name} was not added (${added.ok ? added.value : added.code})`);
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`guides: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
