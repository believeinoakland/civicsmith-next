// Who sees a record, and what of what it names. Every read, list, item and refusal goes through here.
//
// Two contexts are used and never mixed: the caller's, for what is shown; and `whole`, the scheduler's own, for what is
// so and is shown to nobody.

import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { PieceNamed } from "@civicsmith/slice-content";
import type * as D from "@civicsmith/slice-determinations";
import { determinationSight } from "@civicsmith/slice-determinations";
import { type ProjectGate, tellsOfSource, thingsSeen } from "@civicsmith/slice-project-stances";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { eventWithdrawn } from "@civicsmith/substrate-time";
import { CONSEQUENCE_ID } from "./declare.ts";
import { type ConsequenceKept, type CureKept, consequenceKept, cureKept, replacedBy, type UndoneKept } from "./kept.ts";
import { type InLine, lineOf } from "./line.ts";
import type { State } from "./state.ts";
import { undoneNot } from "./undoing.ts";
import { accept, refuse } from "./values.ts";
import { actKept } from "./words.ts";

type Sight = NonNullable<ReturnType<typeof determinationSight>>;
type Named = { readonly norm: string; readonly portion: string | null };
/** What one call sees of a determination's project's work. Made anew in each transaction, since sight
 *  is asked as it stands. */
export class Eyes {
  readonly state: State;
  readonly ctx: CallContext;
  /** The determination that the record looked at hangs on. */
  readonly of: D.DeterminationId;
  readonly project: Id<string>;
  readonly gate: ProjectGate;
  /** Those of its line that the call is told are of its act (`determinationSight`). */
  readonly line: ReadonlySet<string>;
  readonly #seen = new Map<string, boolean>();
  readonly #told = new Map<string, boolean>();
  readonly #sight: Sight;
  /** `kept` are the documents of the determination's norms that are kept from the call, so each piece of one is too. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  constructor(state: State, ctx: CallContext, sight: Sight) {
    const { determination, gate, kept, line } = sight;
    this.state = state;
    this.ctx = ctx;
    this.of = determination;
    this.project = gate.project;
    this.gate = gate;
    this.#sight = sight;
    this.line = new Set(line);
    for (const document of kept) this.#seen.set(document, false);
  }
  /** Whether the call may be told that a norm of the determination wasn't followed, or once read so, as a part of a harm
   *  and a cure tell by being there. */
  // canon:m3nb22 — A count is a disclosure
  tellsOfBreach = (norm: Named): boolean => this.#mayTell(norm, "not_followed");
  /** The same of its having been followed, as a cure tells of a later act. */
  tellsFollowed = (norm: Named): boolean => this.#mayTell(norm, "followed");
  /** Whether a record that an act made is told, which tells that a norm reads so: as above; or, once the act's event was
   *  withdrawn for the call, or every paper by which it knew that was removed for good, where that might be told before and
   *  the record was made by then. Only who sees the event by another paper can have made a later one, which would tell of
   *  that paper. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  tellsRecord(act: string, norm: Named, that: "followed" | "not_followed"): boolean {
    if (this.#mayTell(norm, that)) return true;
    const before = this.#sight.toldBefore(norm, that);
    return before !== null && (actKept(this.state, act)?.at ?? before) < before;
  }
  /** What a record that is told only as before says of the act: that its event was withdrawn for the call, or that the papers
   *  went by which it knew that. */
  get became(): "event_withdrawn" | "act_gone" {
    return typeof this.#sight.act === "object" ? "event_withdrawn" : "act_gone";
  }
  #mayTell({ norm, portion }: Named, that: "followed" | "not_followed"): boolean {
    const key = JSON.stringify([norm, portion, that]);
    const tells = this.#told.get(key) ?? this.#sight.mayTell({ norm, portion }, that);
    this.#told.set(key, tells);
    return tells;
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
  evidence(given: readonly D.Evidence[]): readonly D.Evidence[] {
    return given.flatMap((one) => {
      const seen = "piece" in one ? this.piece(one.piece) : this.thing(one.question);
      return seen === null ? [] : [one];
    });
  }
}

/** What the call sees of a determination and of what hangs on it; or `null` for nothing. */
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
function eyesOn(state: State, ctx: CallContext, determination: unknown, asked = state.during(ctx)): Eyes | null {
  const sight = determinationSight(state.given.determinations, ctx, determination);
  return sight === null ? null : new Eyes(asked, ctx, sight);
}
/** The whole record's own sight on a determination, for what is so. */
export const wholeEyes = (state: State, determination: string): Eyes => {
  const eyes = eyesOn(state, state.given.whole(), determination, state);
  if (eyes === null) throw new TypeError("breach-effects: the scheduler's own context sees no such determination");
  return eyes;
};

