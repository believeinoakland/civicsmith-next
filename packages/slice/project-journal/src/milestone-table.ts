// How a milestone stands, and how a reminder of one does, each as one table, by which everything here reads them. Pure:
// what each thing waited for is, and who may see it, is found by `milestones.ts`.
import type { StanceState } from "@civicsmith/slice-project-stances";
import type { StepState } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";

/** What may be known of one thing a milestone waits for: of a question where the project stands on it, or `gone` where
 *  the record holds it no longer and the project had not concluded on it; of a step its state, or `deleted`. */
export type Known = { readonly question: StanceState | "gone" } | { readonly step: StepState | "deleted" };
type ItemStands = C.WaitsForShown["stands"];

// canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
export const WAITED: {
  readonly question: Readonly<Record<StanceState | "gone", ItemStands>>;
  readonly step: Readonly<Record<StepState | "deleted", ItemStands>>;
} = Object.freeze({
  question: Object.freeze({
    open: "not_yet",
    concluded: "done",
    deferred: "stuck",
    dismissed: "stuck",
    left: "stuck",
    gone: "stuck",
  }),
  step: Object.freeze({
    planned: "not_yet",
    under_way: "not_yet",
    ended: "done",
    set_aside: "stuck",
    deleted: "stuck",
  }),
});
export const itemStands = (known: Known): ItemStands =>
  "question" in known ? WAITED.question[known.question] : WAITED.step[known.step];

/** What a milestone's standing turns on: whether it was taken off whole, how each thing it waits for that is shown
 *  stands, and whether something that it waits for, or that was taken off it, is withheld. */
export type Standing = { readonly off: boolean; readonly shown: readonly ItemStands[]; readonly withheld: boolean };

/** The first line that fits answers. */
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
const STANDS: readonly (readonly [stands: C.Milestone["stands"], fits: (of: Standing) => boolean])[] = [
  ["taken_off", ({ off }) => off],
  ["stuck", ({ shown }) => shown.includes("stuck")],
  ["undetermined", ({ withheld }) => withheld],
  ["met", ({ shown }) => shown.length > 0 && shown.every((one) => one === "done")],
  ["open", () => true],
];
export const milestoneStands = (of: Standing): C.Milestone["stands"] =>
  STANDS.find(([, fits]) => fits(of))?.[0] ?? "open";

/** How a milestone's day looks today: only what the reader is shown makes it overdue. */
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
export function dayLooks(of: Standing, day: string, today: string, nears: number): C.Milestone["looks"] {
  const stands = milestoneStands(of);
  if (stands === "met" || stands === "taken_off") return null;
  if (day < today) return of.shown.some((one) => one !== "done") ? "overdue" : null;
  return daysBetween(today, day) <= nears ? "nearing" : "ahead";
}
const daysBetween = (from: string, to: string): number =>
  (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000;

/** How a reminder stands: `none`; `set`, for a day to come; `due`, from that day; `ended`, once its member has left,
 *  though they are back. */
export type ReminderState = "none" | "set" | "due" | "ended";
/** What moves a reminder: its member asks to be reminded on a day, or on none; that day comes; they leave. */
export type ReminderEvent = "asked" | "asked_none" | "day_came" | "left";
/** What each moves it to; one with no word changes nothing. A day already come is `set` and `due` at once. */
export const REMINDER: Readonly<Record<ReminderState, Readonly<Partial<Record<ReminderEvent, ReminderState>>>>> =
  Object.freeze({
    none: { asked: "set" },
    set: { asked: "set", asked_none: "none", day_came: "due", left: "ended" },
    due: { asked: "set", asked_none: "none", left: "ended" },
    ended: { asked: "set", asked_none: "none" },
  });
/** Where a reminder kept stands now, worked out by that table from what is kept: its day, and since when its member had
 *  been in the project without a break as they set it, beside since when they have now, `null` while they are out. */
export function reminderStands(
  kept: { readonly on: string; readonly joinedSince: string } | null,
  now: { readonly today: string; readonly joinedSince: string | null },
): ReminderState {
  let state: ReminderState = "none";
  const move = (event: ReminderEvent) => {
    state = REMINDER[state][event] ?? state;
  };
  if (kept === null) return state;
  move("asked");
  if (kept.on <= now.today) move("day_came");
  if (kept.joinedSince !== now.joinedSince) move("left");
  return state;
}
