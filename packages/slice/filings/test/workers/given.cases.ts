import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { beforePreparing } from "../../contract.ts";
import { opened, words, world } from "./world.ts";

export const Cases = casesObject({
  "try": async (state, env) => {
    const w = world(state, env);
    const mine = await oneOfEach(w);
    const action = await opened(w, mine.office, {
      rests: [{ on: { determination: mine.determination }, as: "rests_on" }] as never,
      laws: [{ law: null, level: "local" as never, citation: words("P.E.B.L. § 4"), norm: null }],
    });
    for (const who of ["ann", "bo", "cy"] as const) {
      const a = await w.ask(who, beforePreparing, { action, purpose: { for: "account", audience: "the_office" } });
      throw new Error(JSON.stringify(a, null, 1));
    }
    value;
  },
});
