// The one starter of what stands beneath the four packages of an imported case, for the tests' world of each; another
// team's copy as this one meets it; and a case this team published itself. A world starts its pieces over what this
// gives, each with `holdsOf` and `gives`, then registers what each fills, and then opens it.
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { using } from "./using.ts";
import { type Family, startBeneath } from "./world.ts";

export * from "@civicsmith/clock";
export type { CasesEnv } from "@civicsmith/workers-test/cases";
export * from "./case.ts";
export { publishOurs } from "./ours.ts";
export { type Body, Publisher } from "./publisher.ts";
export { stated } from "./using.ts";
export {
  actor,
  at,
  type Beneath,
  type CallerName,
  DUES,
  type Family,
  id,
  MINE,
  TIPS,
  value,
} from "./world.ts";

export async function startBeneathImport(state: DurableObjectState, env: CasesEnv, family: Family) {
  const beneath = await startBeneath(state, env, family);
  return { ...beneath, ...using(beneath, env) };
}
export type Imported = Awaited<ReturnType<typeof startBeneathImport>>;
