// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request.
import { type Id, type Instant, instantAt, type Outcome, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import {
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { NOTE_ID, PRODUCED_BY } from "./declare.ts";
import { KEPT, NOTE, WORDS } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("template"), "the package's own name as an actor");

export class State {
  readonly given: C.NotesStart;
  use: C.NoteUseReader | null = null;
  constructor(given: C.NotesStart) {
    this.given = given;
  }
  static of(handle: C.Notes | State): State {
    if (!(handle instanceof State)) throw new TypeError("notes: the handle was not made by startNotes");
    return handle;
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
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first start, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    const made = sha256(bytes);
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

// ---- who may do what, and see what ----

/** Why a call may not make a member's act: ops admit the class, and the package judges the session and the capability. */
export function actRefused(state: State, ctx: CallContext): C.NotASession | C.CapabilityMissing | null {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}
/** Whether the call sees a document: held, and in its sight. Asked of the record at every read, and never kept. */
export const seesDocument = (state: State, ctx: CallContext, document: string): boolean =>
  heldAndVisible(state.given.record, ctx, document as Id<string>).ok;
const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);

export type Held = C.Note & { readonly n: number };
/** The only way to a note for a call: one it may not see is not there for it. */
export function noteSeen(state: State, ctx: CallContext, asked: string): Held | null {
  const id = parseId(NOTE_ID, asked);
  if (!id.ok) return null;
  const [row] = state.rows(
    sql`SELECT a.*, w.words FROM ${NOTE} a LEFT JOIN ${WORDS} w ON w.note = a.note WHERE a.note = ${id.value}`,
  );
  return row === undefined ? null : seen(state, ctx, row);
}
export function seen(state: State, ctx: CallContext, row: Row): Held | null {
  const orNull = (value: unknown) => (value === null || value === undefined ? null : String(value));
  const held = {
    n: Number(row.n),
    note: String(row.note),
    document: String(row.document),
    project: orNull(row.project),
    words: orNull(row.words),
    by: String(row.by_actor),
    at: String(row.at),
    state: String(row.state),
    question: orNull(row.question),
  } as unknown as Held;
  if (held.project !== null && !seesProject(ctx, held.project)) return null;
  return seesDocument(state, ctx, held.document) ? held : null;
}
export const shown = ({ n: _, ...note }: Held): C.Note => note;

/** Why a member may not work in a project they name. An act asks for the position, never for the sight. */
export function projectRefused(state: State, ctx: CallContext, project: string | null): C.ProjectRefused | null {
  if (project === null) return null;
  const position = state.given.position(ctx, project as Id<string>);
  if (position === null) return "project_absent";
  return position === "joined" || position === "owner" ? null : "not_joined";
}

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed over. */
const crossed = (secret: string, mark: string, n: number): number =>
  Number(BigInt(n) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 12)}`));
export function positionAt(state: State, list: string, n: number): string {
  const mark = sha256(`${state.secret()}\n${list}\n${n}`).slice(0, 16);
  return `${mark}${crossed(state.secret(), mark, n).toString(16).padStart(12, "0")}`;
}
export function orderAfter(
  state: State,
  list: string,
  position: string | null,
  start: number,
): Outcome<number, C.PositionMalformed> {
  if (position === null) return accept(start);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}
