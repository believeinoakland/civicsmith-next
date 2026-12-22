// The parts, and what each must show before it is offered.

import type { Ability, AiPart } from "../contract.ts";
import { frozen } from "./frozen.ts";

export const AI_PARTS: readonly AiPart[] = frozen([
  "ask",
  "draft",
  "transcribe",
  "check",
  "interview",
  "case_account",
  "explain_rule",
  "investigate",
  "extract",
  "explore",
]);

type Needs = { readonly [P in AiPart]: { readonly [A in Ability]?: "must" | "limit" } };

const answers = { answer_shape: "must", grounding: "must", right_answer: "must", civic_work: "must" } as const;

// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
export const PART_NEEDS: Needs = frozen({
  ask: {
    ...answers,
    tool_use: "must",
    honest_absence: "must",
    restraint: "must",
    consistency: "must",
    long_text: "limit",
  },
  draft: { ...answers, honest_absence: "must", restraint: "must" },
  transcribe: {
    answer_shape: "must",
    picture_reading: "must",
    honest_absence: "must",
    restraint: "must",
    civic_work: "must",
  },
  check: {
    ...answers,
    true_alarms: "must",
    honest_absence: "must",
    finds_support: "must",
    finds_against: "must",
    restraint: "must",
    consistency: "must",
    long_text: "limit",
  },
  interview: { ...answers, honest_absence: "must", restraint: "must" },
  case_account: { ...answers, finds_against: "must", restraint: "must" },
  explain_rule: { ...answers, honest_absence: "must", restraint: "must", consistency: "must" },
  investigate: {
    ...answers,
    tool_use: "must",
    true_alarms: "must",
    honest_absence: "must",
    finds_support: "must",
    finds_against: "must",
    restraint: "must",
    long_text: "limit",
  },
  extract: { ...answers, honest_absence: "must", restraint: "must", long_text: "limit" },
  explore: { ...answers, tool_use: "must", true_alarms: "must", honest_absence: "must", restraint: "must" },
} satisfies Needs);
