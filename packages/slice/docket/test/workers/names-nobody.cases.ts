// A response said to be from the subject of an edition that names nobody a response can be from.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world-docket";
import { MINUTES, publish } from "@civicsmith/world-docket/cases";
import { judgeOutline, subjectsNamed } from "../../contract.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  "where an edition names nobody, the refusal says that and not that the words are wrong, and somebody else's is filed":
    async (state, env) => {
      const w = await world(state, env);
      const finding = await w.claimed("pier", "The lease was signed without a vote", MINUTES);
      const edition = await publish(w, { project: TIPS, findings: [finding] });
      assert.deepEqual(subjectsNamed(w.docket, edition), { ok: true, value: [] });
      const from = { who: "subject", name: "The Harbour Master's office" } as const;
      const filed = async (over: object) =>
        w.filing(w.states("response", { ...edition, from, ...over }), w.on(await w.read(w.letter())));
      assert.equal(await filed({}), "edition_names_nobody");
      assert.equal(await filed({ ...w.edition }), "not_named_in_case", "another edition names somebody");
      assert.equal(await filed({ from: { who: "other", name: from.name } }), "to_place");
      // What stands in its text is taken all the same, since whom it names is no list of parties.
      assert.equal(await filed({ from: { who: "subject", name: "the Port Board" } }), "to_place");

      const judged = judgeOutline(w.docket, await w.as("team"), {
        ...{ document: null, ...edition, kind: "response", from },
      } as never);
      assert.equal(!judged.ok && judged.code, "edition_names_nobody");
    },
});
