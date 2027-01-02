// How a determination stands: worked out at each read, from what is held now and what was pinned at the last look,
// whoever asks. Nothing here is stored.
import { canonicalJson, compareInstants, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { eventDateHeld, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { upwardMark } from "./above.ts";
import { answersPinned, heldFor, isBroken, readFor } from "./answers.ts";
import { type BodiesPin, bodiesPinned } from "./bodies.ts";
import { type Eyes, judgedEyes } from "./eyes.ts";
import { figureName, figurePin } from "./figures.ts";
import { findingNow } from "./findings.ts";
import type { Cause, StandingOf, StandingShown, StoodNow } from "./forms.ts";
import { goneFacts } from "./gone.ts";
import { type Grounds, groundsOf } from "./grounds.ts";
import {
  type DeterminationKept,
  determinationKept,
  latestLook,
  lineOf,
  type Pinned,
  restsAt,
  type StoodWhat,
  supersededBy,
} from "./kept.ts";
import { type Mark, mark } from "./moves.ts";
import { actDay, type Bound, boundBy } from "./norms.ts";
import type { QuestionPin } from "./questions.ts";
import { eventNow, isOurs, knewEvent, knewUntil, lostBy, normKey, withdrawnAt } from "./spelling.ts";
import type { State } from "./state.ts";
import { actKept } from "./words.ts";

// ---- what stood at a look ----

/** What is pinned of a norm: what its owners' answers name, `null` where they couldn't be asked; how far the feeds went
 *  that tell what these turn on; what it turned on whether it was in force, and whether another version that the answer
 *  names was; what it turned on whether it bound the office; by what a change of it is told later (`grounds.ts`); by
 *  what a correction of an office is (`bodies.ts`); and the adoptions and impositions that were gone by then though no
 *  feed told it (`gone.ts`); and a mark of what the office was part of (`upwardMark`). It holds ids alone and no day, since a document that states one may go. */
// canon:2fvj3r — Expunging
export type NormPin = {
  readonly mark: Mark;
  readonly bound: Bound;
  readonly grounds: Grounds;
  readonly offices: BodiesPin;
  readonly gone: readonly string[];
  readonly upward: string;
};
const jsonOf = (pin: NormPin | QuestionPin): string => canonicalJson(pin as unknown as JsonValue);
export const pinIn = <T extends NormPin | QuestionPin>(pin: string): T => JSON.parse(pin) as T;

/** An event's participants, as they are compared: who and as what. */
export const tookPart = (
  participants: readonly { readonly entity: string; readonly role: string }[],
): readonly string[] => [...new Set(participants.map(({ entity, role }) => `${role} ${entity}`))].sort();
/** When an event happened and who took part as what, for a stamp. It is kept nowhere. */
export function eventReads(state: State, event: string): readonly unknown[] {
  const read = eventOf(state.given.time, state.given.whole(), event);
  return [eventDateHeld(state.given.time, event), read.ok ? tookPart(read.value.participants) : []];
}

export const stoodNow: StoodNow = (eyes, tx, stated, rests, questions) => {
  const { state } = eyes;
  const day = actDay(state, stated.event);
  const marked = mark(state, tx);
  const figures = stated.norms.flatMap(({ rows }) =>
    rows.flatMap(({ did }) => (did !== null && "calculation" in did ? [{ calculation: did.calculation }] : [])),
  );
  return [
    ...stated.norms.map((one) => {
      const bound = boundBy(state, one, stated, day);
      const grounds = groundsOf(state, state.given.whole(), one, stated.office);
      const leads = [...new Set(grounds.grounds.map(({ lead }) => lead))];
      const offices = bodiesPinned(state, one.norm);
      const gone = goneFacts(state, stated.office, leads).map(({ thing }) => thing);
      const upward = upwardMark(state, stated.office);
      return {
        what: "norm" as const,
        name: normKey(one.norm, one.portion),
        pin: jsonOf({ mark: marked, bound, grounds, offices, gone, upward }),
      };
    }),
    ...answersPinned(state, eyes.ctx, stated, stated.norms),
    ...figures.map((from) => ({ what: "figure" as const, name: figureName(from), pin: figurePin(state, from) })),
    ...rests.filter(isOurs).map(({ finding }) => ({
      what: "question" as const,
      name: finding,
      pin: jsonOf(questions.pinOf(eyes, finding)),
    })),
  ];
};

/** What stood of one thing at the latest look, or `null` for nothing. */
export const pinOf = (pins: readonly Pinned[], what: StoodWhat, name: string): string | null =>
  pins.find((one) => one.what === what && one.name === name)?.pin ?? null;

// ---- how it stands ----

/** The states of a determination, the first that fits: the table of the contract's head. */
const STATES = Object.freeze({
  superseded: (state: State, kept: DeterminationKept) => {
    const by = supersededBy(state, kept.determination);
    return by === null ? null : ({ is: "superseded", by } as const);
  },
  undetermined: (state: State, kept: DeterminationKept) => {
    const rests = restsAt(state, latestLook(state, kept.determination).act);
    const causes: readonly Cause[] = rests.flatMap(({ pin }) => {
      const { named, because } = findingNow(state, pin);
      return because.map((one) => ({ because: one, finding: named }));
    });
    return causes.length === 0 ? null : ({ is: "undetermined", causes } as const);
  },
  live: () => ({ is: "live" }) as const,
});
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:8ghvb1 — Undetermined is a first-class answer
export const standingOf: StandingOf = (state, kept) =>
  STATES.superseded(state, kept) ?? STATES.undetermined(state, kept) ?? STATES.live();

type OfAct = Pick<DeterminationKept, "event" | "act">;
const madeAt = (state: State, act: string): Instant => {
  const made = actKept(state, act);
  if (made === null) throw new TypeError("determinations: a determination no act made");
  return made.at;
};
/** Whether a call sees the event of a determination's act, as that was named when the determination was made. Where the whole
 *  record is read to judge by for the call (`judgedEyes`), one that was withdrawn for it is read as it was before another was
 *  joined into it, whose id the call reads that other by: nothing of this is shown. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isActSeen(eyes: Eyes, { event, act }: OfAct): boolean {
  const at = madeAt(eyes.state, act);
  if (eyes.act.seesEvent(event, at)) return true;
  const lost = eyes.act === eyes ? null : lostBy(eyes.act, event, at);
  return lost !== null && lost !== "gone";
}
/** The same as of the act of something else, whose event is the same one now: of one that the call had lost before the two
 *  were joined it is no such act. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const isActSeenAs = (eyes: Eyes, of: OfAct, other: string): boolean =>
  isActSeen(eyes, of) && knewEvent(eyes.act, of.event, madeAt(eyes.state, of.act), other);
/** The record by what is open to all of a project. */
export const ownSight = (state: State, project: Id<string>): CallContext =>
  ({
    ...state.given.whole(),
    sight: { projects: [project], skeleton: [], administers: false },
  }) as unknown as CallContext;
/** Whether whoever sees the project knew that event, by what is open to all of it: what a determination of any other tells
 *  isn't told to all there, though its papers are open and the event was joined to one that everybody sees. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isActOfAll(state: State, { project, event, act }: OfAct & { readonly project: Id<string> }): boolean {
  const [own, at] = [{ state, ctx: ownSight(state, project) }, madeAt(state, act)];
  return knewEvent(own, event, at) || lostBy(own, event, at) !== null;
}
/** How its norms read to a call, `null` for each where it doesn't see the act, whose day a reading would tell. */
export const readTold = (
  eyes: Eyes,
  kept: DeterminationKept,
  norms: Parameters<typeof readFor>[3],
): ReturnType<typeof readFor> =>
  isActSeen(eyes, kept) ? readFor(eyes.state, eyes.ctx, kept, norms) : norms.map(() => null);
/** What became for a call of the event of a determination's act (`ActToCall`). */
export function actToCall({ act: eyes }: Eyes, { event, act }: OfAct): C.ActToCall {
  const at = madeAt(eyes.state, act);
  if (!knewEvent(eyes, event, at)) return lostBy(eyes, event, at) ?? "unknown";
  // The event is among what the record lets the call see still, where it was withdrawn for it.
  const withdrawn = withdrawnAt(eyes.state, eyes.ctx, event);
  if (withdrawn !== null) return { withdrawn };
  return isActSeen(eyes, { event, act }) ? "seen" : "gone";
}
/** Whether that event, which the call knew, was withdrawn for it. */
export const isWithdrawnFor = (eyes: Eyes, of: OfAct): boolean => typeof actToCall(eyes, of) === "object";
/** Whether how the whole record reads the act's norms is to count for nothing as somebody is judged for: their sight has no
 *  event of it. One that they never knew and that was joined since to one that they see stands, and is kept from them by
 *  itself. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isActLost({ act: eyes }: Eyes, of: OfAct): boolean {
  const became = actToCall(eyes, of);
  if (became !== "unknown") return became !== "seen";
  const read = eventOf(eyes.state.given.time, eyes.ctx, eventNow(eyes.state, of.event));
  return !read.ok && read.code !== "when_stale";
}
/** Until when a call knew that event, which was withdrawn or is gone for it; `null` for any other, and where the record
 *  doesn't tell when its papers went. */
export function actUntil(eyes: Eyes, of: OfAct): Instant | null {
  const became = actToCall(eyes, of);
  if (became === "seen" || became === "unknown") return null;
  const until = knewUntil(eyes.act, of.event, madeAt(eyes.state, of.act));
  return typeof became === "object" ? (until ?? became.withdrawn) : until;
}
/** Whether a call is told of which act a determination is, and so in whose place it was made: not of one made since the
 *  act's event was withdrawn for it, or since the papers went by which it knew that, which only who sees another paper can
 *  have made. Where it isn't known when they went, it is told of the first of the line alone. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isActTold(eyes: Eyes, kept: OfAct & Pick<DeterminationKept, "supersedes">): boolean {
  const became = actToCall(eyes, kept);
  // The whole record's own context is kept from nothing.
  if (became === "seen" || became === "unknown" || eyes.act.ctx === eyes.state.given.whole()) return true;
  const until = actUntil(eyes, kept);
  return until === null ? kept.supersedes === null : compareInstants(madeAt(eyes.state, kept.act), until) < 0;
}
/** Whether a call is told that a determination is of an act whose event was withdrawn for it, so that it makes nothing more
 *  of that one. One made since reads to it as to who never saw the event, and is acted on alike. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const isOfWithdrawn = (eyes: Eyes, kept: DeterminationKept): boolean =>
  isWithdrawnFor(eyes, kept) && isActTold(eyes, kept);
/** The determinations of a line as a call is told them: those of which it is told that they are of one act, and apart from
 *  them those made since that act's event was withdrawn for it. */
export const lineTold = (eyes: Eyes, kept: DeterminationKept): readonly DeterminationKept[] =>
  lineOf(eyes.state, kept.line).filter((one) => isActTold(eyes, one) === isActTold(eyes, kept));
/** Whether all who see its project are told of which act it is. */
export const isToldToAll = (state: State, kept: DeterminationKept): boolean =>
  isActTold(judgedEyes(state, ownSight(state, kept.project), kept), kept);
/** How one stands as a call is told it: by one that it isn't told the act of, no place was taken but that of another such. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const standingTold = (eyes: Eyes, kept: DeterminationKept): ReturnType<StandingOf> => {
  const { state } = eyes;
  const stands = standingOf(state, kept);
  const later = stands.is === "superseded" ? determinationKept(state, stands.by) : null;
  const isTold = later === null || isActTold(eyes, later) || !isActTold(eyes, kept);
  return isTold ? stands : (STATES.undetermined(state, kept) ?? STATES.live());
};

// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:cyhzyr — Matter
/** The causes that the eyes may be told of, each once. */
export const causesTold = (eyes: Eyes, causes: readonly Cause[]): readonly C.Unsettled[] => [
  ...new Set(
    causes
      .filter(({ finding }) => eyes.sees(isOurs(finding) ? finding.finding : finding.work))
      .map(({ because }) => because),
  ),
];
export const standingShown: StandingShown = ({ eyes }, kept) => {
  const stands = standingTold(eyes, kept);
  if (stands.is !== "undetermined") return stands;
  // That it reads undetermined is one answer for everybody, and so is why: what is named is a finding that the
  // determination shows to whoever sees it, and never what moved it.
  return { is: "undetermined", because: causesTold(eyes, stands.causes) };
};

// ---- a breach ----

/** Whether a determination states now that the office didn't follow a norm. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
export function breachStandsOf(state: State, kept: DeterminationKept, within: CallContext | null): C.BreachStands {
  const { is } = standingOf(state, kept);
  if (is !== "live") return { is };
  const held = heldFor(state, kept, kept.norms, within);
  const norms = kept.norms.filter((_, at) => isBroken(held[at]?.reads)).map(({ norm, portion }) => ({ norm, portion }));
  return norms.length === 0 ? { is: "no_breach" } : { is: "live", norms };
}
