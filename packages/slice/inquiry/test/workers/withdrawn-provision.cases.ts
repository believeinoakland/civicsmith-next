import assert from "node:assert/strict";
import { holdPortion, normsIn, withdrawFact } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { openQuestion } from "../../contract.ts";
import { ASKED } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:3k3wbp — A requirement can become a question, one question per requirement
  "no question is asked about a requirement whose provision was withdrawn as entered wrongly": async (state, env) => {
    const w = await world(state, env);
    const norm = await w.statute("Port Code 7", "§ 7(b)");
    const by = { kind: null, instrument: null, path: null, citation: "Port Code 7", at: null, after: null, limit: 1 };
    const [held] = (await w.done("ann", normsIn, by)).items;
    const [passage] = held?.held.state === "text" ? held.held.text : [];
    const { id: fact } = await w.done("ann", holdPortion, { norm, path: "§ 8", passage, requires: [] });
    await w.done("ann", withdrawFact, { fact, reason: "That is the passage of the next section." });
    const requirement = { norm, portion: "§ 8" };
    assert.equal(await w.refused("ann", openQuestion, { ...ASKED, requirement }), "requirement_unknown");
  },
});
