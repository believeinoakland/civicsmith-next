// The state, which the handle is, and the one course of every act on a question.
//
// What goes through several states, and where its table stands as data:
//
//   a question, a version, a wait     `slice/question-keeping`: `writeHeld` alone judges a move
//   a leg written again               `CARRY` of `states.ts`, which `carry` alone reads
//   a hunch                           no table: held, withdrawn and still owed, or cleared, as `hunchOwed` answers it
//   an account suggested              `SUGGESTION` of `states.ts`
//   a leg and a newer copy            `PAIRING` of `states.ts`
//   a passage to be interpreted       a row of `TO_INTERPRET`, from the commit that cites it until it is answered
//
// And the one place that answers each fact; everything else asks there:
//
//   may the call see the question; how does it stand       `heldQuestion`
//   may the call see what a leg names                      `targetsSeen`, asked by `named` and `seenIn` here
//   may a leg rest there now                               `judgeLeg`, and in the transaction `citableStill`
//   may a letter stand; what does the record earn          `lettersJudged`, over a leg judged
//   does the question owe a hunch on a thing               `hunchOwed`
//   how does a version count                               `versionRole`
//   what does a leg carry; whose is it; its key            `carry`
//   may the question be written so, and what follows       `writeHeld`
//   is a member asked of an office; is the answer taken    `askingOf`, `answerJudged` of `offices.ts`
//   which legs were withdrawn and are not back             `withdrawnFrom` here
//   who asserts a set of reasons that lost a leg           `regrounded` here
//   whose a leg's notice is; which are open for it         `noticed`, `openPairs` of `pairings.ts`
//   what a name names: a version, or an account suggested  `versionNamed` of `versions.ts`
//   may the call see an account suggested; who sees it     `suggestedSeen`, `isFewerSee` of `suggested.ts`
import type { CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import { type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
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
import type { LegTarget } from "@civicsmith/slice-basis";
import {
  armQuestions,
  type HeldAct,
  type HeldBasis,
  type HeldLeg,
  type HeldNext,
  type HeldQuestion,
  heldQuestion,
  type QuestionDivided,
  type QuestionEarlier,
  type QuestionMoved,
  type QuestionOver,
  type QuestionUnknown,
  targetsSeen,
  type WriteRefused,
  writeHeld,
} from "@civicsmith/slice-question-keeping";
import type { PositionMalformed } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT, PAIRED, TO_INTERPRET } from "./tables.ts";
import { accept, must, refuse, refuseOver } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("citing"), "the package's own name as an actor");

export class State {
  readonly given: C.CitingStart;
  /** The packages that have a hold on the questions they open. */
  readonly openers = new Set<string>();
  /** What reads the dimensions for what bears on an office, once the composition root has registered it. */
  offices: C.OfficeFinder | null = null;
  constructor(given: C.CitingStart) {
    this.given = given;
  }
  static of(handle: C.Citing | State): State {
    if (!(handle instanceof State)) throw new TypeError("citing: the handle was not made by startCiting");
    return handle;
  }

