// What the cases do again and again.
import assert from "node:assert/strict";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { changesAfter, onProject } from "@civicsmith/kernel-record";
import { drawOn } from "@civicsmith/slice-project-stances";
import { planStep, type StepId, type StepPlaceAsked } from "@civicsmith/slice-steps";
import { declareProgression, placeInStage } from "@civicsmith/substrate-calendar";
import { recordFact } from "@civicsmith/substrate-money";
import { type ArgsOf, TIPS, type Who, type World } from "@civicsmith/world";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened } from "@civicsmith/world/slice-inquiry";
import * as C from "../../contract.ts";

export const bare = (words: string) => ({ words, drafted: null });
export const FIRST = { after: null, limit: 200 } as const;

type ObjectiveAsked = ArgsOf<typeof C.stateObjective>;
export const objective = (words: string, given: Partial<ObjectiveAsked> = {}): ObjectiveAsked => ({
  project: TIPS,
  statement: bare(words),
  scope: { about: [], from: null, to: null },
  reason: null,
  acknowledged: [],
  was: null,
  ...given,
});
export const stated = async (w: World, words: string, given: Partial<ObjectiveAsked> = {}, who: Who = "ann") =>
  (await w.done(who, C.stateObjective, objective(words, given))).objective;

type ConditionAsked = ArgsOf<typeof C.setCondition>;
export const condition = (needs: ConditionAsked["needs"], given: Partial<ConditionAsked> = {}): ConditionAsked => ({
  project: TIPS,
  needs,
  reason: "It is what decides it.",
  acknowledged: [],
  was: null,
  ...given,
});
export const evidence = (question: string, given: object = {}) =>
  ({
    needs: "evidence",
    question,
    capture: "B",
    connection: null,
    ...given,
  }) as unknown as ConditionAsked["needs"][number];
export const flow = (of: string, given: object = {}) =>
  ({
    needs: "flow",
    progression: "purchase",
    of,
    through: null,
    ofKind: null,
    amount: null,
    stages: ["award", "invoice"],
    letter: null,
    share: 100,
    ...given,
  }) as unknown as ConditionAsked["needs"][number];
/** The document of a project's work, by its id: the one bundle of its type in the project's scope. */
export function workOf(w: World, project: Id<string>): Id<string> {
  const record = onProject(w.holds(C.PROJECTS_PACKAGE).record(C.PROJECTS_TYPES), project);
  const { changes } = changesAfter(record, null, 500, w.whole());
  return changes.find(({ type }) => type === "project_work")?.bundle ?? assert.fail("the project has no work");
}
/** What a refusal says beside its code. */
export const why = async (answer: Promise<{ readonly ok: boolean }>) => {
  const said = (await answer) as { ok: boolean; code?: string; items?: unknown; facts?: readonly JsonValue[] };
  return said.ok ? null : [said.code, said.items ?? said.facts ?? null];
};

const stage = (key: string, after: readonly string[] = []) => ({
  ...{ key, name: key, after, holds: "any", timing: null, required: "always" },
  ...{ obligation: null, relation: null, nature: "referential" },
});
/** A flow of the team's: an award, the invoice for it, and its payment. */
export const purchase = (w: World) =>
  w.done("ann", declareProgression, {
    key: "purchase",
    name: "A purchase",
    follows: ["contract", "body"],
    stages: [stage("award"), stage("invoice", ["award"]), stage("payment", ["invoice"])],
    basis: null,
    revises: null,
  });
/** Has a member place something in a stage of a purchase. */
export const placed = (w: World, of: string, stage: string, item: string, who: Who = "ann") =>
  w.done(who, placeInStage, { progression: "purchase", entity: of, stage, item, reason: "It is that." });
/** A payment of the entity's, as one paragraph of a document states it. */
export const paid = async (
  w: World,
  of: string,
  document: string,
  figure: string,
  day: string,
  source: object = { passage: { document, extent: paragraph(0) } },
) =>
  (
    await w.done("ann", recordFact, {
      figure,
      kind: "payment",
      phase: "actual",
      stage: "paid",
      adjusts: null,
      standing: null,
      basis: "cash",
      period: { period: { value: day, precision: "day", zone: "America/Los_Angeles" }, fiscal: null },
      debtPart: null,
      payer: { stated: false },
      payee: { stated: false },
      balanceClass: null,
      buys: null,
      concerns: [of],
      source,
      method: "typed",
      inquiry: null,
    } as never)
  ).fact;
/** A question that a project draws on; one opened in `hidden` is seen by that project's members alone. */
export async function drawn(w: World, words: string, hidden: Id<string> | null = null, project = TIPS) {
  const question = await opened(w, words, { project: hidden });
  await w.done("ann", drawOn, { project, question });
  return question;
}
export const planned = async (w: World, work: string, place: StepPlaceAsked, start = false): Promise<StepId> =>
  (await w.done("ann", planStep, { work, place, project: TIPS, day: null, apart: [], start })).step.step;
