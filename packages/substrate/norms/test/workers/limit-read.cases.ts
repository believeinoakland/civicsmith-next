// A member's word that they read a target's limit at the passage cited for it, where it couldn't be told whether the words
// there have it: kept beside what those were found to have, and told to whoever is told the target.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  confirmLimit,
  declareNorm,
  limitReadsOf,
  type NormId,
  normChangesSeen,
  normOf,
  normsChangedAfter,
  registerLimitReader,
  type Target,
  withdrawFact,
} from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  expunged,
  inUse,
  PROJECT_A,
  page,
  refusedWith,
  released,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

/** A policy's detail with a target whose limit is cited on a page of the first document, and what it measures on one of the
 *  second; `named` names the part as a target. */
function aimed(limit: string, measured = limit, named = true) {
  const [cites, metric] = [page(limit, 0), page(measured, 0)];
  const target: Target = {
    metric: { words: "Time to a fire", cites: metric },
    threshold: {
      comparator: "at_most",
      figure: { value: "8", sign: "+", precision: "exact", unit: "minutes" },
      cites,
    },
    period: { words: "each year", cites: metric },
    definition: { stated: false },
  };
  return { parts: [{ at: ["target"], rests: [cites, metric], ...(named && { target: named }) }], target };
}
const policy = (document: string, detail: unknown) =>
  declaration(whole(document), { kind: "policy", citation: "HSO 4/21", detail });
const confirming = (norm: string) => ({ norm, reason: "The page gives eight minutes." });
const readsOf = (w: World, norm: string, ctx: CallContext) => value(limitReadsOf(w.norms, ctx, norm as NormId));

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
  "a member says that they read a limit of which it can't be told, one at a time, and it is told as theirs until it is withdrawn":
    async (s) => {
      const w = await world(s);
      value(registerLimitReader(w.norms, async () => null));
      const doc = captured(w);
      const { id } = await wrote(w, declareNorm, policy(doc, aimed(doc)));
      assert.deepEqual(readsOf(w, id, w.ctx.bo), []);
      // `limit_not_open`: the limit is `null` to Ann, who sees the paper and declared the norm, and no reading stands.
      const first = await wrote(w, confirmLimit, confirming(id));
      assert.deepEqual(
        [first.norm, first.by, first.reason, first.withdrawn],
        [id, w.ctx.ann.caller, "The page gives eight minutes.", null],
      );
      assert.deepEqual(readsOf(w, id, w.ctx.bo), [first]);
      assert.equal(value(normOf(w.norms, w.ctx.bo, id)).targetInText, null, "what the words were found to have stays");
      refusedWith(await act(w, confirmLimit, confirming(id), w.ctx.bo), "limit_not_open", "one stands");

      // `fact_unknown`: Bo sees the norm and its one paper, so the whole target; `fact_withdrawn`: it stands.
      const gone = { fact: first.id, reason: "That was the row for the night watch." };
      const { withdrawn } = await wrote(w, withdrawFact, gone, w.ctx.bo);
      assert.deepEqual(readsOf(w, id, w.ctx.ann), [{ ...first, withdrawn }]);
      inUse(w, doc, false);
      refusedWith(await act(w, confirmLimit, confirming(id), w.ctx.bo), "document_not_in_use");
      inUse(w, doc, true);
      // `limit_not_open`: the one before is withdrawn; `document_not_in_use`: the paper is in use again.
      const second = await wrote(w, confirmLimit, confirming(id), w.ctx.bo);
      assert.deepEqual(readsOf(w, id, w.ctx.ann), [second, { ...first, withdrawn }]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "nothing waits for a reading where there is no target, its limit was found or found missing, or that was never asked, and one answer says so of each":
    async (s) => {
      const w = await world(s);
      const [found, missing, other] = [captured(w), captured(w), captured(w)];
      value(registerLimitReader(w.norms, async (_ctx, { document }) => String(document) === found));
      const all = [
        policy(found, aimed(found)),
        policy(missing, aimed(missing)),
        policy(other, null),
        policy(other, aimed(other, other, false)),
      ];
      for (const given of all) {
        const { id } = await wrote(w, declareNorm, given);
        refusedWith(await act(w, confirmLimit, confirming(id)), "limit_not_open");
        assert.deepEqual(readsOf(w, id, w.ctx.ann), []);
      }
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "whoever isn't told the target, by what it measures alone, is told of no reading of its limit and can't withdraw it, and it goes with the paper":
    async (s) => {
      const w = await world(s);
      value(registerLimitReader(w.norms, async () => null));
      const [open, hidden] = [captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
      const { id } = await released(w, whole(open), { detail: aimed(open, hidden) });
      // `limit_not_open`: Ann sees both papers, and no reading stands.
      const read = await wrote(w, confirmLimit, confirming(id));
      const { changes } = normsChangedAfter(w.norms, null, 500);
      const of = changes.filter((one) => "fact" in one && one.is === "limit_read").map(({ position }) => position);
      const told = (ctx: CallContext) => [readsOf(w, id, ctx), normChangesSeen(w.norms, ctx, of)];
      assert.deepEqual(told(w.ctx.ann), [[read], ["seen"]]);
      assert.deepEqual(told(w.ctx.bo), [[], ["withheld"]]);
      const gone = { fact: read.id, reason: "I see no such paper." };
      refusedWith(await act(w, withdrawFact, gone, w.ctx.bo), "fact_unknown");
      refusedWith(
        await act(w, confirmLimit, confirming(id), w.ctx.bo),
        "limit_not_open",
        "as where there is no target",
      );

      await expunged(w, hidden, { ground: "unlawful_to_hold" });
      assert.deepEqual(readsOf(w, id, w.ctx.ann), []);
      await w.fireOnce();
      assert.deepEqual(told(w.ctx.ann), [[], ["withheld"]]);
      refusedWith(await act(w, withdrawFact, gone), "fact_unknown");
    },
});
