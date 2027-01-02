// Who sees a plan and acts on it, and what of the things it names a call sees. Every way in, an op, an item, a reader or
// a slot, comes through `doorOf`, and whatever is shown of another package's is asked of the door's `Eyes`.
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type ActionHeld, actionOf, type EntryShown, entryOf } from "@civicsmith/slice-action";
import { cureOf } from "@civicsmith/slice-breach-effects";
import {
  type CureShown,
  type DeterminationHeld,
  determinationOf,
  determinationSight,
  type NormShown,
} from "@civicsmith/slice-determinations";
import { type EscalationListed, escalationsOf } from "@civicsmith/slice-escalation";
import { type Question, questionOf } from "@civicsmith/slice-inquiry";
import { gate, tellsOfSource } from "@civicsmith/slice-project-stances";
import { changeSeen, type Transition } from "@civicsmith/substrate-obligations";
import { eventListed, knownBy } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { type ActHeld, type MarkHeld, type MatterHeld, type Named, type PlanRows, rowsOf } from "./rows.ts";
import { State } from "./state.ts";
import { type AboutHeld, accept, matterKey, naming, type OfNorm, refuse, sameNorm } from "./values.ts";

/** Why a call may not act, whatever the plan: an act is a member's own, in their session, and asks contribute. */
export function callRefused(state: State, ctx: CallContext): NotASession | CapabilityMissing | null {
  if (!inSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}
/** Whether a member calls in a session of their own. */
export const inSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** A plan as a call comes to it: what is held of it, how the call reads it, and why it may not act, or `null`. */
export type Door = {
  readonly rows: PlanRows;
  readonly eyes: Eyes;
  readonly reads: C.PlanAt["reads"];
  readonly refused: NotASession | CapabilityMissing | PositionCode | null;
};
/** The door to a plan (the contract's rule "who sees a plan"), or `null` where the call may not see it or it is not
 *  held. It answers at once. An act asks it once more inside its transaction. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function doorOf(state: State, ctx: CallContext, id: unknown): Door | null {
  const rows = rowsOf(state, id);
  if (rows === null || ctx.class === "stranger") return null;
  const refused = callRefused(state, ctx);
  if (rows.project === null) return { rows, reads: "sees", refused, eyes: new Eyes(state, ctx, null) };
  const let_in = gate(state.given.stances, ctx, rows.project);
  if (!let_in.ok) return null;
  const { reads, acts } = let_in.value;
  const opened = reads === "opened";
  if (opened && state.given.counselMatter(rows.project)) return null;
  return {
    rows,
    reads: opened ? "opened" : "sees",
    refused: refused ?? (acts.may ? null : acts.why),
    eyes: new Eyes(state, ctx, opened ? rows.project : null),
  };
}
/** The door for the scheduler's own calls, which see every project, their answers shown to nobody. */
export const wholeDoor = (state: State, id: unknown): Door | null => doorOf(state, state.given.whole(), id);

export const planAt: typeof C.planAt = (plans, ctx, id) => {
  const door = doorOf(State.of(plans), ctx, id);
  if (door === null) return refuse("plan_unknown", typeof id === "string" ? naming(id) : {});
  const { rows, reads, refused } = door;
  return accept({
    plan: rows.plan,
    project: rows.project,
    state: rows.is,
    reads,
    acts: refused === null ? { may: true } : { may: false, why: refused },
  });
};

/** The change of an occurrence's state that a thing named is. */
export function changeNamed(id: string): Pick<Transition, "obligation" | "occurrence" | "state" | "asOf"> {
  const [obligation, occurrence, state, asOf] = JSON.parse(id);
  return { obligation, occurrence, state, asOf };
}

/** What one call sees of the things a plan names. Each is asked of its owner once a call, as the call may see it; what
 *  is not seen and what is not held answer alike, `null` or `false`. It answers at once. */
export class Eyes {
  readonly state: State;
  readonly ctx: CallContext;
  /** The project a published case alone let the call into, by which what would tell of a source is kept from it. */
  readonly #opened: Id<string> | null;
  /** The cures these eyes are to see as none (`without`). */
  readonly #cures: ReadonlySet<string>;
  readonly #asked = new Map<string, unknown>();
  constructor(
    state: State,
    ctx: CallContext,
    opened: Id<string> | null,
    withoutCures: ReadonlySet<string> = new Set(),
  ) {
    this.state = state;
    this.ctx = ctx;
    this.#opened = opened;
    this.#cures = withoutCures;
  }
  /** The same eyes, but for some cures more: what whoever may not see those is told. */
  without(cures: readonly string[]): Eyes {
    return new Eyes(this.state, this.ctx, this.#opened, new Set([...this.#cures, ...cures]));
  }
  /** Answers what was asked before by the same name, so that one call works a thing out once. */
  once<T>(what: string, ask: () => T): T {
    if (!this.#asked.has(what)) this.#asked.set(what, ask());
    return this.#asked.get(what) as T;
  }
  #seen<T>(kind: Named["kind"], id: string, ask: () => Outcome<T, string>): T | null {
    return this.once(`${kind} ${id}`, () => {
      if (this.tellsOfSource(id)) return null;
      const held = ask();
      return held.ok ? held.value : null;
    });
  }

  /** Whether an act's words, or a thing, would tell this call of a source that the case which let it in withholds. */
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  tellsOfSource(what: string): boolean {
    const project = this.#opened;
    return (
      project !== null && this.once(`source ${what}`, () => tellsOfSource(this.state.given.stances, project, what, []))
    );
  }
  question(id: string): Question | null {
    return this.#seen("question", id, () => questionOf(this.state.given.inquiries, this.ctx, id));
  }
  determination(id: string): DeterminationHeld | null {
    return this.#seen("determination", id, () => determinationOf(this.state.given.determinations, this.ctx, id));
  }
  /** An entry of an action, such as a reply; one taken back too, which `stands` says. */
  entry(id: string): EntryShown | null {
    return this.#seen("reply", id, () => entryOf(this.state.given.actions, this.ctx, id));
  }
  action(id: string): ActionHeld | null {
    return this.#seen("action", id, () => actionOf(this.state.given.actions, this.ctx, id));
  }
  /** Whether the call sees a thing, by its kind. A matter is seen here by its id alone, with its plan. */
  sees({ kind, id }: Named, rows: PlanRows): boolean {
    if (kind === "matter") {
      const matter = rows.matter(id);
      return matter !== null && this.seesMatter(matter);
    }
    if (kind === "question") return this.question(id) !== null;
    if (kind === "determination") return this.determination(id) !== null;
    if (kind === "cure") return this.seesCure(id);
    if (kind === "answers") return this.#seesAnswers(id);
    if (kind === "findings") return this.determination(id)?.withheld === false;
    if (kind === "reply") return this.entry(id) !== null;
    if (kind === "action") return this.action(id) !== null;
    if (kind === "escalation") return this.#seesEscalation(id, rows);
    if (kind === "change") return changeSeen(this.state.given.obligations, this.ctx, changeNamed(id));
    return this.seesHeld(id);
  }
  /** Whether the call sees an escalation of a matter of the plan's, one taken off since too. */
  #seesEscalation(id: string, { everyMatter }: PlanRows): boolean {
    return everyMatter.some(
      ({ about }) => "determination" in about && this.escalations(about).some(({ escalation }) => escalation === id),
    );
  }
  /** The escalations of a determination's line that the call sees, the newest first, though one would tell of a source. */
  escalationsOver({ determination }: Pick<OfNorm, "determination">): readonly EscalationListed[] {
    return this.once(`escalations ${determination}`, () =>
      escalationsOf(this.state.given.escalations, this.ctx, determination as Id<string>),
    );
  }
  /** Those of them that pursue the norm a matter is about, as `slice/escalation` tells it: none of a norm of which how it
   *  reads is withheld. */
  // canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
  escalations(about: OfNorm): readonly EscalationListed[] {
    return this.escalationsOver(about).filter(
      ({ escalation, pursues }) => !this.tellsOfSource(escalation) && pursues.some((norm) => sameNorm(norm, about)),
    );
  }
  /** Whether the call may be told that a norm wasn't followed, or once read so, wherever that is told by something's being
   *  there or not: it is told that it reads so now, or nothing of how it reads, or once read, is withheld from it. */
  // canon:m3nb22 — A count is a disclosure
  tellsOfBreach(about: OfNorm): boolean {
    return this.once(`breach ${matterKey(about)}`, () => {
      const { norm, portion, determination } = about;
      const sight = determinationSight(this.state.given.determinations, this.ctx, determination);
      return sight?.mayTell({ norm, portion }, "not_followed") === true;
    });
  }
  /** Whether the call is told how the norm of a matter that it sees reads. */
  tellsReading(about: OfNorm): boolean {
    const { shows } = this.outcome(about) ?? { shows: { none: "withheld" } };
    return !("none" in shows && shows.none === "withheld");
  }
  #seesAnswers(id: string): boolean {
    const [determination = "", norm = "", portion = null] = JSON.parse(id);
    return this.outcome({ determination, norm, portion })?.withheld === false;
  }
  /** A cure, one that was ended too. */
  cure(id: string): CureShown | null {
    return this.#cures.has(id) ? null : this.#seen("cure", id, () => cureOf(this.state.given.effects, this.ctx, id));
  }
  /** Whether the call sees a cure, with what shows it, and may be told whether it stands. */
  seesCure(id: string): boolean {
    return this.cure(id) !== null && !this.isCureUntold(id);
  }
  /** Whether a cure's event was withdrawn for the call, as recorded by mistake, or every paper went by which it knew that: it
   *  isn't told then whether the cure stands, which may turn on a paper that it doesn't see. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  isCureUntold(id: string): boolean {
    const because = this.cure(id)?.because;
    return because === "event_withdrawn" || because === "act_gone";
  }
  /** Whether something turned on a cure that the call may not see: to it that never was, and nothing tells of it. */
  // canon:m3nb22 — A count is a disclosure
  turnsOnHiddenCure(turnedOn: readonly Named[]): boolean {
    return turnedOn.some(({ kind, id }) => kind === "cure" && !this.seesCure(id));
  }
  /** The same of what the record itself answers for: a norm, an entity, an event, a duty or a document. */
  seesHeld(id: string): boolean {
    const { record } = this.state.given;
    return this.#seen("document", id, () => heldAndVisible(record, this.ctx, id as Id<string>)) !== null;
  }
  /** Whether the call knew an event by the id that something kept then names it by, before it was joined to any other or by
   *  then: asked beside whether it sees the event, which it does of one joined to another by what that one's papers say. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  knew(event: string, at: Instant): boolean {
    return this.once(`knew ${event} ${at}`, () => {
      const { time } = this.state.given;
      const id = event as Id<string>;
      const isAlone = eventListed(time, this.ctx, id)?.aliases.some((one) => one.startsWith("EVT-")) === false;
      return isAlone || knownBy(time, this.ctx, id, at).length > 0;
    });
  }
  /** Whether the call sees a thing by the id that something kept then names it by. */
  sawThen(named: Named, rows: PlanRows, at: Instant): boolean {
    return this.sees(named, rows) && (named.kind !== "event" || this.knew(named.id, at));
  }
  /** Whether the call sees a matter of a plan it sees: by what the matter is about now. */
  seesMatter({ about }: Pick<MatterHeld, "about">): boolean {
    return this.seesAbout(about);
  }
  seesAbout(about: AboutHeld): boolean {
    return "question" in about ? this.question(about.question) !== null : this.outcome(about) !== null;
  }
  /** What a determination says of the norm a matter is about, or `null` where the call may not see either: a norm
   *  withheld is left out of its determination, and so is the matter. */
  outcome({ determination, norm, portion }: OfNorm): NormShown | null {
    const { norms = [] } = this.determination(determination) ?? {};
    return norms.find((one) => one.norm === norm && one.portion === portion) ?? null;
  }
}

