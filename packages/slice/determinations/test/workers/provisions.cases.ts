// How a determination is marked by what was done to the section through which a law puts its rule on the office, to a part
// of a rule that it names whole, and by the office's later adoption of another edition of the rule.
import assert from "node:assert/strict";
import { recordImposition } from "@civicsmith/substrate-norm-binding";
import { declareNorm, holdPortion, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { adopts, begun, day, determined, norm, seenBy } from "./support.ts";
import { world } from "./world.ts";

const reason = "It says so.";
/** An ordinance in force for years, with the sections given, whose text is a document of its own. */
async function ordinance(w: World, citation: string, sections: readonly string[] = []) {
  const { document } = await bring(w, `${citation}: a lease is put to a vote.`);
  const cites = { document, extent: paragraph(0) };
  const bound = (on: string) => ({ stated: true, date: day(on), cites });
  const { id } = await w.done("ann", declareNorm, {
    ...{ citation, kind: "ordinance", issuer: { name: "The Selectboard" }, held: { state: "text", text: [cites] } },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: bound("2000-01-01"), end: bound("2030-12-31") },
    ...{ basis: null, supersedes: null, reason, inquiry: null, restrictedTo: null, detail: null },
  });
  for (const path of sections) await w.done("ann", holdPortion, { norm: id, path, passage: cites, requires: [] });
  return { norm: String(id), document: String(document), cites };
}
type Written = Parameters<typeof writeRelation>[2];

export const Cases = casesObject({
  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  "a rule named whole is marked once the section by which a law imposes it was repealed, or a part of the rule was, and not for another section of that law; and one adopted, once the office adopts another edition":
    async (state, env) => {
      const w = world(state, env);
      const { of } = await begun(w);
      const [rule, law] = [
        await ordinance(w, "Harbour rules", ["2"]),
        await ordinance(w, "Harbour orders", ["4", "6"]),
      ];
      const by = { norm: law.norm, path: "4" };
      await w.done("ann", recordImposition, {
        takes: { whole: true },
        norm: rule.norm,
        body: of.office,
        by,
        cites: law.cites,
        reason,
      });
      const repealing = await ordinance(w, "Harbour repeals");
      const repeals = async (its: string, path: string) => {
        const relation = {
          ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: repealing.norm, path: null } },
          // After the act, so that all stood on its day.
          ...{ to: { norm: its, path }, cites: repealing.cites, effective: { date: "2025-01-10" } },
          ...{ detail: null, reason, proposal: null },
        };
        value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Written));
      };
      const isMarked = async (id: string) => (await seenBy(w, id)).norms[0]?.changed;

      const first = await determined(w, { ...of, norms: [rule] });
      await repeals(law.norm, "6");
      assert.equal(await isMarked(first), false, "another section of the law");
      await repeals(law.norm, "4");
      assert.equal(await isMarked(first), true, "the section that imposes it");

      const second = await determined(w, { ...of, norms: [rule] });
      assert.equal(await isMarked(second), false);
      await repeals(rule.norm, "2");
      assert.equal(await isMarked(second), true, "a part of the rule itself");

      const [old, revised] = [await norm(w, "HSO 7/21"), await norm(w, "HSO 7/21", ["2001-01-01", "2030-12-31"])];
      await adopts(w, old, of.office);
      const third = await determined(w, { ...of, norms: [old] });
      assert.equal(await isMarked(third), false);
      await adopts(w, revised, of.office, { date: "2025-01-10" });
      assert.equal(await isMarked(third), true, "another edition was adopted");
    },
});
