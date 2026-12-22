// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type { registerMarkable, registerPlanReader } from "@civicsmith/slice-following";
import type {
  askForOptions,
  closePlan,
  decideOptions,
  judgeCheckpoint,
  MatterAsked,
  OptionAsked,
  OptionProposed,
  PlanMark,
  PlanState,
  planMarkable,
  planReader,
  proposeOption,
  startOption,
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

/** Choosing, starting, judging and closing are members' own acts, and so is asking for options. */
// canon:6yerxn — A member takes every act that commits the team
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export const members: Does<
  typeof decideOptions | typeof startOption | typeof judgeCheckpoint | typeof closePlan | typeof askForOptions
> = "authored";
/** The machine only proposes. */
// canon:peqeqq — A suggestion is kept apart and labeled as the machine's, and becomes an option only when a member adopts it
export const proposing: Does<typeof proposeOption> = "propose";
/** A hunch or a declared lens is refused as an option's support. */
// canon:tz8j21 — Bias is factored out of the action options, and a hunch is never shown as an option's support
export const hunch: Refuses<typeof proposeOption> = "support_is_hunch";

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
/** A proposal carries no strength: the order it stands in is the only sign. */
// canon:ne30sk — Relevance is published as an order, never as a score
export const noScore: Extract<keyof OptionProposed, "score" | "strength" | "rank"> extends never ? true : false = true;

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
