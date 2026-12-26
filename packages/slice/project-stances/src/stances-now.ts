// Where a project stands, for the two packages of a project's above: from its stances alone, with no sight applied.
import type * as C from "../contract.ts";
import { stanceRead, stancesHeld } from "./documents.ts";
import { versionTold } from "./stance-table.ts";
import { State } from "./state.ts";

// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export const stancesNow: typeof C.stancesNow = (stances, project, questions) => {
  const state = State.of(stances);
  return stancesHeld(state, project)
    .filter(({ question }) => questions === null || questions.includes(question))
    .map((held) => {
      const { bundle, question, last, state: stands, ...one } = stanceRead(state, project, held);
      return {
        stance: bundle,
        question,
        act: last.act,
        state: stands,
        stands: one.stands === null ? null : versionTold(one.stands),
        concluded:
          one.concluded === null ? null : { act: one.concluded.act, by: one.concluded.by, at: one.concluded.at },
        everConcluded: one.everConcluded,
        since: one.drawn.at,
      };
    });
};
