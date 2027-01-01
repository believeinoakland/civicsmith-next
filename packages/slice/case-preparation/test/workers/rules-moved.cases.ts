// Which of what `determination_changed` stands for voided a prepared case: an owner who may see all of it is told, and
// goes on being told once the void is written and the text gone; a member who owns nothing of it, and another package,
// are told the cause alone.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, SECOND, TIPS } from "@civicsmith/world";
import * as C from "../../contract.ts";
import { prepare, readBack, ready } from "./support.ts";
import { preparationOf, slotsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "which rule or outcome voided a case is told to an owner who may see all of it, and to nobody else": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { draft } = await ready(w);
    const { preparation } = await prepare(w, draft);
    const slots = slotsOf(w);
    const rules = [{ what: "outcome", determination: "DET-2026-0001-lease" as Id<string> }] as const;
    slots.which = rules;
    slots.moved.determined += 1;
    await w.pass(SECOND);
    const voided = { is: "void", why: ["determination_changed"], findings: [] };
    const asked = async () => {
      const [owner, member] = [await readBack(w, preparation), await readBack(w, preparation, "bo")];
      return [owner.state, member.state, C.heldStateOf(preparationOf(w), TIPS as Id<string>, preparation)];
    };
    assert.deepEqual(await asked(), [{ ...voided, rules }, voided, voided]);
    await w.pass(DAY);
    assert.equal((await readBack(w, preparation)).text, null);
    assert.deepEqual(await asked(), [{ ...voided, rules }, voided, voided]);
  },
});
