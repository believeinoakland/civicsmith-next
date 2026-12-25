// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request.
//
// What goes through several states here. What a question goes through, and what an act then sets off, is
// `slice/question-keeping`'s; what each act here asks of it is `ACTS` of `states.ts`. What a wait goes through is the
// table of the contract.
//
//   What a project makes of a question, as a change told raises its number:
//   it stands          what is told                       it stands then   since          in the feed
//   nowhere, stopped   the project draws on it            draws            now            yes
//   nowhere            it doesn't                         stopped          none           no
//   draws              another version or conclusion      draws            as it was      yes
//   draws              the same again                     draws            as it was      no
//   draws              it draws on it no more             stopped          now            yes
//   any                a number no higher than its last   as it was        as it was      no
//
//   Whether every project has told what it makes of questions, in a copy put back:
//   told, as in every copy that wasn't put back
//     a copy is put back, where a package said that it tells (`drawingsWillBeTold`)   untold
//   untold
//     `drawingsAllTold`                                                              told
//
//   What nobody has acted on, of what the machine surfaced:
//   waiting       a member acts on it                      waiting, 30 days from then
//   waiting       a project all its readers may learn of   waiting, and never over while it draws; 30 days from when
//                   comes to draw on it                      it draws no more
//   waiting       drawings are untold                      waiting, and never over until they are told
//   waiting       30 days with no member's act on it       deferred, or passed over where the writing refuses it
//   passed over   nothing: it stands as it stood
//
//   Where a wait stands is worked out from its day, its last look, which of the two came last, and the clock
//   (`standsAt` of `waits.ts`).
//   A reminder is asked for, moved to another day or taken back by its member, and is nothing once its wait has ended.
//
// Which one place answers each fact:
//   all that `HeldQuestion` holds, its waits among it   `heldQuestion` of `slice/question-keeping`, at every read
//   whether a call may see a question                   the same
//   what a question may be tied to                      `subjectsOf` of `slice/question-keeping`
//   whom a question's words or subjects name            `personsHeld` of `slice/question-keeping`
//   whether an act may be made on a question            `writeHeld` of `slice/question-keeping`; here only what is
//                                                       this package's own: taking up, opening, drawing and the days
//   that the machine surfaced one, for nobody yet       `isUnasked` of `asking.ts`
//   since when nobody has acted on one                  its history and the table `drawing`, by `overAt` of `ageing.ts`
//   whether a wait's day was given after its last look  its question's history, by `waits.ts`
//   which project a run is over                         `projectOfRun` of `asking.ts`
//   which projects draw on a question                   the table `drawing`
//   the last position the feed of drawings gave         the table `last`
//   whether drawings are told in a copy put back        `untold` of the table `kept`, where a package tells them
//   a member's day to be reminded                       the table `reminder`
//   whether a wait has ended                            its `ended`, by which a reminder of it is nothing any more
//   what work over a question serves                    the reader registered, asked each time
//   what day it is                                      the clock, in the zone of the team's jurisdiction
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { parseActor, type Row, read, run, type Statement, type Transaction, transact } from "@civicsmith/kernel-store";
import {
  armQuestions,
  type HeldQuestion,
  heldQuestion,
  type WriteRefused,
  writeHeld,
} from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { ACTS, type ActName, type Gives, type Meets } from "./states.ts";
import { must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("inquiry"), "the package's own name as an actor");

