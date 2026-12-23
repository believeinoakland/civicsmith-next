// The package's state, which its handle is: what it was given at the start, and reading and writing its tables. It holds
// nothing read from storage, so nothing outlives a request.
import type { ConnectionName } from "@civicsmith/fleet-keyholder";
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import { type Actor, parseActor, type Row, read, run, type Statement, sql, transact } from "@civicsmith/kernel-store";
import type { EngineId, WebSearch, WebSearchReach, WebSearchStart } from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { USUAL_ENGINE } from "./engines.ts";
import { accept, must } from "./outcome.ts";
import { ENGINE_KEY, ENGINE_TROUBLE, MEMBER_CHOICE, TEAM_CHOICE } from "./tables.ts";

/** Who a change is recorded under that no member made: what an engine said when it was asked. */
const MACHINE: Actor = must(parseActor("machine:slice-web-search"), "the machine's actor");

export type Trouble = "no_credit" | "key_refused" | "set_up_refused";
/** An engine's key as this package knows it: the name of its connection; how many times the giving of
 *  one was asked for; the last that began, by whom and when; and the one that gave the key in use. Givings are numbered
 *  from 1 for each connection, and 0 is none, so a connection with a number is one key and no other. */
export type EngineKey = {
  readonly engine: EngineId;
  readonly connection: ConnectionName;
  readonly asked: number;
  readonly begun: number;
  readonly begunBy: Actor | null;
  readonly begunMs: number;
  readonly held: number;
};

export class SearchState {
  readonly #start: WebSearchStart;
  /** How long an engine is waited for, in milliseconds. */
  readonly term: number;

  constructor(start: WebSearchStart, term: number) {
    this.#start = start;
    this.term = term;
  }

  static of(value: WebSearch): SearchState {
    const held: object = value;
    if (!(held instanceof SearchState)) throw new TypeError("web-search: the handle was not made by startWebSearch");
    return held;
  }

  get reach(): WebSearchReach {
    return this.#start.reach;
  }
  nowMs(): number {
    return this.#start.clock.now();
  }
  now(): Instant {
    return instantAt(this.nowMs(), "millisecond");
  }

  /** A connection's name, which stands in addresses, so it says nothing of what it is for. */
  drawConnection(): ConnectionName {
    const bytes = new Uint8Array(16);
    this.#start.randomness.fill(bytes);
    return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("") as ConnectionName;
  }

  #row(statement: Statement): Row | null {
    return rowsOf(read(this.#start.store, statement))[0] ?? null;
  }
  write(actor: Actor, ...statements: readonly Statement[]): void {
    must(
      transact(this.#start.store, { producedBy: PRODUCED_BY, actor }, (tx) => {
        for (const statement of statements) rowsOf(run(tx, statement));
        return accept(true);
      }),
      "a transaction",
    );
  }

  teamChoice(): EngineId | null {
    return (this.#row(sql`SELECT engine FROM ${TEAM_CHOICE}`)?.engine as EngineId | undefined) ?? null;
  }
  memberChoice(member: Actor): { readonly engine: EngineId | null; readonly at: Instant } | null {
    const row = this.#row(sql`SELECT engine, chosen_at FROM ${MEMBER_CHOICE} WHERE member = ${member}`);
    return row === null ? null : { engine: row.engine as EngineId | null, at: row.chosen_at as Instant };
  }
  /** The member's own choice goes first, then the team's, then the usual engine. */
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  serving(member: Actor | null): { readonly engine: EngineId; readonly chosenAt: Instant | null } {
    const own = member === null ? null : this.memberChoice(member);
    return { engine: own?.engine ?? this.teamChoice() ?? USUAL_ENGINE, chosenAt: own?.at ?? null };
  }

  key(where: { readonly engine: string } | { readonly connection: string }): EngineKey | null {
    const row = this.#row(
      "engine" in where
        ? sql`SELECT * FROM ${ENGINE_KEY} WHERE engine = ${where.engine}`
        : sql`SELECT * FROM ${ENGINE_KEY} WHERE connection = ${where.connection}`,
    );
    return row === null
      ? null
      : {
          engine: row.engine as EngineId,
          connection: row.connection as ConnectionName,
          asked: Number(row.asked),
          begun: Number(row.begun),
          begunBy: row.begun_by as Actor | null,
          begunMs: Number(row.begun_ms ?? 0),
          held: Number(row.held),
        };
  }

  trouble(engine: string): Trouble | null {
    return (
      (this.#row(sql`SELECT trouble FROM ${ENGINE_TROUBLE} WHERE engine = ${engine}`)?.trouble as
        | Trouble
        | undefined) ?? null
    );
  }
  /** Keeps what an engine said against being asked, or that it answered; nothing is written where that is no news. */
  noteTrouble(engine: string, trouble: Trouble | null): void {
    if (this.trouble(engine) === trouble) return;
    this.write(
      MACHINE,
      trouble === null
        ? sql`DELETE FROM ${ENGINE_TROUBLE} WHERE engine = ${engine}`
        : sql`INSERT INTO ${ENGINE_TROUBLE} (engine, trouble) VALUES (${engine}, ${trouble}) ON CONFLICT (engine) DO UPDATE SET trouble = excluded.trouble`,
    );
  }
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`web-search: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
