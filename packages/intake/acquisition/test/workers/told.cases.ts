// What a search is told of where texts stand.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { textStatesOf } from "../../contract.ts";
import { TIPS, world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a limited text is told with its reading to who may see it, and is nothing to anybody else": async (state, env) => {
    const w = await world(state, env);
    const limited = await w.bring("The council met.", { limitedTo: [TIPS] });
    const open = await w.bring("The board met.");
    const { reading } = await w.standing(limited);
    assert.notEqual(reading, null);
    const told = textStatesOf(w.acquiring, await w.as("bo"), [limited, open]);
    assert.deepEqual(
      told.map((one) => one?.state.text),
      ["read", "read"],
    );
    assert.equal(told[0]?.reading?.reading, reading?.reading);
    const [hidden, shown] = textStatesOf(w.acquiring, await w.as("cy"), [limited, open]);
    assert.deepEqual([hidden, shown?.state.text], [null, "read"]);
  },
});
