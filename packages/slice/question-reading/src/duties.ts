// A duty as it fell due, under a leg: by whose sight each thing is told of it. What is one for all, whether it stands and
// so what the leg counts for, goes by those who may read the finding and the duty; what became of it since the leg was
// judged goes by the call's own sight, with the day on which that was recorded for it. The whole record sees papers that
// not all of them may, so that alone says neither.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { LegTarget } from "@civicsmith/slice-basis";
import { type HeldLeg, type HeldQuestion, type TargetLimit, targetLimit } from "@civicsmith/slice-question-keeping";
import { occurrenceAt, type Transition } from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import { comparedOf, isNone, isRead, moveOf, NO_DUTY, type OccurrenceNow, onEvent } from "./now.ts";
import type { State } from "./state.ts";

type Duty = Extract<LegTarget, { readonly kind: "occurrence" }>;
type Read = {
  readonly now: NonNullable<OccurrenceNow>;
  /** The event that set it running, or would have; `null` where there is none, or that isn't told. */
  readonly startedBy: Id<string> | null;
  /** The changes recorded of it that are told to this sight, the oldest first. */
  readonly changes: readonly Transition[];
};

/** The duty by one sight; `null` where that doesn't have the obligation. */
async function readBy(
  state: State,
  sight: CallContext,
  { obligation, occurrence }: Pick<Duty, "obligation" | "occurrence">,
): Promise<Read | null> {
  const read = await occurrenceAt(state.given.obligations, sight, { obligation, occurrence, asOf: state.second() });
  if (!read.ok) {
    if (read.code === "date_malformed") throw new TypeError("question-reading: the present was refused as an instant");
    if (read.code === "obligation_unknown") return null;
    if (read.code === "occurrence_unread") return { now: "unread", startedBy: null, changes: [] };
  }
  const outside = !read.ok && "outside" in read ? read.outside : undefined;
  const notOwed = !read.ok && "notOwed" in read ? read.notOwed : undefined;
  const of = read.ok ? read.value.occurrence : (outside ?? notOwed);
  return {
    now: read.ok ? read.value : (outside ?? "unknown"),
    startedBy: of?.trigger.kind === "event" ? (of.trigger.ref as Id<string>) : null,
    changes: of?.transitions ?? [],
  };
}

/** By which sights a finding and a duty under it are read: each has one project of every limit that stands on either, so
 *  that whoever may read both sees at least as much as one of these. None where something of it was purged. Each stays the
 *  scheduler's call, since of a text kept inside the team only that call and a member's own are told of the sections, and
 *  so of when the law behind such a duty ended. */
// canon:wtjztg — The evidence stays shared, with named exceptions
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function readers(
  state: State,
  target: Duty,
  limitedTo: HeldQuestion["limitedTo"],
  startedBy: Id<string> | null,
): readonly CallContext[] {
  const { held } = state.given;
  const limits: readonly TargetLimit[] = [
    limitedTo,
    targetLimit(held, target),
    startedBy === null ? null : targetLimit(held, onEvent(target, startedBy)),
  ];
  let sets: readonly (readonly Id<string>[])[] = [[]];
  for (const limit of limits) {
    if (limit === "purged") return [];
    if (limit !== null)
      sets = sets.flatMap((set) =>
        set.some((one) => limit.includes(one)) ? [set] : limit.map((one) => [...set, one].sort()),
      );
  }
  const apart = new Map(sets.map((projects) => [projects.join(" "), projects]));
  return [...apart.values()].map(
    (projects) =>
      ({
        ...state.whole,
        sight: { projects, skeleton: [], administers: false },
      }) as unknown as CallContext,
  );
}

/** The duty as the letters of a finding go by it, the same whoever asks: as the whole record has it; and where that has no
 *  such duty, as whoever may read the finding and the duty has it by what they see. So it is none only where it is none to
 *  each of them, and that a paper which not all of them may see takes it away changes no letter and tells nobody. One that
 *  an amount leaves out is told of as withheld (`isWithheld`), and is none here. `startedBy` is the event it was last known
 *  to be set running by. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:xpbt1b — What would fall due after its source ended is no longer owed
export async function dutyRead(
  state: State,
  target: Duty,
  limitedTo: HeldQuestion["limitedTo"],
  startedBy: Id<string> | null,
): Promise<NonNullable<OccurrenceNow>> {
  const whole = await readBy(state, state.whole, target);
  if (whole === null) return "unknown";
  if (whole.now !== "unknown") return whole.now;
  let isUnread = false;
  for (const sight of readers(state, target, limitedTo, whole.startedBy ?? startedBy)) {
    const now = (await readBy(state, sight, target))?.now ?? "unknown";
    if (isRead(now)) return now;
    isUnread ||= now === "unread";
  }
  return isUnread ? "unread" : "unknown";
}

/** Whether the call reads that there is such a duty, whatever others are told of it. */
export async function isOwedTo(state: State, ctx: CallContext, target: LegTarget): Promise<boolean> {
  return target.kind === "occurrence" && isRead((await readBy(state, ctx, target))?.now ?? null);
}

/** How a duty stands: its state, or that there is none; `null` where that can't be told. */
const standsAs = (now: OccurrenceNow): string | null =>
  isRead(now) ? now.occurrence.state : isNone(now) ? NO_DUTY : null;

/** How a duty stands where that is the same to all who may read the finding and the duty; `null` where a paper that not
 *  all of them may see makes it otherwise to some. */
export async function standsForAll(
  state: State,
  target: Duty,
  limitedTo: HeldQuestion["limitedTo"],
  startedBy: Id<string> | null,
): Promise<string | null> {
  const whole = await readBy(state, state.whole, target);
  const stands = whole && standsAs(whole.now);
  for (const sight of readers(state, target, limitedTo, whole?.startedBy ?? startedBy))
    if (standsAs((await readBy(state, sight, target))?.now ?? null) !== stands) return null;
  return stands;
}

/** What became of the duty a leg names since that was judged, by what this call may see, and with the day on which the
 *  change was recorded for it: that it stands otherwise, or that there is none. Where it stood otherwise to some already,
 *  how it stood to this call isn't known, so only a change recorded for it since then is told. That there is none is told
 *  also where it was so to this call before, since whoever cited it had one. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:m3nb22 — A count is a disclosure
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
export async function dutyTold(
  state: State,
  ctx: CallContext,
  { target, at, stood }: Pick<HeldLeg, "target" | "at" | "stood">,
): Promise<readonly C.LegCondition[]> {
  if (target.kind !== "occurrence") return [];
  const read = await readBy(state, ctx, target);
  const stands = read && standsAs(read.now);
  if (read === null || stands === null) return [];
  const before = comparedOf(stood?.compared);
  const last = read.changes.at(-1);
  const recorded = last?.state === (stands === NO_DUTY ? "discharged" : stands) ? last.at : null;
  const told = (what: C.LegConditionCode, since: Instant | null, by: string | null): readonly C.LegCondition[] => [
    { what, since, move: moveOf(what, target, by) },
  ];
  if (stands === NO_DUTY) return before?.state === NO_DUTY ? [] : told("gone", recorded, recorded);
  const known = before?.known ?? Date.parse(at);
  const since = recorded !== null && Date.parse(recorded) > known ? recorded : null;
  // A leg from before it was kept when that was judged says nothing of whether it stood so to all.
  const stoodAs = before?.known === undefined ? null : (before.state ?? null);
  return (stoodAs === null ? since !== null : stands !== stoodAs)
    ? told("occurrence_moved", since, since ?? stands)
    : [];
}
