// A finding of a held case, as it stands once that case's check is void and the case is prepared again and published.
import assert from "node:assert/strict";
import { readCaseDocument } from "@civicsmith/slice-case-document";
import { chooseCredit } from "@civicsmith/slice-case-evidence";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, value, type World } from "@civicsmith/world";
import * as C from "../../contract.ts";
import { filesOf, type Id, prepare, publish, readBack, ready } from "./support.ts";
import { preparationOf, slotsOf, world } from "./world.ts";

const project = TIPS as Id<string>;
const chooses = async (w: World, draft: string, level: "team" | "project") => {
  const on = { project: TIPS, draft, for: "publishing" } as const;
  await w.done("ann", chooseCredit, { on, credit: { level }, reason: "It has to be." });
  await w.pass(SECOND);
};

export const Cases = casesObject({
  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  // canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a finding pinned in a held case goes on in the one prepared after it, and to the edition published from that":
    async (state, env) => {
      const w = world(state, env);
      const { bytes, question, draft } = await ready(w);
      const preparing = preparationOf(w);
      const pinnedIn = ({ preparation, as, at, findings }: C.PreparedShown): C.HeldFinding => {
        const { version, role } = findings[0] ?? assert.fail("it has no finding");
        return { preparation, as, finding: question as C.HeldFinding["finding"], version, role, checkedAt: at };
      };
      const first = pinnedIn(await prepare(w, draft));
      const now = () => C.heldNow(preparing, project, first);
      assert.deepEqual(now(), { finding: first, stands: { is: "held" } });
      assert.equal(C.heldNow(preparing, project, { ...first, finding: "INQ-none" as C.HeldFinding["finding"] }), null);

      await chooses(w, draft, "project");
      C.heldFindings(preparing, await w.as("bo"), project, question);
      assert.deepEqual([now()?.finding, now()?.stands.is], [first, "void"]);

      const again = pinnedIn(await prepare(w, draft));
      assert.notEqual(again.preparation, first.preparation);
      assert.deepEqual([again.as, now()], [first.as, { finding: again, stands: { is: "held" } }]);
      slotsOf(w).moved.outward = Number.NaN;
      assert.deepEqual(now(), { finding: again, stands: { is: "undetermined" } });
      slotsOf(w).moved.outward = 0;

      const { text } = await readBack(w, again.preparation);
      const read = value(readCaseDocument(text ?? ""));
      await publish(w, read, await filesOf(w, read, bytes));
      assert.deepEqual(now(), { finding: again, stands: { is: "published", as: again.as } });
    },
});