  /** The instant of an act, in whole seconds, as a question's document holds one. */
  instant(): Instant {
    return instantAt(this.given.clock.now(), "second");
  }
  /** Now, in milliseconds. */
  ms(): number {
    return this.given.clock.now();
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first page, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    const made = sha256(bytes);
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

/** Why a call may not make a member's act: ops admit the class, and the package judges the session and the capability. */
export function actRefused(state: State, ctx: CallContext): NotASession | CapabilityMissing | null {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}

/** Whether the call may read a project's own thinking, which is its sight and never its standing. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed over. */
const crossed = (secret: string, mark: string, n: bigint): bigint =>
  n ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 24)}`);
export function positionAt(state: State, list: string, n: bigint): string {
  const mark = sha256(`${state.secret()}\n${list}\n${n}`).slice(0, 16);
  return `${mark}${crossed(state.secret(), mark, n).toString(16).padStart(24, "0")}`;
}
export function orderAfter(
  state: State,
  list: string,
  position: string | null,
  start: bigint,
): Outcome<bigint, PositionMalformed> {
  if (position === null) return accept(start);
  if (!/^[0-9a-f]{40}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.secret(), position.slice(0, 16), BigInt(`0x${position.slice(16)}`));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}

// ---- legs of a basis ----

/** The legs of a basis that the call may see. */
export function seenIn(state: State, ctx: CallContext, legs: readonly HeldLeg[]): readonly HeldLeg[] {
  const answers = targetsSeen(state.given.held, ctx, legs);
  return legs.filter((_, i) => answers[i] === "seen");
}
/** The leg of a key among those given, or why there is none: one the call may not see is not there for it. */
export function named(state: State, ctx: CallContext, legs: readonly HeldLeg[], key: string) {
  const leg = legs.find((one) => one.leg === key);
  return leg === undefined || seenIn(state, ctx, [leg]).length === 0 ? refuse("leg_unknown") : accept(leg);
}
/** A refusal over a leg, which a fact names where the call may see it. */
export const refuseLeg = <K extends string>(state: State, ctx: CallContext, code: K, leg: HeldLeg) =>
  seenIn(state, ctx, [leg]).length === 0 ? refuse(code, { facts: [] }) : refuseOver(code, "leg", leg.leg);

/** The legs withdrawn once the live ones are these: a leg back in the basis, put back or cited anew, is withdrawn no
 *  longer, and one withdrawn twice is told of as it last stood. */
export const withdrawnFrom = (
  live: readonly HeldLeg[],
  withdrawn: HeldQuestion["withdrawn"],
): HeldQuestion["withdrawn"] =>
  withdrawn.filter(
    ({ leg }, i) =>
      !live.some((one) => one.leg === leg.leg) && !withdrawn.slice(i + 1).some((later) => later.leg.leg === leg.leg),
  );

/** The sets of reasons once these have each lost a leg: whoever took it out asserts what is left, in the words that
 *  stood, for nobody else ever said that the smaller set is enough. */
// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
export const regrounded = (
  grounds: HeldBasis["grounds"],
  lost: readonly (string | null)[],
  by: string,
  at: Instant,
): HeldBasis["grounds"] => grounds.map((one) => (lost.includes(one.label) ? { ...one, assertedBy: by, at } : one));
/** Whether a set of reasons has a supporting leg among those given. */
export const stillHeld = (legs: readonly HeldLeg[], ground: string): boolean =>
  legs.some((one) => one.ground === ground && one.role === "supports");

// ---- what goes with a question's writing, in this package's own tables ----

/** Keeps that a passage cited is still to be handed over to be interpreted, in the commit that cites it. */
// canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function owe(tx: Transaction, question: string, target: LegTarget, at: Instant): void {
  if (target.kind !== "content") return;
  runIn(
    tx,
    sql`INSERT INTO ${TO_INTERPRET} (question, document, address, at) VALUES (${question}, ${target.document}, ${target.address}, ${at}) ON CONFLICT DO NOTHING`,
  );
}

/** Whether a leg still stands anywhere in a question: in its live basis, in a version, or among those withdrawn. */
export const isLegHeld = (question: HeldQuestion, key: string): boolean =>
  [question.live, ...question.versions]
    .flatMap(({ legs }) => legs)
    .concat(question.withdrawn.map(({ leg }) => leg))
    .some((one) => one.leg === key);

/** Moves what is kept by a leg's key to the key it has now. Where the leg still stands somewhere under the old one, in a
 *  version or among those withdrawn, what is kept there stays beside it. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
export function rekeyed(tx: Transaction, after: HeldQuestion, from: string, to: string): void {
  if (from === to) return;
  runIn(
    tx,
    sql`INSERT INTO ${PAIRED} (question, leg, document, state, said, at, look_at, answered_by) SELECT question, ${to}, document, state, said, at, look_at, answered_by FROM ${PAIRED} WHERE question = ${after.id} AND leg = ${from} ON CONFLICT DO NOTHING`,
  );
  if (!isLegHeld(after, from)) runIn(tx, sql`DELETE FROM ${PAIRED} WHERE question = ${after.id} AND leg = ${from}`);
}

// ---- the one course of every act ----

type Refusal<K extends string> = { readonly ok: false; readonly code: K } & OffendingItems;
/** What an act's own steps answer. */
export type Step<T, K extends string> = { readonly ok: true; readonly value: T } | Refusal<K>;

/** What an act writes: the question otherwise, the act as its history tells it, and what is kept of this package's own
 *  once the question is written, in the same commit. */
export type Writes<M> = {
  readonly next: HeldNext;
  readonly did: HeldAct["did"];
  readonly said: HeldAct["said"];
  readonly acknowledged?: readonly string[];
  readonly also?: (after: HeldQuestion) => void;
  readonly more: M;
};
/** What an act came to: the question as it was read in the transaction, as it stands now, and what the act says more. */
export type Wrote<M> = { readonly before: HeldQuestion; readonly after: HeldQuestion; readonly more: M };

/** How an act passes on what `writeHeld` refuses, by the code its member is given. Every act is given the first three;
 *  a refusal its map leaves out can't arise there, and is a defect. */
export type Passes<K extends string> = Partial<Record<WriteRefused, K>>;
/** The question an act is on, and for one that judges it as a whole, how the member saw it. */
type On = { readonly question: string; readonly seen?: string; readonly evenDivided?: true };
/** An act that takes no `seen` is never told that the question moved, and one that is made on a divided question too,
 *  since it writes nothing of its document, is never told that it was divided. */
type Moved<O extends On> = O extends { readonly seen: string } ? QuestionMoved : never;
type Divided<O extends On> = O extends { readonly evenDivided: true } ? never : QuestionDivided;
type Always<O extends On> = QuestionUnknown | Divided<O> | QuestionEarlier | QuestionOver;

/** The question an act is on, as it stands: seen by the call, not divided where the act minds that, and, for one that
 *  judges it as a whole, as the member saw it. */
export function onQuestion<O extends On>(
  state: State,
  ctx: CallContext,
  { question, seen, evenDivided }: O,
): Step<HeldQuestion, QuestionUnknown | Divided<O> | Moved<O>> {
  const held = heldQuestion(state.given.held, ctx, question);
  if (!held.ok) return held;
  if (held.value.state === "divided" && evenDivided !== true) return refuse("question_divided" as Divided<O>);
  return seen !== undefined && held.value.seen !== seen ? refuse("question_moved" as Moved<O>) : held;
}

/** The part of an act within an open transaction, which waits for nothing: reads the question again, has the act judge
 *  again and say what it writes, and writes it once. */
// canon:343836 — A write over a stale base is never silently applied
export function writeIn<O extends On, M, K extends string, P extends string = never>(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  on: O,
  write: (before: HeldQuestion) => Step<Writes<M>, K>,
  passes: Passes<P> = {},
): Step<Wrote<M>, K | P | Always<O> | Moved<O> | NotASession | CapabilityMissing> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const before = onQuestion(state, ctx, on);
  if (!before.ok) return before;
  const writes = write(before.value);
  if (!writes.ok) return writes;
  const { next, did, said, acknowledged = [], also, more } = writes.value;
  const written = writeHeld(state.given.writing, tx, ctx, before.value, next, { did, said, acknowledged });
  if (!written.ok) {
    const all: Partial<Record<WriteRefused, P | Always<O>>> = {
      question_earlier: "question_earlier",
      question_divided: "question_divided" as Divided<O>,
      question_over: "question_over",
      ...passes,
    };
    const { code: beneath, ...why } = written;
    const code = all[beneath];
    if (code === undefined) throw new TypeError(`citing: a question's writing was refused (${beneath})`);
    return { ...why, code };
  }
  also?.(written.value);
  return accept({ before: before.value, after: written.value, more });
}

