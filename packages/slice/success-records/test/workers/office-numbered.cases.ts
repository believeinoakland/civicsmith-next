// By what the statement of a rule in a case names the office: as the case's own details of the act do, by its name and by
// each published number whose paper may go with the case.
import assert from "node:assert/strict";
import { addIdentifier } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { OFFICE } from "@civicsmith/world-determinations/cases";
import { caseOf } from "./given.ts";
import { breach } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  "a case's statement of a rule names the office with its published number, once the paper of that may go with the case":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const given = caseOf(w, its.found);
      const told = async () => {
        const read = await given.read();
        const [one] = read?.determinations ?? [];
        const [rule] = one?.rules ?? [];
        if (one === undefined || rule === undefined || "none" in rule) return assert.fail("no outcome is stated");
        const { office, named } = one.act;
        return {
          says: rule.says,
          office,
          numbers: named.office.numbers.map(({ value }) => value),
          from: read?.acts[0]?.from,
          numbered: read?.acts[0]?.numbered,
        };
      };
      const before = await told();
      assert.ok(before.says.includes(`“${OFFICE}”`), before.says);
      assert.deepEqual([before.office, before.numbers, before.numbered], [OFFICE, [], []]);

      const { document } = await bring(w, "The city has the number SEAT-007.");
      const basis = { document, extent: paragraph(0) };
      const number = { entity: its.office, space: "office", value: "SEAT-007", valid: null, basis };
      await w.done("ann", addIdentifier, number as never);
      given.kept.add(document);
      assert.deepEqual(
        await told(),
        before,
        "a paper that may not go gives no number, and nothing tells that there is one",
      );

      given.kept.delete(document);
      const now = await told();
      assert.equal(now.says, before.says.replace(`“${OFFICE}”`, `“${OFFICE} (number SEAT-007)”`));
      assert.deepEqual([now.office, now.numbers], [OFFICE, ["SEAT-007"]]);
      assert.ok(now.from?.includes(document), "the case knows the paper that the number rests on");
      assert.deepEqual(
        now.numbered?.map((one) => [one.value, one.document]),
        [["SEAT-007", document]],
      );
    },
});
