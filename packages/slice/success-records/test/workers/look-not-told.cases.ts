// That a member looked again at what the project's own sight isn't told of is no move of what a case carries: the case is
// only to be judged again. Here it is a cause of the finding that no flag of the record brought, which is withheld as what
// only another project may see is.
import assert from "node:assert/strict";
import { setQuestionAside } from "@civicsmith/slice-inquiry";
import { lookedAgain, readStance } from "@civicsmith/slice-project-stances";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { concludedFor } from "@civicsmith/world-stances/cases";
import { carryOutcome } from "../../contract.ts";
import { caseOf } from "./given.ts";
import { breach, carrying, day, event, recorded, stating } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a look at what the project isn't told of moves no case that carries a success, which is judged again, and any other look does":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { slot, of } = caseOf(w, its.found);
      const { document } = await bring(w, "The harbour master's letter: the lease is put to a vote now.");
      const question = await opened(w, "Is the lease put to a vote now?");
      const connection = {
        stated: { capture: null, connection: "D" },
        note: "It says so of this very matter.",
      } as const;
      await cited(w, question, { document, place: paragraph(0) }, connection);
      await accepted(w, question, "It was so");
      await concludedFor(w, TIPS, question);
      const act = await event(w, day("2024-06-03"));
      const { success } = await recorded(w, stating({ event: act }, [{ question }]));
      await w.done("ann", carryOutcome, carrying({ success }, its));
      let last: string | null = null;
      const moved = () => {
        const now = slot.movedAfter(TIPS, of, last) ?? assert.fail("it can't be told");
        last = now.next;
        return [now.moved, now.again === true];
      };
      moved();
      assert.deepEqual(moved(), [false, false]);

      // Nothing is replayed meanwhile, so that the record's own flag on the finding doesn't stand beside it.
      const { seen } = await w.done("ann", readQuestion, { question });
      const aside = { question, seen, reason: "Nobody has the minutes.", to: "deferred" } as const;
      await w.done("ann", setQuestionAside, aside);
      assert.deepEqual([moved()[0], moved()], [true, [false, false]], "a member's act on the question is told");

      const on = { project: TIPS, question };
      const look = async () => {
        const { stance, lookAgain } = await w.done("ann", readStance, { ...on, after: null, limit: 20 });
        const note = { words: "Nothing changes by it.", drafted: null };
        await w.done("ann", lookedAgain, { ...on, note, seen: lookAgain.stamp, was: stance.act });
        return lookAgain.causes.map(({ is }) => is);
      };
      assert.deepEqual(await look(), ["question_set_aside"]);
      assert.deepEqual(
        [moved(), moved()],
        [
          [false, true],
          [false, false],
        ],
      );
      assert.deepEqual(await look(), []);
      assert.deepEqual(
        [moved(), moved()],
        [
          [true, false],
          [false, false],
        ],
      );
    },
});