/** What the whole record holds of what a call asks for, by which it is told that something is withheld and nothing more. */
export const wholeEyes = (eyes: Eyes): Eyes =>
  eyes.once("the whole record", () => new Eyes(eyes.state, eyes.state.given.whole(), null));

/** Gathers whether something was kept from a call, so that an answer says so and never what or how many. One made for
 *  part of an answer tells the whole. */
export class Withheld {
  #is = false;
  readonly #whole: Withheld | null;
  constructor(whole: Withheld | null = null) {
    this.#whole = whole;
  }
  get is(): boolean {
    return this.#is;
  }
  note(): void {
    this.#is = true;
    this.#whole?.note();
  }
  /** Notes that something is kept from the call, and stands for it in a list. */
  without(): readonly [] {
    this.note();
    return [];
  }
  /** Passes on what is seen, and notes what is not. */
  of<T>(seen: T | null): T | null {
    if (seen === null) this.note();
    return seen;
  }
  /** Keeps of a list what is seen, and notes that something was left out. */
  among<T>(all: readonly T[], sees: (one: T) => boolean): readonly T[] {
    const seen = all.filter(sees);
    if (seen.length < all.length) this.note();
    return seen;
  }
}

/** The matters of a plan that the call sees; whoever tells of the others says only that something is withheld. */
export const mattersSeen = (rows: PlanRows, eyes: Eyes): readonly MatterHeld[] =>
  rows.matters.filter((matter) => eyes.seesMatter(matter));

