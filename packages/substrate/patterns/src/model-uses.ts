// What the looks of patterns tell a model: each op's purpose and the shape its parser takes, by the op's name, in English
// no member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { orNull, record, text, whole } = shapes;

export const MODEL_USES: Readonly<Record<string, ModelUse>> = {
  patterns: {
    purpose:
      "Read the patterns shipped to run on their own over the held uses of powers, each with the share of false alarms it was measured to raise.",
    args: record("Nothing.", {}),
  },
  pattern_results: {
    purpose: "List what the patterns switched on for a project noticed. Each is a prompt to look, not a finding.",
    args: record("The project.", {
      project: text("The project's id."),
      pattern: orNull(text("The pattern's id; null for every one.")),
      after: orNull(text("The position the page before answered as `next`, or null for the first page.")),
      limit: whole("How many to answer at most.", { least: 1, most: 500 }),
    }),
  },
};
