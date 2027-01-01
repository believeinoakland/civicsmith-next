// A text of which the index holds less than `intake/text` does, among others, as a tally and a condition tell it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { idsOf, searched } from "./asks.ts";
import { DUES, tableOf, world } from "./support.ts";

export const Cases = casesObject({
  // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
  // canon:m3nb22 — A count is a disclosure
  "of papers counted together, the one that lost part of its index alone is said to be made again, and a hidden one is in no figure":
    async (state, env) => {
      const w = await world(state, env);
      const lost = await w.read("The pier sank.\n\nThe quay stood.\n", { name: "lost.txt" });
      const kept = await w.read("The wharf held.\n", { name: "kept.txt" });
      await w.read("The pier was sold.\n", { name: "secret.txt", limitedTo: [DUES] }, "cy");
      const figures = async (who: "bo" | "cy") => {
        const { tally } = await searched(w, "pier", {}, who);
        return [tally?.inScope, tally?.whole, tally?.none, tally?.allSearched];
      };
      assert.deepEqual(await figures("bo"), [2, 2, [], true]);

      const unit = tableOf(w, "unit");
      w.state.storage.sql.exec(
        `DELETE FROM "${unit}" WHERE document = ? AND unit = (SELECT max(unit) FROM "${unit}" WHERE document = ?)`,
        lost,
        lost,
      );
      const short = [{ why: "index_being_made", documents: 1 }];
      assert.deepEqual(await figures("bo"), [2, 1, short, false]);
      assert.deepEqual(await figures("cy"), [3, 2, short, false]);
      const whole = await searched(w, "text_state:whole", { lanes: ["documents"] }, "bo");
      assert.deepEqual(idsOf(whole, "documents"), [kept]);
    },
});
