// The state, which the handle is: what the composition root gave, and the one reader registered since. It holds nothing
// read from storage, so nothing outlives a request. Whoever reads or writes names a project, and every row is that project's.
import { canonicalJson, type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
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
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT, MOVED } from "./tables.ts";
import { accept, asJson, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("case-evidence"), "the package's own name as an actor");

export class State {
  readonly given: C.CaseEvidenceStart;
  /** What determinations bring into a case, once the package that reads them has registered it. */
  ruleEvidence: C.RuleEvidenceReader | null = null;
  constructor(given: C.CaseEvidenceStart) {
    this.given = given;
  }
  static of(handle: C.Evidencing | State): State {
    if (!(handle instanceof State)) throw new TypeError("case-evidence: the handle was not made by startCaseEvidence");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  store(project: string): PackageStore {
    return projectStore(this.given.store, project as Id<string>);
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(project: string, statement: Statement): readonly Row[] {
    return must(read(this.store(project), statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(
    ctx: CallContext | null,
    project: string,
    work: (tx: Transaction) => R,
  ): R {
    return transact(this.store(project), { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  kept(project: string, name: string): string | null {
    const [row] = this.rows(project, sql`SELECT value FROM ${KEPT} WHERE project = ${project} AND name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The project's secret, drawn where none is held: at the first use, and in a copy put back. */
  secret(project: string): string {
    const held = this.kept(project, "secret");
    if (held !== null) return held;
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    const made = sha256(bytes);
    this.transact(null, project, (tx) => accept(keep(tx, project, "secret", made)));
    return made;
  }
  /** A digest under the project's secret of anything told, so that whoever holds it can try nothing against it. */
  sealed(project: string, of: string, value: unknown): string {
    return sha256(`${this.secret(project)}\n${of}\n${canonicalJson(asJson(value))}`);
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, project: string, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (project, name, value) VALUES (${project}, ${name}, ${String(value)}) ON CONFLICT (project, name) DO UPDATE SET value = excluded.value`,
  );

/** Under which name `KEPT` holds of which copy a covered document's text of some digest was made (`material.ts`). */
export const textName = (document: string, digest: string): string => `text ${document} ${digest}`;
/** Under which name `KEPT` holds the last number that a copy put back brought (`readings.ts`). */
export const LAST_ACT = "last act";
/** Writes that something was done that bears on a draft's case, in the commit of the act itself, and answers its number.
 *  A number follows the clock and is greater than every one before, in a team's copy put back too, which brings none of
 *  these rows. */
export function moved(
  state: State,
  tx: Transaction,
  project: string,
  one: Pick<C.EvidenceMoved, "did"> & { readonly draft: string; readonly material: string | null },
): number {
  const [last] = runIn(tx, sql`SELECT max(position) AS last FROM ${MOVED} WHERE project = ${project}`);
  const before = Math.max(Number(last?.last ?? 0), Number(state.kept(project, LAST_ACT) ?? 0));
  const position = Math.max(state.given.clock.now(), before + 1);
  runIn(
    tx,
    sql`INSERT INTO ${MOVED} (project, position, draft, did, material, at) VALUES (${project}, ${position}, ${one.draft}, ${one.did}, ${one.material}, ${state.instant()})`,
  );
  return position;
}

// ---- who may act ----

/** Whether the call is a member's own session: of any other class nothing is told of a source. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;
/** A draft as its door lets a member in to it. */
export type Here = {
  readonly project: string;
  readonly draft: string;
  readonly here: C.DraftHere;
  readonly held: NonNullable<ReturnType<typeof import("@civicsmith/slice-case-drafts").draftHeld>>;
  readonly owner: boolean;
};
export const positionIn = (state: State, ctx: CallContext, project: string): "owner" | "joined" | null => {
  const position = state.given.position(ctx, project as Id<string>);
  return position === "owner" || position === "joined" ? position : null;
};
/** An opaque position in a list kept in the order of `placeOf`: the place of the last thing answered, with a mark that
 *  only this package makes. It holds though that thing has left the list. */
export const placeOf = (state: State, project: string, list: string, id: string): string =>
  state.sealed(project, `place ${list}`, id).slice(0, 24);
export const positionAt = (state: State, project: string, list: string, place: string): string =>
  `${place}${state.sealed(project, `position ${list}`, place).slice(0, 8)}`;
export function placeAfter(
  state: State,
  project: string,
  list: string,
  position: string | null,
): Outcome<string, C.PositionMalformed> {
  if (position === null) return accept("");
  const place = position.slice(0, 24);
  return positionAt(state, project, list, place) === position ? accept(place) : refuse("position_malformed");
}
