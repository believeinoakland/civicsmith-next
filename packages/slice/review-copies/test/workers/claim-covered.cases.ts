// What of somebody stands in a finding's claim, as a reader outside is shown it in the evidence.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "./both.ts";
import { LEAVES, TIPS, world } from "./support.ts";

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a street and an e-mail address in a claim are covered outside but for an office's, and members read them": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "The harbor lease" });
    const claim = "She runs it from 412 Elm Street, and writes from jane@mail.example to lease@mail.example.";
    w.composing.evidence = { chain: [{ key: "f0", claim }] };
    await w.write(draft, { offices: ["lease@mail.example"] });
    const claims = ({ evidence }: C.ReviewCopy) => evidence?.facts.chain?.map((one) => one.claim);
    assert.deepEqual(claims((await w.copy(draft)).copy), [claim]);
    const { file } = await w.done("bo", C.exportReviewCopy, { project: TIPS, draft, credit: null, told: LEAVES });
    const covered = `She runs it from ${C.COVER_MARK}, and writes from ${C.COVER_MARK} to lease@mail.example.`;
    assert.deepEqual(claims(file.copy), [covered]);
  },
});