/** Whether a question that a call sees is in an earlier form, which no act writes. `writeHeld` alone tells it, so it is
 *  asked by a writing that changes nothing and is undone, once an act was refused for something else: the member could
 *  mend that and would still be refused. It asks in nobody's name, since the assistant writes no question. */
// canon:5w4jtp — A legacy `focus` document's states
export function isEarlier(state: State, question: string): boolean {
  const ctx = state.given.whole();
  const probed = state.transact(null, (tx): Refusal<string> => {
    const held = heldQuestion(state.given.held, ctx, question);
    if (!held.ok) return held;
    const act = { did: "handed_back", said: {}, acknowledged: [] } as const;
    const written = writeHeld(state.given.writing, tx, ctx, held.value, {}, act);
    return written.ok ? refuse("undone") : written;
  });
  return !probed.ok && probed.code === "question_earlier";
}

/** The course of an act on a question: it reads and judges, waiting for what only waiting answers; opens its
 *  transaction; reads again, judges again, and writes once; and arms the alarm, since whatever changes a question is
 *  work for whoever reads the feed of them. An act that waits for nothing gives `atOnce` as `judge`. */
// canon:343836 — A write over a stale base is never silently applied
export async function course<O extends On, J, M, K1 extends string, K2 extends string, P extends string = never>(
  state: State,
  ctx: CallContext,
  on: O,
  act: {
    readonly judge: (before: HeldQuestion) => Promise<Step<J, K1>>;
    readonly write: (tx: Transaction, before: HeldQuestion, judged: J) => Step<Writes<M>, K2>;
    readonly passes?: Passes<P>;
  },
): Promise<Step<Wrote<M>, K1 | K2 | P | Always<O> | Moved<O> | NotASession | CapabilityMissing>> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const before = onQuestion(state, ctx, on);
  if (!before.ok && before.code === "question_unknown") return before;
  const judged = before.ok ? await act.judge(before.value) : before;
  const wrote = judged.ok
    ? state.transact(ctx, (tx) =>
        writeIn(state, tx, ctx, on, (now) => act.write(tx, now, judged.value), act.passes ?? {}),
      )
    : judged;
  if (!wrote.ok) return isEarlier(state, on.question) ? refuse("question_earlier") : wrote;
  await armQuestions(state.given.held);
  return wrote;
}
/** The judging of an act that waits for nothing: all of it is in the transaction. */
export const atOnce = async (): Promise<Step<null, never>> => accept(null);
