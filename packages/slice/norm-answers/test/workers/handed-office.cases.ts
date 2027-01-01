// The office that gave the clerk's certificate, which the record keeps of how it came in: shown beside the members'
// words, and recorded by the word of the member who brought it in; and the day that lies before the paper's own.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { sayHanded, takeBackHanded } from "../../contract.ts";
import { begun, type Lays, laid, laying, questionOf, read } from "./support.ts";
import { bringers, officesOf, whys, world } from "./world.ts";

const CERTIFIED = "10 March 2026.\n\nI certify:\n\nNo vote was taken.";
const FROM = "the Town Clerk's office";

export const Cases = casesObject({
  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  // canon:d5fzkw — Source and disclosure
  // canon:hpw9ba — The capturing member is never recorded as the source
  "the office is kept as who gave it by its bringer's word alone, stays when that is taken back, and hands over no paper before its day":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w);
      await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
      const { document } = await bring(w, CERTIFIED);
      const lays = await laying(w, document, "clerks_certificate", 2, [1]);
      const keeper = { ...lays, lays: "keeper", of: { ...lays.of, dated: await passage(w, document, 0) } };
      await laid(w, of, "approved_first", keeper as never as Lays);
      const shownIn = (norm: Awaited<ReturnType<typeof read>>) =>
        questionOf(norm, "approved_first")?.laid.find(({ is }) => is === "stands")?.handed ?? null;
      const say = (on: string) => ({ ...of, document: String(document), from: FROM, on });
      const word = async (who: Who) => String(shownIn(await read(w, of, who))?.said?.act);

      assert.equal(shownIn(await read(w, of, "ann"))?.known, null);
      assert.equal(await w.refused("ann", sayHanded, say("2026-03-09")), "handed_day_refused");

      // Bo brought nothing in, so his word says who gave the paper to nobody but here.
      bringers.set(w, "ann");
      const byBo = await w.done("bo", sayHanded, say("2026-03-10"));
      assert.deepEqual([shownIn(byBo.norm)?.known, officesOf(w).size], [null, 0]);
      await w.done("bo", takeBackHanded, { ...of, document: String(document), word: await word("bo") });

      const byAnn = await w.done("ann", sayHanded, say("2026-03-11"));
      assert.equal(shownIn(byAnn.norm)?.known, FROM, "the answer tells it already");
      assert.equal(whys.at(-1), `${FROM}, 2026-03-11`);
      await w.done("ann", takeBackHanded, { ...of, document: String(document), word: await word("ann") });
      const left = shownIn(await read(w, of, "ann"));
      assert.deepEqual([left?.said, left?.known], [null, FROM]);
    },
});
