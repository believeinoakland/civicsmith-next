// What the cases of this package do again and again.
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { drawOn } from "@civicsmith/slice-project-stances";
import { planStep, type StepId, type StepPlaceAsked } from "@civicsmith/slice-steps";
import { TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import * as C from "../../contract.ts";

/** A document every member may see, or one that `limitedTo` keeps to a project's members. */
export const paper = async (w: World, words: string, limitedTo?: Id<string>): Promise<string> =>
  String((await bring(w, words, limitedTo === undefined ? {} : { limitedTo: [limitedTo] })).document);
export const expunged = async (w: World, document: string): Promise<void> => {
  await w.done("ann", expungeDocument, { document, ground: { ground: "unlawful_to_hold" }, reason: "It isn't ours." });
  await w.settle();
};
/** A question that a project draws on; one opened in `hidden` is seen by that project's members alone. */
export async function drawn(w: World, words: string, project = TIPS, hidden: Id<string> | null = null) {
  const question = await opened(w, words, { project: hidden });
  await w.done("ann", drawOn, { project, question });
  return question;
}
export const planned = async (w: World, work: string, place: StepPlaceAsked, start = false): Promise<StepId> =>
  (await w.done("ann", planStep, { work, place, project: null, day: null, apart: [], start })).step.step;

export const FIRST = { after: null, limit: 50 } as const;
export const bare = (words: string) => ({ words, drafted: null });
/** What a project selected, by id, with what is said to be left out. */
export async function chosen(w: World, who: Who, project = TIPS) {
  const { items, withheld } = await w.done(who, C.selection, { project, ...FIRST });
  return { ids: items.map(({ selected }) => ("record" in selected ? selected.record : selected.piece)), withheld };
}
/** Changes a selection by ids, and answers the act. */
export const change = async (
  w: World,
  add: readonly string[],
  remove: readonly string[] = [],
  why: string | null = null,
  who: Who = "ann",
) =>
  (
    await w.done(who, C.changeSelection, {
      project: TIPS,
      add: add.map((record) => ({ record })),
      remove: remove.map((record) => ({ record })),
      why,
    })
  ).change;
/** Sets a new milestone. */
export const milestone = async (
  w: World,
  waitsFor: readonly C.WaitsForAsked[],
  day = "2027-02-01",
  name = "Budget vote",
) =>
  (
    await w.done("ann", C.setMilestone, {
      project: TIPS,
      milestone: null,
      name: bare(name),
      day,
      waitsFor,
      reason: null,
      was: null,
    })
  ).milestone;
export const milestonesFor = async (w: World, who: Who, project = TIPS) =>
  (await w.done(who, C.milestones, { project, ...FIRST })).items;
type Answers = Partial<Record<C.InterviewQuestion, string>>;
export const interview = async (
  w: World,
  answers: Answers,
  given: Partial<{ readonly step: string; readonly corrects: string }> = {},
  who: Who = "ann",
) =>
  (
    await w.done(who, C.keepInterview, {
      project: TIPS,
      answers: Object.entries(answers).map(([to, words]) => ({ to: to as C.InterviewQuestion, answer: bare(words) })),
      step: null,
      corrects: null,
      acknowledged: [],
      ...given,
    })
  ).interview;
export const claim = async (
  w: World,
  words: string,
  given: Partial<{ readonly from: string; readonly body: string }> = {},
  who: Who = "ann",
) =>
  (
    await w.done(who, C.recordClaim, {
      ...{ project: TIPS, text: bare(words), from: null, body: null, acknowledged: [] },
      ...given,
    })
  ).claim;
export const accounts = async (w: World, who: Who) =>
  (await w.done(who, C.accounts, { project: TIPS, kinds: null, ...FIRST })).items;