export class State {
  readonly given: C.InquiryStart;
  /** What says what work over a question serves, once the package that knows is started. */
  order: C.WorkOrder | null = null;
  /** Whether a package has said that it tells what projects make of questions. */
  drawingsTold = false;
  constructor(given: C.InquiryStart) {
    this.given = given;
  }
  static of(handle: C.Inquiries): State {
    if (!(handle instanceof State)) throw new TypeError("inquiry: the handle was not made by startInquiry");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** So many random bytes as lower-case hexadecimal. */
  draw(bytes: number): string {
    const drawn = new Uint8Array(bytes);
    this.given.randomness.fill(drawn);
    return [...drawn].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  /** Runs the work as one transaction, attributed to the caller, or to this package where no call makes it; a refusal
   *  it returns undoes it. */
  transact<T, K extends string>(ctx: CallContext | null, work: (tx: Transaction) => Outcome<T, K, OffendingItems>) {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as Outcome<
      T,
      K,
      OffendingItems
    >;
  }
}
/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");

// ---- a member's own act ----

/** Whether a call isn't a member's own session. */
export const sessionRefused = (ctx: CallContext): boolean =>
  ctx.class !== "interface" || ctx.session === null || ctx.away;
/** Why a call may make no act of a member's: ops admit the class, and the package judges the session and the
 *  capability. */
export function actRefused(state: State, ctx: CallContext): NotASession | CapabilityMissing | null {
  if (sessionRefused(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}
/** Why a member may not work in a project they name. An act asks for the position, never for the sight. */
export function projectRefused(
  state: State,
  ctx: CallContext,
  project: Parameters<C.InquiryStart["position"]>[1] | null,
): PositionCode | null {
  if (project === null) return null;
  const position = state.given.position(ctx, project);
  if (position === null) return "project_absent";
  if (position === "uninvited") return "not_a_participant";
  return position === "invited" ? "not_joined" : null;
}

/** Whether a question is in an earlier form. Its keeper alone knows, and says so of a writing: this one would change
 *  nothing, and is undone with the refusal it is asked for. */
export const isEarlier = (state: State, tx: Transaction, ctx: CallContext, question: HeldQuestion): boolean => {
  const asked = writeHeld(
    state.given.writing,
    tx,
    ctx,
    question,
    {},
    { did: "handed_back", said: {}, acknowledged: [] },
  );
  return !asked.ok && asked.code === "question_earlier";
};

/** What a member's own act on a question can be refused for before its own work begins. */
type BeforeTheAct<N extends ActName> =
  NotASession | CapabilityMissing | C.QuestionUnknown | C.QuestionEarlier | MovedBy<N>;
type MovedBy<N extends ActName> = (typeof ACTS)[N]["seen"] extends true ? C.QuestionMoved : never;
const moved = <N extends ActName>() => refuse("question_moved" as MovedBy<N>);

/** Does a member's own act on a question in one transaction: who may, whether they see it and whether it stands as they
 *  saw it are judged here, and then the act's work, which returns a refusal or what it wrote. Whatever else would
 *  refuse an act on a question in an earlier form, its member is told that it is one. */
// canon:5w4jtp — A legacy `focus` document's states
export async function actOn<N extends ActName, T, K extends string>(
  state: State,
  ctx: CallContext,
  name: N,
  args: { readonly question: string; readonly seen?: string },
  work: (tx: Transaction, question: HeldQuestion) => Outcome<T, K, OffendingItems>,
): Promise<Outcome<T, K | BeforeTheAct<N>, OffendingItems>> {
  const acted = state.transact<T, K | BeforeTheAct<N>>(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const found = heldQuestion(state.given.held, ctx, args.question);
    if (!found.ok) return refuse(found.code);
    const question = found.value;
    const done = ACTS[name].seen && args.seen !== question.seen ? moved<N>() : work(tx, question);
    return done.ok || !isEarlier(state, tx, ctx, question) ? done : refuse("question_earlier");
  });
  if (acted.ok) await armQuestions(state.given.held);
  return acted;
}

/** Writes a question by an act of this package, and answers it as it then stands. */
export function written<N extends ActName>(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  name: N,
  question: HeldQuestion,
  next: Gives<N>,
  {
    acknowledged = [],
    ...said
  }: Partial<Parameters<typeof writeHeld>[5]["said"]> & {
    readonly acknowledged?: readonly string[];
  } = {},
): Outcome<HeldQuestion, Meets<N>, OffendingItems> {
  const { did, meets } = ACTS[name];
  const done = writeHeld(state.given.writing, tx, ctx, question, next, { did, said, acknowledged });
  const met: readonly WriteRefused[] = [...meets, "question_earlier", "question_over"];
  if (!done.ok && !met.includes(done.code)) throw new Error(`inquiry: ${name} was refused as ${done.code}`);
  return done as Outcome<HeldQuestion, Meets<N>, OffendingItems>;
}

/** What an act that judged a question as it was seen answers. */
export const judged = ({ id, seen }: HeldQuestion): C.QuestionJudged => ({ question: id, seen });
