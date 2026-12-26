// Who sees a record, and what of what it names. Every read, list, item and refusal goes through here.
//
// Two contexts are used and never mixed: the caller's, for what is shown; and `whole`, the scheduler's own, for what is
// so and is shown to nobody.
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { PieceNamed } from "@civicsmith/slice-content";
import { gate, type ProjectGate, tellsOfSource, thingsSeen } from "@civicsmith/slice-project-stances";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { type NormId, normDocuments } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { CONSEQUENCE_ID, DETERMINATION_ID } from "./declare.ts";
import {
  type ConsequenceKept,
  type CureKept,
  consequenceKept,
  cureKept,
  type DeterminationKept,
  determinationKept,
} from "./kept.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

const textIn = (state: State, ctx: CallContext, norm: string): readonly string[] => {
  const read = normDocuments(state.given.norms, ctx, norm as NormId);
  return read.ok ? read.value : [];
};
/** What one call sees of one project's work. Made anew in each transaction, since sight is asked as it stands. */
export class Eyes {
  readonly state: State;
  readonly ctx: CallContext;
  readonly project: Id<string>;
  readonly gate: ProjectGate;
  readonly #seen = new Map<string, boolean>();
  /** `norms` are those that the record looked at names: where a text of one is kept from the call, so is each piece of
   *  it, as the norms' own reads keep where that text is. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  constructor(state: State, ctx: CallContext, given: ProjectGate, norms: readonly { readonly norm: string }[] = []) {
    this.state = state;
    this.ctx = ctx;
    this.project = given.project;
    this.gate = given;
    for (const { norm } of norms) {
      const [told, held] = [ctx, state.given.whole()].map((call) => textIn(state, call, norm));
      for (const document of held ?? []) if (!told?.includes(document)) this.#seen.set(document, false);
    }
  }
  /** Whether what an act wrote, or a thing, would tell of a source to a caller let in by a published case alone. */
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  tellsOfSource(what: string): boolean {
    return this.gate.reads === "opened" && tellsOfSource(this.state.given.stances, this.project, what, []);
  }
  /** Whether a thing the record holds may be named to the call. One that is gone, and that the call could see as it
   *  went, is named still. */
  sees(thing: string): boolean {
    const held = this.#seen.get(thing);
    if (held !== undefined) return held;
    const [stands] = thingsSeen(this.state.given.stances, this.ctx, [thing as Id<string>]);
    const sees = (stands === "seen" || stands === "gone") && !this.tellsOfSource(thing);
    this.#seen.set(thing, sees);
    return sees;
  }
  /** Whether an entity may be named. The registry's entities are no things of the record's, and none is hidden. */
  seesEntity(entity: string): boolean {
    return entityOf(this.state.given.entities, this.ctx, entity).ok && !this.tellsOfSource(entity);
  }
  /** Begins an answer about one record. */
  showing(): Showing {
    return new Showing(this);
  }
}

/** One answer being made about one record. Whatever it leaves out it says that it withheld, never what or how many, so
 *  an answer reads `withheld` once all of it is made. */
export class Showing {
  readonly eyes: Eyes;
  withheld = false;
  constructor(eyes: Eyes) {
    this.eyes = eyes;
  }
  /** Says that something was left out that this didn't leave out itself. */
  leaveOut(): null {
    this.withheld = true;
    return null;
  }
  thing<T extends string>(id: T): T | null {
    return this.eyes.sees(id) ? id : this.leaveOut();
  }
  entity(id: EntityId): EntityId | null {
    return this.eyes.seesEntity(id) ? id : this.leaveOut();
  }
  /** A piece is seen as its document is. */
  piece(piece: PieceNamed): PieceNamed | null {
    return this.eyes.sees(piece.document) ? piece : this.leaveOut();
  }
  pieces(pieces: readonly PieceNamed[]): readonly PieceNamed[] {
    return pieces.flatMap((piece) => this.piece(piece) ?? []);
  }
  evidence(given: readonly C.Evidence[]): readonly C.Evidence[] {
    return given.flatMap((one) => {
      const seen = "piece" in one ? this.piece(one.piece) : this.thing(one.question);
      return seen === null ? [] : [one];
    });
  }
}

/** What the call sees of a project's work, and of the norms that a record of it names; or `null` for nothing. */
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export function eyesOn(
  state: State,
  ctx: CallContext,
  project: unknown,
  norms?: readonly { readonly norm: string }[],
): Eyes | null {
  const answered = gate(state.given.stances, ctx, project);
  return answered.ok ? new Eyes(state, ctx, answered.value, norms) : null;
}
/** The whole record's own sight on a project, for what is so. */
export const wholeEyes = (state: State, project: Id<string>): Eyes => {
  const eyes = eyesOn(state, state.given.whole(), project);
  if (eyes === null) throw new TypeError("determinations: the scheduler's own context sees no such project");
  return eyes;
};

export type Seen<Kept> = { readonly kept: Kept; readonly eyes: Eyes };
/** The only ways to a record for a call: one of a project it may not read is not there for it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function determinationSeen(state: State, ctx: CallContext, asked: unknown): Seen<DeterminationKept> | null {
  const id = parseId(DETERMINATION_ID, asked);
  const kept = id.ok ? determinationKept(state, id.value) : null;
  const eyes = kept === null ? null : eyesOn(state, ctx, kept.project, kept.norms);
  return kept === null || eyes === null ? null : { kept, eyes };
}
export function consequenceSeen(
  state: State,
  ctx: CallContext,
  asked: unknown,
): (Seen<ConsequenceKept> & { readonly of: DeterminationKept }) | null {
  const id = parseId(CONSEQUENCE_ID, asked);
  const kept = id.ok ? consequenceKept(state, id.value) : null;
  const of = kept === null ? null : determinationSeen(state, ctx, kept.determination);
  return kept === null || of === null ? null : { kept, eyes: of.eyes, of: of.kept };
}
/** A cure is seen by who sees both its determinations. To any other it is as none, so nothing tells that it is
 *  withheld. `eyes` are those on the breach's project, whose record it is. */
export function cureSeen(state: State, ctx: CallContext, asked: unknown): Seen<CureKept> | null {
  const kept = typeof asked === "string" ? cureKept(state, asked) : null;
  const breach = kept === null ? null : determinationSeen(state, ctx, kept.breach);
  const by = kept === null || breach === null ? null : determinationSeen(state, ctx, kept.by);
  return kept === null || breach === null || by === null ? null : { kept, eyes: breach.eyes };
}

// ---- who may act ----

/** The codes by which an act is refused before what it states is read. */
export type ActorRefused = NotASession | CapabilityMissing | PositionCode;
/** Why a call is no member's own act, whatever it is on: ops admit the class, and the package judges the rest. */
// canon:6yerxn — A member takes every act that commits the team
export function actorRefused(state: State, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}
/** Whether whoever sees a record may act on it: they have joined its project. Asked once the record was found seen, so
 *  that one hidden from the caller answers as unknown and never by their place. */
export function mayAct(eyes: Eyes): Outcome<true, ActorRefused> {
  const { acts } = eyes.gate;
  return acts.may ? accept(true) : refuse(acts.why);
}
/** The eyes of a member who acts in a project they name, or why they can't. */
export function actingIn(state: State, ctx: CallContext, project: unknown): Outcome<Eyes, ActorRefused> {
  const refused = actorRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const answered = gate(state.given.stances, ctx, project);
  if (!answered.ok) return refuse(answered.code);
  const eyes = new Eyes(state, ctx, answered.value);
  const may = mayAct(eyes);
  return may.ok ? accept(eyes) : may;
}
