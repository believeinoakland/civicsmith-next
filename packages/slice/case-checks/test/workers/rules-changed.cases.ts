// Which of what `determination_changed` stands for moved under a prepared case is told beside that cause.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { drawCaseId } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, value } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import { composed, drafted, finding, kept, worded } from "./support.ts";
import { checksOf, slotsOf, world } from "./world.ts";

const MINUTES = "Item 7. The Board approved the lease.\n\nNo vote was taken.";

export const Cases = casesObject({
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "what moved of a rule or an outcome is told once each beside its cause, and nothing more where that isn't known":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const question = await finding(w, [{ document, place: paragraph(0) }]);
      const draft = await drafted(w, [question], [document]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const of = kept(await composed(w, draft, { as }, "ann", worded(question)));
      await w.pass(SECOND);
      const look = () => {
        const { causes, rules } = C.whatMoved(checksOf(w), of, null);
        return { causes, rules };
      };
      assert.deepEqual(look(), { causes: [], rules: undefined });
      const slots = slotsOf(w);
      slots.moved.determined += 1;
      assert.deepEqual(look(), { causes: ["determination_changed"], rules: undefined });
      const determination = "DET-2026-0001-lease" as Id<string>;
      const one = { what: "worked_out", determination } as const;
      const other = { what: "outcome", determination: null } as const;
      slots.which = [one, other, one];
      assert.deepEqual(look(), { causes: ["determination_changed"], rules: [one, other] });
    },
});
