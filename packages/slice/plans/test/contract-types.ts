// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type { ClockShown } from "@civicsmith/slice-action-dates";
import type { registerMarkable, registerPlanReader } from "@civicsmith/slice-watches";
import type {
  closePlan,
  decideOptions,
  judgeCheckpoint,
  MatterAsked,
  MatterShown,
  MatterSupport,
  OptionAsked,
  OptionDate,
  OptionOrigin,
  PlanChange,
  PlanListed,
  PlanMark,
  PlanNote,
  PlanShown,
  PlanState,
  planMarkable,
  planReader,
  remindMeOfOption,
  startOption,
  takeUpItem,
  writeOption,
} from "../contract.ts";

/** What an op takes. */
type Takes<O> = O extends Op<infer Input, infer _Answer, infer _Refusal, infer _Class> ? Input : never;
/** What an op refuses with. */
type Refuses<O> = O extends Op<infer _Input, infer _Answer, infer Refusal, infer _Class> ? Refusal : never;
/** What an op does: looks, proposes or is a member's own act. */
type Does<O> = O extends Op<infer _Input, infer _Answer, infer _Refusal, infer Nature> ? Nature : never;

declare const reader: ReturnType<typeof planReader>;
declare const markable: ReturnType<typeof planMarkable>;
/** What this package gives of its plans is what `slice/following` takes. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export const read: Parameters<typeof registerPlanReader>[1] = reader;
// canon:yjtmcf — Watch mark
export const marked: Parameters<typeof registerMarkable>[2] = markable;

/** Choosing, starting, judging and closing are members' own acts. */
// canon:6yerxn — A member takes every act that commits the team
export const members: Does<typeof decideOptions | typeof startOption | typeof judgeCheckpoint | typeof closePlan> =
  "authored";

/** An option has no place for a cost, somebody to do it, or how much it matters. */
// canon:nvzgn2 — The plan holds no costs, assignees or hours; it is not a project-management system
// canon:9nnbam — A team's action plan holds no budget or cost entries
// canon:71w4ha — Whether a matter warrants action, and how urgently, is a member's judgment recorded only in acts and their reasons
export const noSuchField: Extract<
  keyof OptionAsked,
  "cost" | "budget" | "assignee" | "hours" | "priority" | "score"
> extends never
  ? true
  : false = true;

/** A suspected matter says whether a member takes it for a possible infraction. */
// canon:ppqfx5 — For a possible infraction, the first option the plan offers is to describe and document it
// @ts-expect-error `infraction` is required
export const unsaid: MatterAsked = { about: { question: "" }, arose: null };
/** Going first, before documenting, is asked for, and is no gate: the start takes the reason. */
// canon:r366w0 — Documenting is first and the default, never a gate, and a member who takes another step first records why
export const asked: [Refuses<typeof startOption>, Takes<typeof startOption>["whyFirst"]] = [
  "documenting_not_begun",
  { words: "The deadline comes first.", drafted: null },
];
/** No mark decides an option. */
// canon:mqv3vn — What the team chose changes only by a member's act
// @ts-expect-error a mark never chooses
export const deciding: PlanMark["marks"] = "chosen";
/** A plan is open, paused or closed, and is never given another state. */
// canon:wv4anf — An action plan's states
// @ts-expect-error no state says how well it went
export const rated: PlanState = "succeeded";

/** A matter the call may not see has no place kept for it. */
// canon:m3nb22 — A count is a disclosure
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const placeKept: null extends MatterShown["about"] ? false : true = true;
/** That a plan rests on suspected matters alone can't be told of one that withholds something. */
// canon:m3nb22 — A count is a disclosure
export const untold: PlanListed["suspectedAlone"] = "undetermined";
/** A determined matter may rest on a finding below the bar, and an option takes the word of its matters. */
// canon:mfsxfm — Action plan
export const short: MatterSupport & PlanShown["options"][number]["support"] = "short";
/** Whether a suspected matter may be an infraction can be said anew. */
// canon:ppqfx5 — For a possible infraction, the first option the plan offers is to describe and document it
export const saidAnew: PlanChange = { set: "infraction", matter: "", infraction: false };

/** An option can lobby for nothing named, which is told apart from one that doesn't lobby, and refused. */
// canon:xhkyqk — What political accountability means, and lobbying only for legislation restoring an existing requirement
export const lobbying: [OptionAsked["lobbies"], Refuses<typeof writeOption>] = [
  { restores: null },
  "requirement_missing",
];

/** A reminder can be taken off after the plan was closed. */
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// @ts-expect-error closing a plan refuses nobody their own reminder
export const closedToo: Refuses<typeof remindMeOfOption> = "plan_closed";
/** A checkpoint judged by mistake is judged again, on the plan as the member read it. */
// canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
// @ts-expect-error one judgment does not shut out the next
export const judgedOnce: Refuses<typeof judgeCheckpoint> = "checkpoint_judged";
// canon:343836 — A write over a stale base is never silently applied
export const judgedOver: Refuses<typeof judgeCheckpoint> = "plan_moved";
/** A checkpoint is taken up before its day, and so is a paused plan's day to look again. */
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
// @ts-expect-error a coming day refuses nobody
export const early: Refuses<typeof takeUpItem> = "checkpoint_not_due";
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
export const looksAgain: Takes<typeof takeUpItem>["item"] = { lookAgain: true };
/** A review gives what the history is read on from. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export const from: PlanNote["historyAt"] = "";

/** An adopted option names its run and the instructions that run was told. */
// canon:mfsxfm — Action plan
export const disclosed: Exclude<
  "run" | "instructions",
  keyof Extract<OptionOrigin, { readonly from: "assistant" }>
> extends never
  ? true
  : false = true;

/** An option's date says which entry of the action's clock is the same date. */
// canon:xenz0n — One date gives one reminder
declare const clock: ClockShown;
export const sameDate: readonly OptionDate["onClock"][] = [clock.clock, null];
/** Once it is, a reminder is refused here and asked for there, whether the option is chosen or already was. */
// canon:xenz0n — One date gives one reminder
export const askedThere: Refuses<typeof remindMeOfOption> & Refuses<typeof decideOptions> = "date_on_clock";
