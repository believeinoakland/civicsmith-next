// What the checks' looks tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { orNull, record, text, whole } = shapes;

export const MODEL_USES: Readonly<Record<string, ModelUse>> = {
  interest_checks: { purpose: "Read the checks that look for conflicts of interest.", args: record("Nothing.", {}) },
  check_results: {
    purpose:
      "List what the interest checks switched on for a project noticed. Each is a prompt to look, not a finding. `removed` names a document from which something it rests on was removed, and the day: say so.",
    args: record("The project.", {
      project: text("The project's id."),
      after: orNull(text("The position the page before answered as `next`, or null for the first page.")),
      limit: whole("How many to answer at most.", { least: 1, most: 500 }),
    }),
  },
};
