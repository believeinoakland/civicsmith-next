// A document that the record holds, looked at where it is: whether any site was asked is told by what the team's browser
// was sent.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring } from "@civicsmith/world/intake-capture";
import { browserOf } from "@civicsmith/world/intake-fetch";
import { lookAtHeldRegister, lookAtRegister } from "../../contract.ts";
import { CSV, RECORDS, serve, world } from "./world.ts";

const HEAD = "Name,Reach at,Lives,Sum\n";

export const Cases = casesObject({
  // canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
  "a document that the record holds is looked at with no site asked, and the act that may ask one says so": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    // A document's receipt is stamped outside as it comes in, so what is sent is told from after that on.
    const { document } = await bring(w, `${HEAD}${"Reyes,902-555-0134,14 Harbour Street,5\n".repeat(4)}`, {
      name: "people.csv",
    });
    const browser = browserOf(w) as unknown as { send: (one: { readonly address: string }) => Promise<unknown> };
    const before = browser.send;
    const asked: string[] = [];
    browser.send = async (one) => {
      asked.push(one.address);
      return before(one);
    };
    const found = await w.done("ann", lookAtHeldRegister, { document, inside: null });
    assert.deepEqual([found.columns.length, found.rows.figure], [4, 4]);
    assert.equal(asked.length, 0);
    assert.equal(lookAtHeldRegister.description.weight?.effectOutside, false);

    // Told that the headings stand at an address, the other act asks there though the rows are a document's.
    const address = `${RECORDS}/headings.csv`;
    serve(w, address, HEAD);
    const form = { ...CSV, headings: { stand: "at_address", address } } as const;
    await w.done("ann", lookAtRegister, { file: { document }, inside: null, form });
    assert.ok(asked.includes(address));
    assert.equal(lookAtRegister.description.weight?.effectOutside, true);
  },
});
