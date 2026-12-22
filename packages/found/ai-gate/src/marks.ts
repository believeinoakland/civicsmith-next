// The pass marks in force. A mark goes in here only on Bob's word, with a new version.

import type { PassMarks } from "../contract.ts";
import { frozen } from "./frozen.ts";

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export const PASS_MARKS: PassMarks = frozen({
  version: "0",
  gate: {
    // At most 20 in a hundred of what it raises may be false alarms, so at least 80 are right.
    // canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
    investigate: { true_alarms: { atLeast: 80, by: "share" } },
  },
  matters: {},
});
