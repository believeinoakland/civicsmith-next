// What here rests on documents that are about to be limited to some projects.
import type { RestingReader } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { Understanding } from "../contract.ts";
import { Eyes } from "./sight.ts";
import { UnderstandingState } from "./state.ts";
import { HYPOTHESIS, NAMED } from "./tables.ts";
import { idOf, textOrNull } from "./values.ts";

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader = (understanding: Understanding): RestingReader => {
  const state = UnderstandingState.of(understanding);
  return (documents, within) => {
    const whole = new Eyes(state, state.given.whole());
    return state
      .rows(
        sql`SELECT DISTINCT h.hypothesis, h.question, h.project FROM ${HYPOTHESIS} h JOIN ${NAMED} n ON n.holder = h.hypothesis WHERE h.state = 'held' AND n.named IN (SELECT value FROM json_each(${JSON.stringify(documents)})) ORDER BY h.hypothesis`,
      )
      .flatMap(({ hypothesis, question, project }): readonly Id<string>[] => {
        const kept = whole.keptTo(textOrNull(project));
        const limits = kept === null ? (whole.question(String(question))?.limitedTo ?? null) : [kept];
        return limits?.every((one) => within.includes(one)) ? [] : [idOf(hypothesis)];
      });
  };
};
