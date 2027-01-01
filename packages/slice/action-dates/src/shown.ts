// A date as a call sees it, worked out at each read.

import { type StepId, stepOf } from "@civicsmith/slice-steps";
import type { DueDate } from "@civicsmith/substrate-calendar";
import type { AsJson } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { basisKnown } from "./basis.ts";
import type { Days } from "./days.ts";
import { endedOf } from "./ended.ts";
import { Eyes } from "./eyes.ts";
import { type HeldClock, SLOTS, wordsIn } from "./held.ts";
import { reminderOf } from "./reminders.ts";
import { repliedTo } from "./replied.ts";
import { type DueSeen, daysDue, dueSeen, goneOf, readsAs } from "./stands.ts";
import { isSession, type State } from "./state.ts";
import { teller } from "./teller.ts";
import { isObject } from "./values.ts";

/** A date's basis whole, with what the member wrote in it, blank once that is expunged. */
export const basisOf = (state: State, date: HeldClock): C.ClockBasis =>
  date.basis.basis === "dependency"
    ? { ...date.basis, why: wordsIn(state, { act: date.act, slot: SLOTS.because })?.words ?? "" }
    : date.basis;

/** Whether what carries a date, or states it for the other side, was taken back. */
export const takenBack = (eyes: Eyes, { entry, said }: HeldClock): boolean =>
  [entry, said].some((id) => id !== null && eyes.entry(id)?.stands === false);

/** A date's day and how it stands, to this call. */
export type Reading = {
  readonly due: DueDate | null;
  readonly days: Days | null;
  readonly stands: C.ClockStands;
  readonly ended: C.DateSourceEnded | null;
  /** Whether its day was found missing from the words cited for it. */
  readonly unfound: () => boolean;
};
/** When it is due, as the call is told it, which `readingOf` takes where it was asked before. */
export const seenOf = (eyes: Eyes, date: HeldClock): DueSeen => dueSeen(eyes, date, basisOf(eyes.state, date));
/** `ended` is worked out from the action, which is dear to read of every date there is: whoever asks of all of them leaves
 *  it out (`false`), and asks `endedOf` of those that would be told. */
export function readingOf(eyes: Eyes, date: HeldClock, asksEnded = true, seen = seenOf(eyes, date)): Reading {
  const { due, unfound } = seen;
  const days = daysDue(due);
  const ended = asksEnded ? endedOf(eyes, date, days) : null;
  const stands = readsAs(eyes.state, {
    takenBack: takenBack(eyes, date),
    kept: date.settled?.as ?? "open",
    metOn: date.settled?.on ?? null,
    due,
    ended: ended !== null,
    unfound,
  });
  return { due, days, stands, ended: ended !== null && unfound() ? null : ended, unfound };
}

/** The step whose own day a date stands for: that the action was started for, where that day is the date's. */
// canon:xenz0n — One date gives one reminder
export function stepOn(eyes: Eyes, date: HeldClock, days: Days | null): StepId | null {
  const step = eyes.action(date.action)?.step ?? null;
  if (step === null || days === null) return null;
  const held = stepOf(eyes.state.given.steps, eyes.ctx, step);
  return held.ok && held.value.day?.day === days.last && days.first === days.last ? step : null;
}
const without = (due: DueDate | null, part: "citation" | "why"): DueDate | null =>
  due !== null && "trace" in due && isObject(due.trace) && part in due.trace
    ? ({ ...due, trace: { ...due.trace, [part]: null } } as unknown as DueDate)
    : due;

/** A date, but for which duty tells of it, as `clockOf` answers it, or `null` where the call may not see its action. */
export function clockHeld(eyes: Eyes, date: HeldClock): C.ClockHeld | null {
  const { state, ctx } = eyes;
  const action = eyes.action(date.action);
  if (action === null) return null;
  const { due, days, stands, ended, unfound } = readingOf(eyes, date);
  const isDueUnfound = days !== null && unfound();
  // Nobody would tell of a step's own day if a date held it that is never told as passed. Once met, nothing is to be told.
  const held = isDueUnfound && stands !== "met" ? null : days;
  const uncited = eyes.hides(date, date.document);
  const undated = eyes.hidesEvent(date);
  const says = eyes.written(date, { act: date.act, slot: SLOTS.says });
  const why = date.settled?.why === null || date.settled === null ? null : eyes.written(date, date.settled.why);
  const because = date.basis.basis === "dependency" ? eyes.written(date, { act: date.act, slot: SLOTS.because }) : null;
  const basis = uncited || undated ? null : basisKnown(eyes, basisOf(state, date));
  const shownBasis =
    basis !== null && because?.hidden === true && basis.basis === "dependency" ? { ...basis, why: "" } : basis;
  const cited = uncited ? without(due, "citation") : due;
  const law = action.laws.find((one) => one.law === date.law) ?? null;
  const step = stepOn(eyes, date, held);
  // Whether the action's step or the law's norm is what is kept from the call is told by who sees everything.
  const kept = action.withheld ? new Eyes(state, state.given.whole()) : null;
  const unseen =
    kept !== null &&
    ((step === null && stepOn(kept, date, held) !== null) ||
      (law !== null &&
        law.norm === null &&
        kept.action(date.action)?.laws.some((one) => one.law === law.law && one.norm !== null) === true));
  const over = date.settled !== null || stands === "taken_back";
  return {
    ...{ clock: date.clock, action: date.action, entry: date.entry },
    says: says.written,
    basis: shownBasis as AsJson<C.ClockBasis> | null,
    removed: undated ? [] : goneOf(state, ctx, date.event).filter(({ document }) => !eyes.hides(date, document)),
    due: (because?.written.words === null ? without(cited, "why") : cited) as AsJson<DueDate> | null,
    ...(isDueUnfound ? { isDueUnfound } : {}),
    lawSets: date.basis.basis === "rule",
    ...{ owedBy: date.owedBy, law, stands, ended, metOn: date.settled?.on ?? null },
    replied: repliedTo(eyes, date, stands),
    why: why?.written ?? null,
    ...{ step, proposed: date.proposed, statedBy: date.by, at: date.at },
    reminder: isSession(ctx) ? reminderOf(state, date.clock, ctx.caller, over).on : null,
    withheld: uncited || undated || says.hidden || why?.hidden === true || because?.hidden === true || unseen,
  };
}
/** The same with the duty that tells of it to this call in this package's place: of one that is settled for good, was taken
 *  back, or whose law ended before its day, nothing tells any more. */
export async function clockShown(eyes: Eyes, date: HeldClock): Promise<C.ClockShown | null> {
  const held = clockHeld(eyes, date);
  if (held === null) return null;
  const isTold = date.settled === null && held.stands !== "taken_back" && held.stands !== "source_ended";
  const told = isTold ? teller(eyes, date) : null;
  return { ...held, toldBy: told };
}
