import { casesObject } from "@civicsmith/workers-test/cases";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { strengthOf } from "@civicsmith/slice-question-reading";
import { world } from "./world.ts";
export const Cases = casesObject({
  "a packet": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    for (const version of [null, "first"]) console.log(JSON.stringify(await w.ask("ann", strengthOf, { question: one.question, version, asPublished: false })));
  },
});
