// How a determination that names a part of a law is marked where another part of the law was repealed: one that holds it,
// one that lies in it, and one beside it.
import assert from "node:assert/strict";
import { declareNorm, holdPortion, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { beginDetermination } from "../../contract.ts";
import { begun, day, event, placed, seenBy, stating } from "./support.ts";
import { world } from "./world.ts";

/** An ordinance in force for years, whose text is a document of its own. */
async function ordinance(w: World, citation: string) {
  const { document } = await bring(w, `${citation}: a lease is put to a vote.`);
  const cites = { document, extent: paragraph(0) };
  const bound = (on: string) => ({ stated: true, date: day(on), cites });
  const { id } = await w.done("ann", declareNorm, {
    ...{ citation, kind: "ordinance", issuer: { name: "The Selectboard" }, held: { state: "text", text: [cites] } },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: bound("2000-01-01"), end: bound("2030-12-31") },
    ...{
      basis: null,
      supersedes: null,
      reason: "It is the law here.",
      inquiry: null,
      restrictedTo: null,
      detail: null,
    },
  });
  return { norm: String(id), document: String(document), cites };
}
type Written = Parameters<typeof writeRelation>[2];

export const Cases = casesObject({
  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  // canon:xhmky6 — Portion, of an instrument
  "a part of a law is marked once one that holds it, or lies in it, is repealed, or the day of that moves, and not for one beside it":
    async (state, env) => {
      const w = world(state, env);
      const { of } = await begun(w);
      const [law, repealing] = [await ordinance(w, "Harbour rules"), await ordinance(w, "Harbour repeals")];
      const passage = law.cites;
      for (const path of ["5", "5(a)", "5(a)(1)", "5(b)", "5.1", "6"])
        await w.done("ann", holdPortion, { norm: law.norm, path, passage, requires: [] });
      const repeals = async (path: string, by: string) => {
        const relation = {
          ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: repealing.norm, path: null } },
          ...{ to: { norm: law.norm, path }, cites: repealing.cites, effective: { event: by } },
          ...{ detail: null, reason: "It says so.", proposal: null },
        };
        value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Written));
      };
      const determined = async () => {
        const { norms, ...rest } = await stating(w, { ...of, norms: [law] });
        const named = norms.map((one) => ({ ...one, portion: "5(a)" }));
        return (await w.done("ann", beginDetermination, { project: TIPS, ...rest, norms: named })).determination;
      };
      const isMarked = async (id: string) => (await seenBy(w, id)).norms[0]?.changed;
      // Each repeal takes effect after the act, so that the rule stood on its day all the same.
      const [beside, around] = [await event(w, day("2025-01-10")), await event(w, day("2025-01-10"))];

      const first = await determined();
      for (const path of ["5(b)", "5.1", "6"]) await repeals(path, beside);
      assert.equal(await isMarked(first), false, "what is beside it");
      await repeals("5", around);
      assert.equal(await isMarked(first), true, "what holds it");

      const second = await determined();
      await placed(w, beside, day("2025-09-10"));
      assert.equal(await isMarked(second), false, "the day of what is beside it");
      await placed(w, around, day("2025-09-10"));
      assert.equal(await isMarked(second), true, "the day of what holds it");

      const third = await determined();
      assert.equal(await isMarked(third), false);
      await repeals("5(a)(1)", beside);
      assert.equal(await isMarked(third), true, "what lies in it");
    },
});
