// What a closing keeps: what is still missing, as it stands for whoever closes the project.
import { fromKept, type LeftHeld } from "./acts.ts";
import type { Eyes } from "./eyes.ts";
import { conditionRead } from "./progress.ts";

const GAPS_MAX = 1000;
/** The gaps as `gapsOf` gives them to this reader now, at most a thousand, with the ids of all that the condition was
 *  read from. */
export async function leftNow(eyes: Eyes): Promise<LeftHeld> {
  const { progress, gaps, from } = await conditionRead(eyes, "kept");
  return {
    state: progress.state,
    // What the member closing it was told went is theirs, at this call: nothing kept has it.
    gaps: gaps
      .slice(0, GAPS_MAX)
      .map(({ gap }) => (gap.lacks === "stage" ? { ...gap, stage: { ...gap.stage, removed: [] } } : gap)),
    more: gaps.length > GAPS_MAX,
    withheld: progress.why === "withheld" || eyes.left.withheld,
    from: fromKept(from),
  };
}