/** Whether a call is given a mark (the contract's rule "how a mark stands"): it sees the reply, which stands, and all
 *  that the change turned on, an event by the id it had then. A mark whose reply was taken back is gone for everybody. */
export function seesMark(rows: PlanRows, eyes: Eyes, mark: MarkHeld): boolean {
  const reply = eyes.entry(mark.reply);
  const { at } = rows.act(mark.act);
  return reply?.stands === true && mark.turnedOn.every((named) => eyes.sawThen(named, rows, at));
}
/** The marks that stand, as the call is given them, and the only ones an act of the caller's settles. Routes stand only
 *  of the latest reply that has any, among those the call is given, a settled one too. */
// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
export function marksStanding(rows: PlanRows, eyes: Eyes): readonly MarkHeld[] {
  const given = rows.marks.filter((mark) => seesMark(rows, eyes, mark));
  const routes = given.filter(({ marks }) => marks === "next_routes").at(-1);
  return given.filter((mark) => mark.settled === null && (mark.marks !== "next_routes" || mark === routes));
}

/** Whether a call may be told of an act at all. One on a matter it doesn't see is left out whole, and so is a mark it is
 *  not given, the judgment of a phase that a cure it doesn't see started, and the expunging of an act it is not told
 *  of. */
export function seesAct(rows: PlanRows, eyes: Eyes, act: ActHeld): boolean {
  const matter = act.on === null ? null : rows.matter(act.on);
  if (matter !== null && !eyes.seesMatter(matter)) return false;
  if (act.did === "marked") {
    const mark = rows.marks.find((one) => one.act === act.act);
    return mark !== undefined && seesMark(rows, eyes, mark);
  }
  if (act.did === "checkpoint_judged") {
    const judgment = rows.judgments.find((one) => one.act === act.act);
    return judgment !== undefined && !eyes.turnsOnHiddenCure(judgment.turnedOn);
  }
  if (act.did !== "expunged") return true;
  const gone = rows.actHeld(act.said.act);
  return gone !== null && seesAct(rows, eyes, gone);
}
