// One spelling of each thing that is compared: a finding, a norm with its portion, an event, an office. Two things are
// one here, or nowhere.
import { parsePortionPath } from "@civicsmith/found-passages";
import { canonicalJson, compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { expungedAt, originalsGone } from "@civicsmith/kernel-record";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import type { EntityId } from "@civicsmith/substrate-entities";
import { officeReadAs } from "@civicsmith/substrate-organisations";
import {
  type EventId,
  eventKnownAs,
  eventLost,
  eventOf,
  eventWithdrawn,
  knownBy,
  knownByEach,
} from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";

/** The whole norm and a portion of it are two, and a portion is its parsed path. */
export const normKey = (norm: string, portion: string | null): string => canonicalJson([norm, portion]);
/** The same of a portion as it was asked for, in whichever spelling; one that isn't well formed is as it was given. */
export function normAsked(norm: string, portion: string | null): string {
  const path = portion === null ? null : parsePortionPath(portion);
  return normKey(norm, path?.ok ? path.path : portion);
}
export const sameNorm = (
  one: { readonly norm: string; readonly portion: string | null },
  other: { readonly norm: string; readonly portion: string | null },
): boolean => normKey(one.norm, one.portion) === normKey(other.norm, other.portion);

/** What names a finding, by its arm: `work`, what holds it (an edition of a case, a prepared case, an edition of
 *  another team's), and `finding`, its id there. The arm is part of the name, since another team's id may be spelled
 *  as one of ours. */
export type FindingNamed = {
  readonly arm: "published" | "held" | "accepted";
  readonly work: string;
  readonly finding: string;
};
export function findingNamed(asked: C.FindingAsked): FindingNamed {
  switch (asked.from) {
    case "published":
      return { arm: "published", work: editionNamed(asked.case, asked.edition), finding: asked.finding };
    case "held":
      return { arm: "held", work: asked.preparation, finding: asked.finding };
    case "accepted":
      return { arm: "accepted", work: asked.imported, finding: asked.finding };
  }
}
export const editionNamed = (published: string, edition: number): string => `${published}@${edition}`;
export const findingKey = ({ arm, work, finding }: FindingNamed): string => canonicalJson([arm, work, finding]);
/** Whether a finding is one the team's own cases publish, whose id is a question of the team's. */
export const isOurs = (named: FindingNamed): boolean => named.arm !== "accepted";

/** An event is the one its owner reads for the id today, since events are merged, or read before it was withdrawn, so that
 *  the id tells nobody whether anything hidden still holds it; an id it doesn't read is itself. It is asked for what is so,
 *  never for what a call may see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function eventNow({ given: { time, whole } }: State, event: string): EventId {
  const read = eventOf(time, whole(), event);
  return read.ok ? read.value.id : (eventWithdrawn(time, whole(), event)[0]?.event ?? (event as EventId));
}
/** The same as a call is told it: by an id that it knew the event by, the one it has now if that is such, so that none
 *  tells that another was joined to it; and of one that it sees no more since that was withdrawn, the id that it had then. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const eventTold = (
  { state, ctx }: { readonly state: State; readonly ctx: CallContext },
  event: string,
): EventId => {
  const { time } = state.given;
  return eventKnownAs(time, ctx, eventWithdrawn(time, ctx, event)[0]?.event ?? eventNow(state, event));
};
/** Whether a call knew an event by the id that something kept then names it by: by any paper, before another event was
 *  joined to it or by that instant. Whether it sees the event now is asked beside it. Where that thing is to be told of
 *  the event of something else (`as`), one that the call had lost before the two were joined is another to it still. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const knewEvent = (
  { state, ctx }: { readonly state: State; readonly ctx: CallContext },
  event: string,
  at: Instant | null,
  as: string | null = null,
): boolean =>
  knownBy(state.given.time, ctx, event as Id<string>, at, as === null ? undefined : eventNow(state, as)).length > 0;
/** The same, by a paper that it sees still, or by what rests on none. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function seesStill(
  { state: { given }, ctx }: { readonly state: State; readonly ctx: CallContext },
  event: string,
  at: Instant,
): boolean {
  return knownBy(given.time, ctx, event as Id<string>, at).some((papers) =>
    thingsSeen(given.stances, ctx, papers).every((one) => one === "seen"),
  );
}
/** Whether anything of an event that a call is found to see is still held for it, or was withdrawn as that one's own: what was
 *  withdrawn of another, which this one was joined to since, is nothing of it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isOfCall({ state, ctx }: { readonly state: State; readonly ctx: CallContext }, event: string): boolean {
  const { time } = state.given;
  const read = eventOf(time, ctx, event);
  return read.ok || read.code !== "event_unknown" || eventWithdrawn(time, ctx, event).length > 0;
}
/** When the last of what a call could see of an act's event was withdrawn, as recorded by mistake, where it sees nothing else
 *  of it; or `null`. How the act's norms read is withheld from that call then, the same whether or not a paper that it may
 *  not see still holds the event. The whole record's own context is kept from nothing. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const withdrawnAt = ({ given }: State, ctx: CallContext, event: string): Instant | null =>
  ctx === given.whole()
    ? null
    : (eventWithdrawn(given.time, ctx, event)
        .map(({ at }) => at)
        .sort()
        .at(-1) ?? null);
/** Those of some instants that there are, by the time they name. */
const inOrder = (all: readonly (Instant | null | undefined)[]): readonly Instant[] =>
  all.flatMap((at) => at ?? []).sort(compareInstants);
/** By which papers a call knew an event by the id that something kept at an instant names it by, as `knownByEach` of
 *  `substrate/time`. Of one that it had lost as another was joined into it, by whose id it reads that other since, they are
 *  those of the whole record's that it sees, or could see as they went. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function papersKnown(
  { state: { given }, ctx }: { readonly state: State; readonly ctx: CallContext },
  event: string,
  at: Instant,
): ReturnType<typeof knownByEach> {
  const { time, stances, whole } = given;
  const id = event as Id<string>;
  if (eventLost(time, ctx, id, at) === null) return knownByEach(time, ctx, id, at);
  return knownByEach(time, whole(), id, at).filter(({ documents }) =>
    thingsSeen(stances, ctx, documents).every((one) => one === "seen" || one === "gone"),
  );
}
/** What became of an event for a call that had lost it as another was joined into it, where something kept at an instant names
 *  it by the id that both have since: when the last of it was withdrawn, or that it is gone; `null` for any other. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function lostBy(
  eyes: { readonly state: State; readonly ctx: CallContext },
  event: string,
  at: Instant,
): "gone" | { readonly withdrawn: Instant } | null {
  const lost = eventLost(eyes.state.given.time, eyes.ctx, event as Id<string>, at);
  if (lost !== "withdrawn") return lost;
  const withdrawn = inOrder(papersKnown(eyes, event, at).map((one) => one.withdrawn)).at(-1);
  return withdrawn === undefined ? "gone" : { withdrawn };
}
/** Until when a call knew an event by the id that something kept at an instant names it by, once it does no more: until the
 *  last of its papers was lost to it, each as it was withdrawn or as its document went, whichever was first. `null` where the
 *  record doesn't tell it of each, as of one purged that nobody had withdrawn. A document went when the file that it was read
 *  in gave way, though it was held still and only removed later: by the first that did since that instant, so never later
 *  than it was. */
export function knewUntil(
  { state, ctx }: { readonly state: State; readonly ctx: CallContext },
  event: string,
  at: Instant,
): Instant | null {
  const { given } = state;
  const went = (document: Id<string>) => [
    originalsGone(given.record, document).find((one) => compareInstants(one.at, at) > 0)?.at,
    expungedAt(given.record, document),
  ];
  const each = papersKnown({ state, ctx }, event, at).map(
    ({ documents, withdrawn }) => inOrder([withdrawn, ...documents.flatMap(went)])[0] ?? null,
  );
  return each.includes(null) ? null : (inOrder(each).at(-1) ?? null);
}
/** Whether what was recorded of an act at an instant tells a call which event that is: not once the event was withdrawn for
 *  the call and it knew it by no other paper by then, since only who sees it by another can have recorded it, which would
 *  tell of that one. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function tellsOfAct(
  { state, ctx }: { readonly state: State; readonly ctx: CallContext },
  event: string,
  at: Instant,
): boolean {
  const withdrawn = withdrawnAt(state, ctx, event);
  return withdrawn === null || compareInstants(at, knewUntil({ state, ctx }, event, at) ?? withdrawn) < 0;
}
/** An office is the one the record reads in a corrected one's place. */
export const officeNow = (state: State, office: string): EntityId =>
  officeReadAs(state.given.organisations, office as EntityId);
/** What tells whether a body is the office, by whichever of its ids. */
export function isOffice(state: State, office: string): (body: string) => boolean {
  const now = officeNow(state, office);
  return (body) => officeNow(state, body) === now;
}
export const sameAct = (
  state: State,
  one: { readonly event: string; readonly office: string },
  other: { readonly event: string; readonly office: string },
): boolean =>
  eventNow(state, one.event) === eventNow(state, other.event) &&
  officeNow(state, one.office) === officeNow(state, other.office);
