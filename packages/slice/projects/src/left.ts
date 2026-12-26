// What a closing keeps: what is still missing, as it stands for whoever closes the project.
import { fromKept, type LeftHeld } from "./acts.ts";
import type { Eyes } from "./eyes.ts";
import { conditionRead } from "./progress.ts";

const GAPS_MAX = 1000;
/** The gaps as `gapsOf` gives them to this reader now, at most a thousand, with the ids of all that the condition was
 *  read from. */
export async function leftNow(eyes: Eyes): Promise<LeftHeld> {
  const { progress, gaps, from } = await conditionRead(eyes, true);
  return {
    state: progress.state,
    gaps: gaps.slice(0, GAPS_MAX).map(({ gap }) => gap),
    more: gaps.length > GAPS_MAX,
    withheld: progress.why === "withheld" || eyes.left.withheld,
    from: fromKept(from),
  };
}
