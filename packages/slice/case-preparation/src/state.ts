// The state, which the handle is: what the composition root gave, and the reader of litigation holds. It holds nothing
// read from storage, so nothing outlives a request. Whoever reads or writes names a project, and every row is that
// project's.
//
// What goes through several states, each worked out at every read by the one function named, from what is and never
// from a state that was kept.
//
// | Thing | Reads | When | Moved on by |
// |---|---|---|---|
// | A prepared case (`stateOf` of `held.ts`, by its `STANDS`) | `published` | an edition with this text's digest is published | nothing |
// | | `void` | a void is written, or a cause is found, or the draft is named for the edition by another preparation; what is told of it is written first (`toldOf` of `voiding.ts`), or told of only by what lasts (`lastingOf`) | nothing; a cause found later is added; published where its edition was |
// | | `undetermined` | something can't be read, or moved with a bearing nobody worked out yet | the next read; `settlePrepared`, `recheck`: held or void; `endHold`: void |
// | | `held` | otherwise | any of the three above |
// | Preparing (`preparing.ts`) | nothing drawn | no attempt got so far | the case composed, judged and as it was shown: its ids are drawn |
// | | ids drawn | `drawn_preparation` has the owner's | the owner's word on their ties, under that id |
// | | attested | the same, and the word stands in `substrate/organisations` | the one commit that records the case; or a stop, after which the same owner's next attempt goes on from the ids |
// | | recorded | `prepared` has it, and `drawn_preparation` no more | nothing: preparing again draws another |
// | A text (`voiding.ts`) | kept and given | the case is held or undetermined | the case is neither: given to nobody from that instant |
// | | kept, given to nobody | the case is neither, and not yet cleared, or a litigation hold stands or can't be told | `clearText`: in the act that ends it, by the consumer, or as the hold is released (`clearReleased`) |
// | | the same | something it quotes was removed | `goAsWent`, by the consumer: cleared where that was destroyed, or no hold stands in the team; else locked |
// | | the same | whether anything it quotes was removed can't be told | `goAsWent`: it stays while a hold covers it; else cleared where no hold stands in the team, or locked |
// | | locked | no row, and a locked copy of `kernel/store` | `goAsWent`: destroyed once something it quotes is; else it goes a day after the last hold |
// | | cleared | no row | nothing: it is for good |
// | An owner's agreement (`standsBy` of `owners.ts`, by the contract's table) | `asked` | they have answered nothing | `agreeToCase`: agreed; `withholdAgreement`: objects |
// | | `asked` too | their last act agrees, and something suggested against a claim waits for their decision (`isUndecidedFor`) | an owner's decision, which `slice/citing` keeps: agreed; `withholdAgreement`: objects |
// | | `agreed` | their last act agrees | `withholdAgreement`: objects |
// | | `objects` | their last act doesn't | `agreeToCase`: agreed |
// | The outcomes of a published edition (`outcomes_owed`) | owed | the mark stands, written in the commit that closed the case | `tellOutcomes` answers that none is left: the mark goes |
import {
  canonicalJson,
  type Id,
  type Instant,
  instantAt,
  type Outcome,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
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
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { DraftHolds } from "@civicsmith/slice-case-drafts";
import type { PositionMalformed } from "@civicsmith/slice-case-evidence";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { AGREEMENT, ENDED, EXPUNGED, KEPT, PREPARED } from "./tables.ts";
import { accept, asJson, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("case-preparation"), "the package's own name as an actor");

export class State {
  readonly given: C.CasePreparationStart;
  /** Whether a litigation hold stands, by whoever keeps them, `null` until a reader is registered. */
  holds: DraftHolds | null = null;
  constructor(given: C.CasePreparationStart) {
    this.given = given;
  }
  static of(handle: C.Preparing | State): State {
    if (!(handle instanceof State))
      throw new TypeError("case-preparation: the handle was not made by startCasePreparation");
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
  /** A digest under the project's secret, so that whoever holds it can try nothing against it. */
  sealed(project: string, of: string, value: unknown): Sha256Hex {
    return sha256(`${this.secret(project)}\n${of}\n${canonicalJson(asJson(value))}`);
  }
  /** Whether a litigation hold stands on the project or the case. Where nobody can tell, one is taken to stand: a text
   *  kept needlessly can still go, and one cleared is lost. */
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  isHeldBack(project: string, of: Id<"CASE">): boolean {
    try {
      return this.holds?.(project as Id<string>, of) !== false;
    } catch {
      return true;
    }
  }
}

/** The number of the next act here: it follows the clock and is greater than every one before, those that a copy put
 *  back brought included. */
export function nextAct(state: State, tx: Transaction, project: string): number {
  const [row] = runIn(
    tx,
    sql`SELECT (SELECT max(act) FROM ${PREPARED} WHERE project = ${project}) AS prepared, (SELECT max(act) FROM ${ENDED} WHERE project = ${project}) AS ended, (SELECT max(position) FROM ${EXPUNGED} WHERE project = ${project}) AS expunged, (SELECT max(act) FROM ${AGREEMENT} WHERE project = ${project}) AS answered, (SELECT value FROM ${KEPT} WHERE project = ${project} AND name = 'last_act') AS brought`,
  );
  const last = [row?.prepared, row?.ended, row?.expunged, row?.answered, row?.brought].map((one) => Number(one ?? 0));
  return Math.max(state.given.clock.now(), Math.max(...last) + 1);
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, project: string, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (project, name, value) VALUES (${project}, ${name}, ${String(value)}) ON CONFLICT (project, name) DO UPDATE SET value = excluded.value`,
  );

// ---- a value in pieces ----

/** The most letters of one piece: at three bytes a letter it stays under what the platform lets one value be. */
const PIECE = 500_000;
export function putPieces(tx: Transaction, table: TableDeclaration, project: string, of: string, value: string): void {
  for (let from = 0, piece = 0; from < value.length || piece === 0; piece++) {
    let to = Math.min(from + PIECE, value.length);
    // No piece ends within a letter: half of one can't be written.
    if (to < value.length && /[\uD800-\uDBFF]/.test(value.charAt(to - 1))) to--;
    runIn(
      tx,
      sql`INSERT INTO ${table} (project, preparation, piece, value) VALUES (${project}, ${of}, ${piece}, ${value.slice(from, to)})`,
    );
    from = to;
  }
}
export function pieces(state: State, table: TableDeclaration, project: string, of: string): string | null {
  const rows = state.rows(
    project,
    sql`SELECT value FROM ${table} WHERE project = ${project} AND preparation = ${of} ORDER BY piece`,
  );
  return rows.length === 0 ? null : rows.map(({ value }) => String(value)).join("");
}

// ---- who is let in ----

/** Whether the call is a member's own session: of any other class nothing is told of a source. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;
/** The caller's position in a project they have joined, `null` for one that answers them as none (rule: who may act). */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function positionIn(state: State, ctx: CallContext, project: string): "joined" | "owner" | null {
  const position = state.given.position(ctx, project as Id<string>);
  return position === "joined" || position === "owner" ? position : null;
}

// ---- positions of a page ----

/** An opaque position: the act of the last thing answered, crossed with a stream only this project's secret makes. */
const crossed = (state: State, project: string, mark: string, act: number): number =>
  Number(BigInt(act) ^ BigInt(`0x${state.sealed(project, "page", mark).slice(0, 12)}`));
export function positionAt(state: State, project: string, act: number): string {
  const mark = state.sealed(project, "position", act).slice(0, 16);
  return `${mark}${crossed(state, project, mark, act).toString(16).padStart(12, "0")}`;
}
export function actBefore(state: State, project: string, position: string | null): Outcome<number, PositionMalformed> {
  if (position === null) return accept(Number.MAX_SAFE_INTEGER);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const act = crossed(state, project, position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, project, act) === position ? accept(act) : refuse("position_malformed");
}
