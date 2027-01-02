// What a docket owes of one thing that comes to be told first one way and then another: whatever isn't its last word on it.
import assert from "node:assert/strict";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world-docket";
import { published } from "@civicsmith/world-docket/cases";
import { docketOwes, type LateDisclosure, registerLateDisclosures } from "../../contract.ts";
import { placed } from "./support.ts";
import { world } from "./world.ts";

const HOUR = 3_600_000;

export const Cases = casesObject({
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "an outcome told as undetermined, then as broken and then as undetermined again is owed each time, and so is a way whose later entry was taken back":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const since = `${w.today()}T00:00:00Z` as LateDisclosure["since"];
      const code = "outcome_over" as ForeignCode;
      const reads = (way: string): LateDisclosure => ({
        ...{ key: `over one ${way}`, of: "over one", code, values: {}, since },
      });
      // Another thing whose name only begins alike.
      const other: LateDisclosure = { key: "over one1", of: "over one1", code, values: {}, since };
      let late = [reads("undetermined"), other];
      value(registerLateDisclosures(w.signing, async () => late));
      const owes = async () => {
        const { items } = await w.done("bo", docketOwes, { case: of, after: null, limit: 5 });
        return items.flatMap((one) => (one.owes === "late" ? [one.late.key] : [])).sort();
      };
      const says = async (key: string) => {
        w.clock.advance(HOUR);
        await placed(w, {
          ...{ place: "disclosure", case: of, edition: 1, drafted: null, document: null },
          ...{ says: "Another of our claims is in conflict with this one.", answers: { late: key } },
        });
      };
      assert.deepEqual(await owes(), ["over one undetermined", "over one1"]);
      await says("over one1");
      assert.deepEqual(await owes(), ["over one undetermined"]);
      await says("over one undetermined");
      assert.deepEqual(await owes(), []);

      late = [reads("breach_shown"), other];
      assert.deepEqual(await owes(), ["over one breach_shown"]);
      await says("over one breach_shown");
      assert.deepEqual(await owes(), []);

      late = [reads("undetermined"), other];
      assert.deepEqual(await owes(), ["over one undetermined"]);
      // The entry between is taken back, so that the first is the docket's last word on it again.
      w.clock.advance(HOUR);
      await placed(w, { place: "take_back", case: of, entry: 3, reason: "It named the wrong claim." });
      assert.deepEqual(await owes(), []);
      late = [reads("breach_shown"), other];
      assert.deepEqual(await owes(), ["over one breach_shown"]);
    },
});
