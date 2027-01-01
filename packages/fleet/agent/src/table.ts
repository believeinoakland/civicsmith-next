// The table a run walks. Which steps a part has is data; what follows a step goes by how it came out and nothing else.

import type { AiPart } from "@civicsmith/found-ai-gate";
import type { Next, Place, StepCame, StepName } from "../contract.ts";
import { PART_BOUNDS } from "./bounds.ts";

type Table = { readonly steps: readonly StepName[]; readonly loops: boolean };

/** `mend` is no step of the way: it stands between a draft that the check sent back and sending. */
const TABLES: { readonly [P in AiPart]: Table } = {
  ask: { steps: ["plan", "look", "compose", "send"], loops: false },
  draft: { steps: ["look", "compose", "send"], loops: false },
  transcribe: { steps: ["transcribe"], loops: false },
  check: { steps: ["plan", "look", "compose", "send"], loops: true },
  interview: { steps: ["compose", "send"], loops: false },
  case_account: { steps: ["look", "compose", "send"], loops: false },
  explain_rule: { steps: ["look", "compose", "send"], loops: false },
  investigate: { steps: ["plan", "look", "compose", "send"], loops: true },
  extract: { steps: ["look", "compose", "send"], loops: true },
  explore: { steps: ["plan", "look", "compose", "send"], loops: true },
};

export const stepsOf = (part: AiPart): readonly StepName[] => {
  const { steps } = TABLES[part];
  return steps.includes("compose") ? [...steps, "mend"] : steps;
};

const UNREADABLE: Next = { end: "unreadable" };

/** One step alone, its message sent back until the program that reads the replies has no more to say of them. How often
 *  that is, the program decides, and the run's bounds besides. */
function nextOfExchange({ did, pass }: Place, came: StepCame | null): Next {
  if (did === null) return { step: "compose", pass: 1 };
  if (did !== "compose") return UNREADABLE;
  if (came === "done") return { end: "finished" };
  return came === "sent_back" ? { step: "compose", pass } : UNREADABLE;
}

// canon:8yk35n — Control flow is code; judgment is inside a step
// canon:86ma6q — A run checks its own work before proposing, with the system's own checks
export function nextStep(part: AiPart, at: Place, came: StepCame | null, way?: "exchange"): Next {
  if (way === "exchange") return nextOfExchange(at, came);
  const { did, pass } = at;
  const { steps, loops } = TABLES[part];
  const first = steps[0] as StepName;
  if (did === null) return { step: first, pass: 1 };
  const isLater = pass > 1;
  const following = (): Next => {
    const next = steps[steps.indexOf(did) + 1];
    if (next !== undefined) return { step: next, pass };
    return loops && pass < PART_BOUNDS[part].most.passes ? { step: first, pass: pass + 1 } : { end: "finished" };
  };
  // A step that is not of this part's table came from a program of another build.
  if (came === null || !stepsOf(part).includes(did)) return UNREADABLE;
  switch (did) {
    case "plan":
      if (came === "done") return following();
      return came === "nothing_new" ? { end: "nothing_new" } : UNREADABLE;
    case "look":
      // What was found before the step was cut off stands, and that nothing was found is itself an answer the first
      // time.
      if (came === "done" || came === "cut_off") return following();
      if (came === "nothing_new") return isLater ? { end: "nothing_new" } : following();
      return UNREADABLE;
    case "compose":
      if (came === "done") return following();
      if (came === "nothing_new") return { end: "nothing_new" };
      return came === "unreadable" ? UNREADABLE : { step: "mend", pass };
    case "mend":
      // Only what passed the check is sent, however the mending came out.
      return { step: "send", pass };
    case "send":
      return came === "nothing_new" ? { end: "nothing_new" } : following();
    case "transcribe":
      return came === "done" || came === "nothing_new" ? following() : UNREADABLE;
  }
}
