// A case that rests on a duty with limits: the documents of the amounts by which its event set the duty running.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, TIPS } from "@civicsmith/world";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { draftOn } from "@civicsmith/world-drafts";
import { concludedFor } from "@civicsmith/world-stances/cases";
import { overTheLimit } from "./over-the-limit.ts";
import { reachOf } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  "a case that rests on a duty with limits takes in the papers of its event's amount and of the limit, and waits where one can't be told of":
    async (state, env) => {
      const w = world(state, env);
      const { ordinance, limit, larger, award, amount, obligation, occurrence, behind } = await overTheLimit(w);
      const both = [limit.document, larger.document].sort();
      assert.deepEqual([await behind("ann"), await behind("bo")], [both, both]);

      const question = await opened(w, "Was the award posted?");
      await cited(w, question, { target: { kind: "occurrence", obligation, occurrence } });
      await accepted(w, question, "It was not");
      await concludedFor(w, TIPS, question);
      const draft = await draftOn(w, [{ question }]);
      const reached = async (who: "ann" | "bo") => {
        const { withheld, unread, materials } = await reachOf(w, draft, who);
        return [withheld, unread, materials.map(({ material }) => String(material)).sort()];
      };
      const whole = [false, [], [ordinance, ...both].sort()];
      assert.deepEqual([await reached("ann"), await reached("bo")], [whole, whole]);

      // Another amount of the same award, in a paper that bo may not see, may leave it outside.
      w.clock.advance(1000);
      await amount("$40,000", [award], { limitedTo: [MINE] });
      const [withheld] = await reached("bo");
      assert.equal(withheld, true);
    },
});
