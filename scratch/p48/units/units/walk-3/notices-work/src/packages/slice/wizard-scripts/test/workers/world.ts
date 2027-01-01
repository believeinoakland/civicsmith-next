// The world of this package's tests: the package alone over the kernel, with what the composition root would tell it of
// the interface: the screens, the acts and Civicsmith's own scripts, which a case may change as a release would.
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import { offered } from "@civicsmith/kernel-ops";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value } from "@civicsmith/world";
import type { RecordedStep, ScriptBody, Step } from "../../contract.ts";
import {
  readScript,
  recordScript,
  reviseScript,
  SCRIPT_ITEMS,
  startWizardScripts,
  useScript,
  WIZARD_SCRIPTS_PACKAGE,
} from "../../contract.ts";
import { workOf } from "./runs.ts";

/** Acts of this package's own, by what they weigh, since a case needs acts that exist: one that is simply taken
 *  back, one that asks for a reason, and a look. */
export const TAKEN_BACK = "copy_wizard_script";
export const REASONED = "retire_wizard_script";
/** Another that is simply taken back, and takes no draft. */
export const DRAFTLESS = "use_wizard_script";

/** A script of Civicsmith's own, as the release ships it. */
export const SHIPPED: ScriptBody = {
  name: "Publication ceremony",
  steps: [{ screen: "home", act: null, what: "Look here first", why: "It all starts here", draft: null, trip: null }],
};

export const interfaceOf = starter("the interface", () => ({
  screens: ["home", "add", "document", "question"] as readonly string[],
  /** Names of ops that a later release took away. */
  gone: [] as readonly string[],
  /** The heavier one is named too, so that its weight alone bars a draft beside it. */
  drafted: [TAKEN_BACK, REASONED] as readonly string[],
  library: [{ wizard: "publication-ceremony", digest: sha256(canonicalJson(SHIPPED)) }],
}));

export const scriptsOf = starter("wizard-scripts", (w) => {
  const own = w.holds(WIZARD_SCRIPTS_PACKAGE);
  const there = interfaceOf(w);
  return value(
    startWizardScripts({
      store: own.store,
      ops: own.ops,
      work: workOf(w),
      items: own.items(SCRIPT_ITEMS),
      screens: () => there.screens,
      acts: (ctx) => offered(w.ops, ctx).filter(({ name }) => !there.gone.includes(name)),
      drafted: () => there.drafted,
      library: () => there.library,
      team: w.team,
      contribute: w.authority.contribute,
      activeMember: (member) => w.here.members.get(member)?.active === true,
      demandKind: w.demandKnown,
      clock: w.clock,
    }),
  );
});

export function world(state: DurableObjectState, env: CasesEnv) {
  const w = begin(state, env);
  scriptsOf(w);
  return w;
}
type World = ReturnType<typeof world>;

/** A step with its words. */
export const step = (screen: string, over: Partial<Step> = {}): Step => ({
  screen,
  act: null,
  what: "Look here first",
  why: "What follows rests on it",
  draft: null,
  trip: null,
  ...over,
});
export const bodyOf = (name: string, ...steps: readonly Step[]): ScriptBody => ({ name, steps });

/** Records a walk, and gives it words: its second version, a draft that can be put in use. */
export async function worded(w: World, body: ScriptBody) {
  const steps: readonly RecordedStep[] = body.steps.map(({ screen, act }) => ({ screen, act }));
  const { script } = await w.done("ann", recordScript, { script: null, name: body.name, steps });
  return w.done("ann", reviseScript, { script, version: 1, body, mark: null });
}
/** A script in use. */
export const used = async (w: World, body: ScriptBody) => w.done("ann", useScript, await worded(w, body));
export const read = (w: World, script: string, version: number | null = null) =>
  w.done("bo", readScript, { script, version });
