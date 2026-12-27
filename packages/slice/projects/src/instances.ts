// One instance of a flow as a need reads it, and how a need on a flow stands over all of its instances.
import type { GradeLetter, Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Instance, StageReading } from "@civicsmith/substrate-calendar";
import type * as C from "../contract.ts";
import type { NeedHeld } from "./acts.ts";
import { amountRead, oneEach } from "./amounts.ts";
import type { Eyes } from "./eyes.ts";
import { type FlowNeed, flowRead } from "./flows.ts";
import type { State } from "./state.ts";

/** What each state of a stage does to the instance (the table before `ProgressState`): held by what stands in it, held
 *  with no record in it, lacking, or not to be told. */
// canon:sjvtj7 — Showing that a rule was followed meets the objective as fully as showing it was broken
export const STAGE: Readonly<Record<StageReading["state"], "held" | "discharged" | "lacking" | "untold">> =
  Object.freeze({
    present: "held",
    skipped_with_exception: "discharged",
    owes_nothing: "discharged",
    not_yet_due: "lacking",
    overdue: "lacking",
    missing: "lacking",
    skipped_without_exception: "lacking",
    undetermined: "untold",
  });

/** An instance as it is read, with whether its connections are weak, whether it is one the need asks for (its amount
 *  isn't known to lie outside the bounds), and every id it was read from. */
export type InstanceJudged = {
  readonly read: C.InstanceRead;
  readonly isWeak: boolean;
  readonly isAsked: boolean;
  readonly from: readonly Id<string>[];
};

type Answered = { readonly stage: string; readonly request: Id<string>; readonly at: C.Progress["at"] };
/** The request that was answered first that no record of a stage exists: `null` for none, and `unread` where the reader
 *  can't tell. */
// canon:jh2h1e — A gap closes when a records request for it was answered that no such record exists, and progress says so
function answeredNone(state: State, ctx: CallContext, need: FlowNeed, { entity }: Instance, stage: string) {
  if (state.noneExists === null) return null;
  const answers = state.noneExists(ctx, { progression: need.progression, of: entity, stage });
  if (answers === null) return "unread";
  const [first] = answers;
  return first === undefined ? null : { stage, request: first.request, at: first.at };
}

/** How the connections of an instance stand to the letter asked: `null` where that can't be told. One in which the call
 *  sees nothing placed has no connection that could be weak. */
function isWeakly({ grade, stages }: Instance, wanted: GradeLetter | null): boolean | null {
  if (wanted === null) return false;
  if (grade === null) return stages.some(({ placed }) => placed.length > 0);
  // The letters run from A down to D.
  return grade.letter === null ? null : grade.letter > wanted;
}

async function judged(
  state: State,
  ctx: CallContext,
  need: FlowNeed,
  instance: Instance,
  isNoted: boolean,
): Promise<InstanceJudged> {
  const lacks: StageReading[] = [];
  const discharged: StageReading[] = [];
  const noneExists: Answered[] = [];
  let isUntold = false;
  for (const name of need.stages) {
    const stage = instance.stages.find((one) => one.stage === name);
    // The flow was revised since, and has no such stage now.
    if (stage === undefined) {
      isUntold = true;
      continue;
    }
    const does = STAGE[stage.state];
    if (does === "discharged") discharged.push(stage);
    if (does === "held" || does === "discharged") continue;
    const none = answeredNone(state, ctx, need, instance, name);
    if (none !== null && none !== "unread") noneExists.push(none);
    else if (none === "unread" || does === "untold") isUntold = true;
    else lacks.push(stage);
  }
  const isWeak = isWeakly(instance, need.letter);
  const amount = need.amount === null ? null : await amountRead(state, ctx, instance, need.amount, isNoted);
  const isShort = lacks.length > 0 || isWeak === true;
  const isOpen = isUntold || isWeak === null || amount?.fits === null;
  return {
    read: {
      of: instance.entity,
      state: isShort ? "short" : isOpen ? "undetermined" : "meets",
      lacks,
      noneExists,
      discharged,
      letter: instance.grade?.letter ?? null,
      weakest: instance.weakest,
      amount: amount?.amount ?? null,
      removed: oneEach([
        ...instance.stages.flatMap(({ stage, removed }) => (need.stages.includes(stage) ? removed : [])),
        ...(amount?.removed ?? []),
      ]),
    },
    isWeak: isWeak === true,
    isAsked: amount?.fits !== false,
    from: [
      instance.entity,
      ...instance.stages.flatMap(({ placed }) => placed),
      ...noneExists.map(({ request }) => request),
      ...(amount?.from ?? []),
    ],
  };
}

type Notes = C.InstanceRead["removed"];
/** The instances of a need, each as it stands for the call; whether there are more than one reading takes; and every id
 *  this was read from, with what went of what they are judged by, those of the instances left out by their amount
 *  among them. `tells` is of the reader's eyes: one whom a published case let in hears of no letter that would tell of a
 *  source, on a stage neither. `isNoted` is whether anybody is told what went of an amount, which is asked apart. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export async function instancesRead(
  state: State,
  ctx: CallContext,
  need: FlowNeed,
  tells: Eyes["tells"],
  isNoted: boolean,
): Promise<{
  readonly instances: readonly InstanceJudged[];
  readonly cut: boolean;
  readonly from: readonly Id<string>[];
  readonly removed: C.InstanceRead["removed"];
}> {
  const { instances, cut } = await flowRead(state, ctx, need);
  const toldOf = (notes: Notes): Notes => notes.filter(({ document }) => tells([document]));
  const read: InstanceJudged[] = [];
  for (const { stages, ...instance } of instances) {
    const told = stages.map((stage) => ({ ...stage, removed: toldOf(stage.removed) }));
    const one = await judged(state, ctx, need, { ...instance, stages: told }, isNoted);
    read.push({ ...one, read: { ...one.read, removed: toldOf(one.read.removed) } });
  }
  return {
    instances: read.filter(({ isAsked }) => isAsked),
    cut,
    from: read.flatMap(({ from }) => from),
    removed: oneEach(read.flatMap((one) => one.read.removed)),
  };
}

export type FlowProgress = Extract<C.NeedProgress, { readonly needs: "flow" }>;
/** How a need stands over its instances. The share is weighed by multiplying, never by a division, which would round.
 */
// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
export function shareRead(
  states: readonly C.InstanceRead["state"][],
  share: number,
  isCut: boolean,
): Pick<FlowProgress, "state" | "why" | "matched" | "meeting" | "short" | "undetermined" | "share"> {
  const count = (state: C.InstanceRead["state"]) => states.filter((one) => one === state).length;
  const counted = { meeting: count("meets"), short: count("short"), undetermined: count("undetermined") };
  const all = { ...counted, matched: states.length, share };
  if (isCut) return { state: "undetermined", why: "cut_short", ...all };
  if (states.length === 0) return { state: "not_met", why: "nothing_matched", ...all };
  const wanted = share * states.length;
  if (counted.meeting * 100 >= wanted) return { state: "met", why: null, ...all };
  if ((counted.meeting + counted.undetermined) * 100 < wanted) return { state: "not_met", why: null, ...all };
  return { state: "undetermined", why: "some_undetermined", ...all };
}
export const isFlow = (need: NeedHeld): need is NeedHeld & FlowNeed => need.needs === "flow";
