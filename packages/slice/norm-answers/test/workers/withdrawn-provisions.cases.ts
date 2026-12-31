// A provision of a rule that was entered wrongly and withdrawn: nothing is stated of an act by its words any more, and how it
// stood isn't known, whatever overrides it.
import assert from "node:assert/strict";
import { holdPortion, withdrawFact } from "@civicsmith/substrate-norms";
import { recordOverride } from "@civicsmith/substrate-policies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { stoodFor } from "../../contract.ts";
import { adopts, BYLAW, begun, certified, declared, laid, laying, type Of, read } from "./support.ts";
import { answersOf, world } from "./world.ts";

const REASON = "That is the passage of the next section.";
const first = (document: string) => ({ document, extent: paragraph(0) });

export const Cases = casesObject({
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an outcome by a provision that is withdrawn goes at once and stays in its history, and is there again once the same words are":
    async (state, env) => {
      const w = world(state, env);
      const rule = { text: BYLAW, citation: "P.E.B.L. §" };
      const { of: whole, text, contract: paper } = await begun(w, undefined, undefined, null, rule);
      const provision = { norm: whole.norm, path: "21", passage: first(text), requires: [] };
      const { id: fact } = await w.done("ann", holdPortion, provision);
      const of = { ...whole, portion: "21" as string | null } as Of;
      await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
      await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
      const { noVote, noOrder } = await certified(w);
      await laid(w, of, "approved_first", noVote);
      const { norm } = await laid(w, of, "named_in_order", noOrder);
      assert.deepEqual([norm.reads, norm.inForce?.answer], ["not_followed", "in_force"]);

      await w.done("ann", withdrawFact, { fact, reason: REASON });
      await w.settle();
      const gone = await read(w, of);
      assert.deepEqual([gone.reads, gone.shows], [null, { none: "words_unread" }]);
      assert.equal(gone.had[0]?.outcome, "not_followed");
      assert.deepEqual(gone.inForce?.reason, { provisionWithdrawn: "21" });
      await w.done("ann", holdPortion, provision);
      const again = await read(w, of);
      assert.deepEqual([again.reads, again.inForce?.answer], ["not_followed", "in_force"]);
    },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a provision that is overridden isn't said to have stood once it is withdrawn, nor to be displaced for certain by one that is":
    async (state, env) => {
      const w = world(state, env);
      const { of: act } = await begun(w);
      const { document: text } = await bring(w, `Harbour rules 8. ${BYLAW}`);
      const norm = await declared(w, text, "2019-05-01", undefined, "Harbour rules 8");
      const { document } = await bring(w, "Order on harbour rules 8: it goes before those rules.");
      const order = await declared(w, document, "2020-01-01", undefined, "Order on harbour rules 8");
      await adopts(w, order, act.office);
      const hold = async (of: string, path: string, its: string) =>
        (await w.done("ann", holdPortion, { norm: of, path, passage: first(its), requires: [] })).id;
      const seven = await hold(norm, "7", text);
      await hold(norm, "8", text);
      const by = await hold(order, "1", document);
      for (const path of ["7", "8"])
        await w.done("ann", recordOverride, {
          ...{ by: { norm: order, path: "1" }, target: { norm, path }, until: { revision: true } },
          ...{ cites: first(document), reason: "It says so." },
        });
      const reads = (portion: string) =>
        stoodFor(answersOf(w), { ...act, norm, portion } as Parameters<typeof stoodFor>[1], null, null)?.inForce;
      const open = (why: string) => ({ reads: "not_known", why });
      assert.deepEqual([reads("7"), reads("8")], [{ reads: "yes" }, { reads: "yes" }]);
      await w.done("ann", withdrawFact, { fact: seven, reason: REASON });
      assert.deepEqual([reads("7"), reads("8")], [open("provisionWithdrawn"), { reads: "yes" }]);
      await w.done("ann", withdrawFact, { fact: by, reason: REASON });
      assert.deepEqual(reads("8"), open("overriddenBy"));
    },
});
