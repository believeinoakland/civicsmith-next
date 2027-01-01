// By what the statement on a determination's page names the office: its name, with the number that it is published by, to
// whoever sees the paper that gives that number, and by the name alone to anybody else.
import assert from "node:assert/strict";
import { addIdentifier } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { beginDetermination } from "../../contract.ts";
import { bylaw, seenBy } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the statement on a page names the office with its published number, to whoever sees the paper of that alone": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office, asked } = await bylaw(w);
    const { determination } = await w.done("ann", beginDetermination, { project: TIPS, ...asked } as never);
    const said = async (who: Who) =>
      (await seenBy(w, determination, who)).norms[0]?.says ?? assert.fail("none is stated");
    const before = await said("ann");
    assert.ok(before.includes("“City of Port Ellery”"), before);

    const numbered = async (number: string, limitedTo: readonly (typeof DUES)[] | null) => {
      const { document } = await bring(w, `The city has the number ${number}.`, { limitedTo });
      const basis = { document, extent: paragraph(0) };
      const given = { entity: office, space: "office", value: number, valid: null, basis };
      await w.done("ann", addIdentifier, given as never);
    };
    const named = (numbers: string) =>
      before.replace("“City of Port Ellery”", `“City of Port Ellery (number ${numbers})”`);
    await numbered("SEAT-007", [DUES]);
    assert.deepEqual([await said("ann"), await said("bo")], [named("SEAT-007"), before]);
    await numbered("SEAT-008", null);
    assert.deepEqual([await said("ann"), await said("bo")], [named("SEAT-007 and SEAT-008"), named("SEAT-008")]);
  },
});
