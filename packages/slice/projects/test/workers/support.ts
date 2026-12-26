// What the cases do again and again.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { declareProgression } from "@civicsmith/substrate-calendar";
import { type ArgsOf, TIPS, type Who, type World } from "@civicsmith/world";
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