export type Seen<Kept> = { readonly kept: Kept; readonly eyes: Eyes };
/** The only ways to a record for a call: one of a project it may not read is not there for it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function determinationSeen(state: State, ctx: CallContext, asked: unknown): Seen<InLine> | null {
  const eyes = eyesOn(state, ctx, asked);
  const kept =
    eyes === null ? undefined : lineOf(eyes.state, eyes.of).find(({ determination }) => determination === eyes.of);
  return kept === undefined || eyes === null ? null : { kept, eyes };
}
export function consequenceSeen(
  state: State,
  ctx: CallContext,
  asked: unknown,
): (Seen<ConsequenceKept> & { readonly of: InLine }) | null {
  const id = parseId(CONSEQUENCE_ID, asked);
  const kept = id.ok ? consequenceKept(state, id.value) : null;
  const of = kept === null ? null : determinationSeen(state, ctx, kept.determination);
  return kept === null || of === null || !of.eyes.tellsRecord(kept.act, kept, "not_followed")
    ? null
    : { kept, eyes: of.eyes, of: of.kept };
}
/** Which part took a part's place, as the call is told: none recorded since the act's event was withdrawn for it, or its
 *  papers went. */
export function replacedFor(eyes: Eyes, part: ConsequenceKept): ConsequenceKept["consequence"] | null {
  const by = replacedBy(eyes.state, part.consequence);
  const next = by === null || eyes.tellsOfBreach(part) ? null : consequenceKept(eyes.state, by);
  return next !== null && !eyes.tellsRecord(next.act, part, "not_followed") ? null : by;
}
/** The parts of these that a call may be told of, by its eyes on a determination of their line. */
export const partsTold = (eyes: Eyes, parts: readonly ConsequenceKept[]): readonly ConsequenceKept[] =>
  parts.filter((part) => eyes.tellsOfBreach(part));
/** What became for the call of the event of an act that a cure which it is told of joins, where how that act's norm reads
 *  isn't told it any more; `null` for neither act. That one was withdrawn goes before, since it can be brought back. */
export function actsBecame(state: State, ctx: CallContext, { breach, by, ...norm }: CureKept): Eyes["became"] | null {
  const broke = determinationSeen(state, ctx, breach)?.eyes;
  const later = "followed" in by ? determinationSeen(state, ctx, by.followed)?.eyes : undefined;
  const became = [
    ...(broke?.tellsOfBreach(norm) === false ? [broke.became] : []),
    ...(later?.tellsFollowed(norm) === false ? [later.became] : []),
  ];
  return became.find((one) => one === "event_withdrawn") ?? became[0] ?? null;
}
/** Whether the office's document was linked only once the event that told whose it is was withdrawn for the call, to which
 *  nothing else tells it: who sees that event by another paper alone can have linked it then, which would tell of the
 *  paper. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function isLinkedSince(state: State, ctx: CallContext, { cure }: CureKept, by: UndoneKept, act: InLine): boolean {
  if (ctx.class === "scheduler") return false;
  const withdrawn = eventWithdrawn(state.given.time, ctx, by.shownIn);
  const at = withdrawn.length === 0 ? undefined : actKept(state, cure)?.at;
  return (
    at !== undefined && withdrawn.every((one) => at >= one.at) && undoneNot(state, ctx, by, act) === "not_the_office"
  );
}
/** A cure is seen by who sees what it joins: both determinations, or the breach's and the office's document. To any other
 *  it is as none, so nothing tells that it is withheld. `eyes` are those on the breach's project, whose record it is. */
export function cureSeen(state: State, ctx: CallContext, asked: unknown): Seen<CureKept> | null {
  const kept = typeof asked === "string" ? cureKept(state, asked) : null;
  const breach = kept === null ? null : determinationSeen(state, ctx, kept.breach);
  if (kept === null || breach === null || !breach.eyes.tellsRecord(kept.cure, kept, "not_followed")) return null;
  const { by } = kept;
  if ("undone" in by)
    return breach.eyes.sees(by.undone.document) && !isLinkedSince(state, ctx, kept, by, breach.kept)
      ? { kept, eyes: breach.eyes }
      : null;
  const later = determinationSeen(state, ctx, by.followed);
  return later?.eyes.tellsRecord(kept.cure, kept, "followed") === true ? { kept, eyes: breach.eyes } : null;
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
