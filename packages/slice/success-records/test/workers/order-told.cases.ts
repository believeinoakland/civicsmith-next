// What owners are told of an edition that states how an act was put right, once the days of the record don't tell any more that
// this came after the act, or say that it came before.
import assert from "node:assert/strict";
import { linkCure } from "@civicsmith/slice-breach-effects";
import { askForDate } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type World } from "@civicsmith/world";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { canceled } from "@civicsmith/world-determinations/cases";
import { carryOutcome, curesBeside } from "../../contract.ts";
import { caseOf } from "./given.ts";
import { breach, carrying, cured, day, event, governs, overOnly, piece, placedAt } from "./support.ts";
import { successesOf, world } from "./world.ts";

type Its = Awaited<ReturnType<typeof breach>>;
/** An edition that states a cure of a breach, and what ann and bo are told of it. */
async function stated(w: World, its: Its, cure: string) {
  const { carried } = (await w.done("ann", carryOutcome, carrying({ cure }, its))).carried;
  const { slot } = caseOf(w, its.found);
  const edition = await its.found.publish({ of: its.found.edition.case });
  slot.published(TIPS, [carried], edition);
  const toldTo = async (who: "ann" | "bo") =>
    overOnly(await slot.over(await w.as(who), TIPS, edition))?.map((one) => one && [one.carried, one.is, one.why]);
  /** How many cures a letter that states the breach leaves unsaid, as ann is told. */
  const apart = async () => {
    const of = { determination: its.id, norm: its.norm, portion: null };
    return curesBeside(successesOf(w), await w.as("ann"), of).apart.length;
  };
  return { carried, apart, told: async () => [await toldTo("ann"), await toldTo("bo")] };
}
/** The same of an act of 3 June that the office undid by a letter of 4 August. */
async function undone(w: World) {
  const its = await breach(w);
  const { document } = await canceled(w, { on: "2024-08-04", by: its.office });
  const cure = { undone: await passage(w, document, 0) };
  const linked = await w.done("ann", linkCure, { breach: its.id, norm: its.norm, portion: null, cure, why: null });
  return { its, ...(await stated(w, its, linked.cure.cure)) };
}

export const Cases = casesObject({
  // canon:25jh66 — Comparison is three-valued: before, after or undetermined
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an act undone by a letter of the same day is told as open, by one of an earlier day as not undone, and of a later as before":
    async (state, env) => {
      const w = world(state, env);
      const { its, carried, told, apart } = await undone(w);
      assert.deepEqual([await told(), await apart()], [[[], []], 0]);
      for (const [on, why, left] of [
        ["2024-08-04", "order_untold", 1],
        ["2024-09-01", "not_after", 0],
      ] as const) {
        await placedAt(w, its.act, on);
        const over = [[carried, "undone", why]];
        // A letter says that the act may have been put right only while the days leave that open.
        assert.deepEqual([await told(), await apart()], [[over, over], left], on);
      }
      await placedAt(w, its.act, "2024-06-03");
      assert.deepEqual(await told(), [[], []]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8ghvb1 — Undetermined is a first-class answer
  "where a paper that not every owner sees alone says that the act was later, or that it wasn't, it is open to all, and why is told to who sees it":
    async (state, env) => {
      const w = world(state, env);
      const { its, carried, told } = await undone(w);
      const open = [[[carried, "undone", "order_untold"]], [[carried, "undone", "undetermined"]]];
      const byHidden = async (words: string, on: string) => {
        const { document } = await piece(w, words, DUES);
        const cited = { document, extent: paragraph(0) };
        const dated = { passage: cited, kind: "meeting", value: day(on), method: "read" };
        const { id: datedFact } = await w.done("ann", askForDate, dated as never);
        await governs(w, its.act, { datedFact, passage: cited } as never);
      };
      await byHidden("It was signed on 1 September 2024.", "2024-09-01");
      assert.deepEqual(await told(), open);
      // By the days that all see the letter is the older now; by ann's paper, of the act's own day.
      await placedAt(w, its.act, "2024-09-01");
      await byHidden("It was signed on 4 August 2024.", "2024-08-04");
      assert.deepEqual(await told(), open);
    },

  // canon:25jh66 — Comparison is three-valued: before, after or undetermined
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "a later act that the days show to have come before the breach is told as no cure": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const later = await its.determined("compliant", await event(w, day("2024-09-10")));
    const { carried, told } = await stated(w, its, await cured(w, its, later));
    assert.deepEqual(await told(), [[], []]);
    await placedAt(w, its.act, "2024-09-20");
    const over = [[carried, "cure", "not_after"]];
    assert.deepEqual(await told(), [over, over]);
  },
});
