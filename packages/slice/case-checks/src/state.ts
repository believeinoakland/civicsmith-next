// The state, which the handle is: what the composition root gave, and what fills the two slots. It holds nothing read
// from storage, so nothing outlives a request. Whoever reads or writes names a project, and every row is that
// project's.
//
// What goes through several states. Nothing of the first three is kept as a state: each is worked out at every read
// from what is, by the one function named.
//
// | Thing | Reads | When | Moved on by |
// |---|---|---|---|
// | An acknowledgment (`standing.ts`) | `none` | nobody gave one of this thing for this draft | `acknowledgeForCase`: stands |
// | | `ended` | a case came of the draft (`closed`) | nothing: a next edition has a draft of its own |
// | | `expunged` | its reason was expunged | `acknowledgeForCase`: stands |
// | | `moved` | the thing stands otherwise than it did (`AsShown`), though it was changed back since | `acknowledgeForCase`: stands |
// | | `stands` | else, by the newest act | any of the three above; a later act takes its place |
// | A prepared case (`whatMoved`) | a cause found | what one of `CHECKED` covers moved | nothing here: `slice/case-preparation` keeps that it is void |
// | | `untold` | something can't be read, or its bearing only the preparer's session can tell | `judgeCase`, by the mark before it |
// | | nothing moved | else | either of the two above |
// | A slot | `empty` | nothing fills it: the part can't be read, so no case is prepared | `registerOutwardActs`, `registerDeterminations`: filled for good |
// | An outcome that an edition states (`outcome_owed`) | `owed` | its row stands, written in the commit that closed the case | told without a throw: the row goes |
// | | `told` | no row | nothing |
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
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { type AsShown, registerRuleEvidence } from "@civicsmith/slice-case-evidence";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { ACKNOWLEDGED, EXPUNGED, KEPT } from "./tables.ts";
import { accept, asJson, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("case-checks"), "the package's own name as an actor");

export type How = { readonly shown: AsShown; readonly stood: Sha256Hex };
/** How a thing stood, as an acknowledgment keeps it: under a word of its own, drawn for it, which a team's copy brings
 *  beside the row, for administrators alone. By it an acknowledgment that came with a copy stands while its thing does, though no secret came. */
export const keptUnder = (salt: string, { stood }: Pick<How, "stood">): Sha256Hex => sha256(`${salt}\n${stood}`);

export class State {
  readonly given: C.CaseChecksStart;
  /** What `slice/action-dates` and `slice/success-records` give, `null` until each does. */
  outwardActs: C.OutwardActsForCases | null = null;
  determinations: C.DeterminationsForCases | null = null;
  /** What `slice/case-preparation` gives, by which an act on a draft answers the check too. */
  draftCheck: C.DraftCheck | null = null;
  constructor(given: C.CaseChecksStart) {
    this.given = given;
  }
  static of(handle: C.Checking | State): State {
    if (!(handle instanceof State)) throw new TypeError("case-checks: the handle was not made by startCaseChecks");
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
  /** 32 bytes at random, as a digest. */
  drawn(): Sha256Hex {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes);
  }
  /** The project's secret, drawn where none is held: at the first use, and in a copy put back. */
  secret(project: string): string {
    const held = this.kept(project, "secret");
    if (held !== null) return held;
    const made = this.drawn();
    this.transact(null, project, (tx) => accept(keep(tx, project, "secret", made)));
    return made;
  }
  /** A mark of what may tell of a document once that is expunged, by which nobody without the project's secret can try
   *  anything; `null` where none is held, as in a copy put back. */
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  under(project: string, said: string): Sha256Hex | null {
    const secret = this.kept(project, "secret");
    return secret === null ? null : sha256(`${secret}\nunder\n${said}`);
  }
  /** The digest of a document's file so that only the project's secret reads it, and read back by the same. */
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  veiled(project: string, document: string, digest: Sha256Hex): Sha256Hex {
    const veil = this.under(project, `veil ${document}`);
    if (veil === null) throw new TypeError("case-checks: no secret is held");
    const digit = (of: string, at: number) => Number.parseInt(of.charAt(at), 16);
    return Array.from(digest, (_, at) => (digit(digest, at) ^ digit(veil, at)).toString(16)).join("") as Sha256Hex;
  }
  /** How something stands as it is read: `stood`, a digest over all that is told of it and all that it was worked out
   *  from; and `shown`, by which a member is given it, the same under the project's secret, so that whoever holds that
   *  can try nothing against it. */
  how(project: string, of: string, value: unknown): How {
    const stood = sha256(`${of}\n${canonicalJson(asJson(value))}`);
    return { stood, shown: sha256(`${this.secret(project)}\n${stood}`) as string as AsShown };
  }
}

/** The number of the next act by which an owner acknowledges something, or something of it is expunged: it follows the
 *  clock and is greater than every one before. Every act and every expunging leaves with the team's copy, so in one put
 *  back the numbers go on past them all. */
export function nextAct(state: State, tx: Transaction, project: string): number {
  const [acknowledged] = runIn(tx, sql`SELECT max(act) AS last FROM ${ACKNOWLEDGED} WHERE project = ${project}`);
  const [expunged] = runIn(tx, sql`SELECT max(position) AS last FROM ${EXPUNGED} WHERE project = ${project}`);
  const last = [acknowledged?.last, expunged?.last].map((one) => Number(one ?? 0));
  return Math.max(state.given.clock.now(), Math.max(...last) + 1);
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, project: string, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (project, name, value) VALUES (${project}, ${name}, ${String(value)}) ON CONFLICT (project, name) DO UPDATE SET value = excluded.value`,
  );

// ---- the slots ----

/** Fills a slot, or refuses with its code where something fills it. */
const fill = <K extends "outwardActs" | "determinations" | "draftCheck", R extends string>(
  checking: C.Checking,
  slot: K,
  given: NonNullable<State[K]>,
  taken: R,
): Outcome<true, R> => {
  const state = State.of(checking);
  if (state[slot] !== null) return refuse(taken);
  (state as { [S in K]: State[S] })[slot] = given as State[K];
  return accept(true);
};
export const registerOutwardActs: typeof C.registerOutwardActs = (checking, given) =>
  fill(checking, "outwardActs", given, "outward_acts_registered");
export const registerDraftCheck: typeof C.registerDraftCheck = (checking, check) =>
  fill(checking, "draftCheck", check, "draft_check_registered");
/** One act fills this slot and that of `slice/case-evidence` with what the rules could bring. */
export const registerDeterminations: typeof C.registerDeterminations = (checking, given) => {
  const filled = fill(checking, "determinations", given, "determinations_registered");
  if (filled.ok) must(registerRuleEvidence(State.of(checking).given.evidencing, given.couldBring), "what rules bring");
  return filled;
};

/** Whether the call is a member's own session: of any other class nothing is told of a source. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;
