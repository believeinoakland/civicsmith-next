// Who is told of a member's look at the flag on the work, where what moved is a question that some may not see. Ann sees
// what is limited to the hidden project; Bo works in the first project alone.
import assert from "node:assert/strict";
import { cascade, RECORD_PACKAGE, type RecordHold } from "@civicsmith/kernel-record";
import { type PackageStore, transact } from "@civicsmith/kernel-store";
import { REEVALUATION_PACKAGE } from "@civicsmith/slice-reevaluation";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, MINUTE, TIPS, value, type Who, type World } from "@civicsmith/world";
import { opened } from "@civicsmith/world/slice-inquiry";
import * as C from "../../contract.ts";
import { bare, condition, evidence, FIRST, stated } from "./support.ts";
import { world } from "./world.ts";

const WORD = "Kestrel";
/** Sets off over a question a cascade that is no act on it, as the record does where a note on it or the question goes. */
async function setOff(w: World, source: string): Promise<void> {
  const { store, record } = w.holds(REEVALUATION_PACKAGE);
  const ctx = await w.as("ann");
  const producedBy = { component: REEVALUATION_PACKAGE.name, version: "0.1.0" };
  transact(store as unknown as PackageStore, { producedBy, actor: ctx.caller }, (tx) => {
    value(cascade(record() as RecordHold, tx, ctx, { cause: "substantive_annotation", source } as never));
    return { ok: true, value: true } as const;
  });
  await w.settle();
}
const flags = (w: World, who: Who) => w.done(who, C.flagsOn, { project: TIPS, ...FIRST });
/** The looks that a member is told of, each by whom and by its act. */
const looks = async (w: World, who: Who) =>
  (await w.done(who, C.wordsKept, { project: TIPS, ...FIRST })).items
    .filter(({ on }) => on === "flag")
    .map(({ by, written }) => ({ by: by as string, act: written.act }));
const expunging = (what: { readonly acts: readonly string[] } | { readonly purged: string }) => ({
  ...{ project: TIPS, ground: { ground: "confidential" } as const, reason: "Told in confidence.", what },
});
const keeps = (w: World) => [C.PROJECTS_PACKAGE, RECORD_PACKAGE as never].flatMap((of) => w.keeps(of, WORD));

export const Cases = casesObject({
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a look at the flag on the work is told only to whoever sees what moved, and goes by its id once that is purged":
    async (state, env) => {
      const w = world(state, env);
      const hidden = await opened(w, "What did our source say?", { project: MINE });
      await stated(w, "Whether the tips were shared.");
      await w.done("ann", C.setCondition, condition([evidence(hidden)]));
      await w.settle();
      await w.pass(MINUTE);
      await setOff(w, hidden);

      const [hers] = (await flags(w, "ann")).items;
      assert.deepEqual(
        [hers?.on, hers?.moved.map(({ source, cause }) => [source, cause])],
        ["work", [[hidden, "substantive_annotation"]]],
      );
      const his = await flags(w, "bo");
      assert.deepEqual([his.items, his.withheld], [[], true]);
      const look = { project: TIPS, on: "work", note: bare(`${WORD} said so.`), seen: String(hers?.stamp) };
      assert.deepEqual(await w.done("ann", C.lookedAtFlag, look), { cleared: true });

      const told = await looks(w, "ann");
      assert.deepEqual([told.map(({ by }) => by), await looks(w, "bo")], [["ann"], []]);
      const byAct = expunging({ acts: told.map(({ act }) => act) });
      assert.equal(await w.refused("bo", C.expungeFromProject, byAct), "nothing_there");

      await w.purge(hidden);
      assert.deepEqual(await looks(w, "ann"), []);
      assert.notDeepEqual(keeps(w), []);
      await w.done("bo", C.expungeFromProject, expunging({ purged: hidden }));
      await w.settle();
      assert.deepEqual(keeps(w), []);
    },
});
