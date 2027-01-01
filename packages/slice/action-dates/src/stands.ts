// When a date is due and how it stands, worked out at each read. No day is stored.
import { type Due, due, setBy, type Undetermined } from "@civicsmith/found-civil-time";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundleHeld } from "@civicsmith/kernel-record";
import { type DueAsk, type DueDate, dueDate } from "@civicsmith/substrate-calendar";
import { eventOf, isDayUnfound } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { namedIn } from "./basis.ts";
import { type Days, dayIn, daysOf } from "./days.ts";
import type { Eyes } from "./eyes.ts";
import type { HeldClock } from "./held.ts";
import type { State } from "./state.ts";

/** When a day is due by its basis, as `substrate/calendar` counts it for this call. The other side's own day is stated,
 *  and counted by nobody. What `substrate/calendar` refuses is undetermined, and says why. */
// canon:qd7rb1 — Computed dates are derived, never stored, and no deadline is invented
export function dueOf(state: State, ctx: CallContext, basis: C.ClockBasis): DueDate {
  // canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
  if (basis.basis === "other_side") return due({ basis: "commitment", date: basis.date, citation: null });
  const counted = dueDate(state.given.calendar, ctx, basis as DueAsk);
  if (counted.ok) return counted.value;
  const rule = "rule" in basis ? basis.rule : "";
  const why: Undetermined["why"] =
    counted.code === "event_unknown" || counted.code === "when_stale"
      ? { code: "event_unresolved", fills: {} }
      : { code: "computation_absent", fills: { computation: rule } };
  return notTold(basis as DueAsk, why);
}
/** What the call is told went of the event that a date goes by, so that it may be counted from an older day. It is asked
 *  beside the date at each read, and nothing keeps it. */
// canon:tnxf4b — The removal of cited material is never silent
export function goneOf(state: State, ctx: CallContext, event: string | null): readonly RemovedNote[] {
  const held = event === null ? null : eventOf(state.given.time, ctx, event);
  return held?.ok ? held.value.removed : [];
}
/** Whether the passage that a basis cites gives its day, as its text is read now, whoever may see it; `null` where that
 *  can't be told, and for a basis that cites none. A reader that fails tells nothing either: else one text that it can't
 *  take would stop every look at the place it had reached, and with it the telling of every date. */
export function givenIn(state: State, basis: C.ClockBasis): boolean | null {
  if (!("cites" in basis)) return null;
  const at = basis.basis === "rule" ? basis.anchor.at : basis.date;
  const date = typeof at === "string" ? ({ value: at, precision: "second", zone: "UTC" } as const) : at;
  try {
    return state.days?.(state.given.whole(), basis.cites, date) ?? null;
  } catch {
    return null;
  }
}
/** The contract's `isDateUnfound`. Every reader goes by one finding of a passage; an event's day, and so what is found of
 *  it, is by the papers that the call sees. `was`: whether the passage was found not to give it when that could last be
 *  told and was kept, which holds where it can't be told now. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function isUnfound(state: State, ctx: CallContext, basis: C.ClockBasis, was = false): boolean {
  if ("cites" in basis) {
    const given = givenIn(state, basis);
    // What the text says now goes first. What nobody can look up any more is held against nobody.
    return given === false || (given === null && (was || !bundleHeld(state.given.record, basis.cites.document)));
  }
  const { event } = namedIn(basis);
  const held = event === null ? null : eventOf(state.given.time, ctx, event);
  return held?.ok === true && isDayUnfound(state.given.time, ctx, held.value);
}
/** When a date is due, to this call, and whether that day was found missing, which is asked only where it is called for.
 *  Where the call may not see the passage and that gives no such day, or is gone, it is told what it is of an event
 *  it may not see, whatever the day: else it would learn what the passage says. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type DueSeen = { readonly due: DueDate | null; readonly unfound: () => boolean };
export function dueSeen(eyes: Eyes, date: HeldClock, basis: C.ClockBasis): DueSeen {
  const unfound = () => eyes.unfound(date);
  if (eyes.hides(date, date.event) || (eyes.hides(date, date.document) && unfound()))
    return { due: null, unfound: () => false };
  return { due: dueOf(eyes.state, eyes.ctx, basis), unfound };
}
const notTold = (basis: DueAsk, why: Undetermined["why"]): DueDate =>
  ({ undetermined: true, code: "fact_absent", why, ...setBy(basis as Parameters<typeof setBy>[0]) }) as DueDate;
/** A rule's date whose start nobody recorded: undetermined, naming the start it wants. */
export const startWanted = (start: string): DueDate =>
  notTold({ basis: "rule" } as unknown as DueAsk, { code: "event_unresolved", fills: { event: start } });
/** What is answered, always the same, of a date whose day isn't told to the call, or was found missing. */
export const DAY_UNTOLD: DueDate = notTold({ basis: "window" } as unknown as DueAsk, {
  code: "event_unresolved",
  fills: {},
});

/** The days it may fall on, or `null` where none is told. */
export const daysDue = (at: DueDate | null): Days | null => (at !== null && "due" in at ? daysOf(at.due as Due) : null);

type Facts = {
  readonly takenBack: boolean;
  readonly kept: "open" | "met" | "waived";
  readonly metOn: string | null;
  readonly due: DueDate | null;
  /** Whether the law it rests on ended before its day (`ended.ts`). */
  readonly ended: boolean;
  /** Whether its day was found missing from the words cited for it, which is dear to tell, so it is asked last. */
  readonly unfound: () => boolean;
  readonly days: Days | null;
  /** Today, in the zone the day is due in. */
  readonly today: string;
};
type Row = readonly [C.ClockStands, (at: Facts) => boolean];
/** How a date stands (the contract's rule): it reads as the first of these that fits. */
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
export const READS: readonly Row[] = Object.freeze<Row[]>([
  ["taken_back", (at) => at.takenBack],
  ["waived", (at) => at.kept === "waived"],
  // One that was not owed was not late.
  [
    "met_late",
    (at) =>
      at.kept === "met" &&
      !at.ended &&
      at.days !== null &&
      at.metOn !== null &&
      at.metOn > at.days.last &&
      !at.unfound(),
  ],
  ["met", (at) => at.kept === "met"],
  ["nothing_owed", (at) => at.due !== null && "nothingOwed" in at.due],
  // Nobody is late by a day that isn't in the words cited for it, and which came first, it or the law's end, can't be told.
  ["undetermined", (at) => at.days !== null && (at.ended || at.today > at.days.first) && at.unfound()],
  ["source_ended", (at) => at.ended],
  ["undetermined", (at) => at.days === null],
  ["overdue", (at) => at.days !== null && at.today > at.days.last],
  ["possibly_overdue", (at) => at.days !== null && at.today > at.days.first],
  ["pending", () => true],
]);
export function readsAs(state: State, at: Omit<Facts, "days" | "today">): C.ClockStands {
  const days = daysDue(at.due);
  const facts = { ...at, days, today: days === null ? "" : dayIn(state.instant(), days.zone) };
  return READS.find(([, fits]) => fits(facts))?.[0] ?? "undetermined";
}
