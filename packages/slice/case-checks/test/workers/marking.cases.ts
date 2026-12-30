// How a case marks its parts, as fact or as somebody's own, is confirmed by whoever prepares it, of its words as they stand.
import assert from "node:assert/strict";
import { chooseCredit } from "@civicsmith/slice-case-evidence";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, type Who, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import * as C from "../../contract.ts";
import { composed, drafted, finding, judged, kept, worded, written } from "./support.ts";
import { checksOf, world } from "./world.ts";

/** What a member who would prepare a draft's case is still asked to confirm of its marking, `null` for nothing. */
const markingOf = async (w: World, draft: string, who: Who = "ann") =>
  (await composed(w, draft, {}, who)).wants.find((one) => one.want === "marking_confirmed") ?? null;
const says = (text: string, as: "opinion" | "question") => ({ account: [{ text, cites: [], as, framedBy: null }] });

export const Cases = casesObject({
  // canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
  // canon:cg6zej — Publication ceremony
  "whoever prepares a case confirms how it is marked, anew after any edit, and another owner's word doesn't serve":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", "The Board met in May.");
      const question = await finding(w, [document]);
      const draft = await drafted(w, [question], [document]);
      checksOf(w);
      await written(w, draft, worded(question));
      // It is asked of a case with nothing in it that seems to be marked wrongly too.
      const first = await markingOf(w, draft);
      assert.deepEqual([first?.told, first?.want === "marking_confirmed" && first.seems], ["owners", []]);

      const claim = "The Board doesn't care about the shops.";
      await written(w, draft, says(claim, "opinion"));
      const want = await markingOf(w, draft);
      if (want?.want !== "marking_confirmed") assert.fail("it is not wanted");
      assert.deepEqual(want.seems, [{ at: "account[0].text", as: "opinion", says: claim, why: ["reads_as_fact"] }]);
      // Beside those the owner is given all that isn't stated as fact, and so what is.
      assert.deepEqual(want.own.map(({ at, as }) => [at, as]).sort(), [
        ["account[0].text", "opinion"],
        ["statements.acknowledgment[0].text", "opinion"],
        ["statements.left_out[0].text", "own_reason"],
        ["statements.scope[0].text", "own_reason"],
        ["statements.why_this_subject[0].text", "own_reason"],
      ]);
      const act = { project: TIPS, draft, of: { marking: true } } as const;
      const old = first?.want === "marking_confirmed" ? (first.shown as string) : assert.fail("it is not wanted");
      assert.equal(await w.refused("ann", C.acknowledgeForCase, { ...act, shown: old }), "shown_moved");
      await w.done("ann", C.acknowledgeForCase, { ...act, shown: want.shown as string });
      await w.pass(SECOND);
      assert.equal(await markingOf(w, draft), null);
      const prepared = kept(await composed(w, draft));

      // Another owner who would prepare it says so for themself, which takes nothing from the first one's word.
      (w.here.projects.get(TIPS) ?? assert.fail("no project")).owners.add("bo");
      const on = { project: TIPS, draft, for: "publishing" } as const;
      await w.done("bo", chooseCredit, { on, credit: { level: "team" }, reason: "It is the team's." });
      const theirs = await markingOf(w, draft, "bo");
      if (theirs?.want !== "marking_confirmed") assert.fail("it is not wanted");
      await w.done("bo", C.acknowledgeForCase, { ...act, shown: theirs.shown as string });
      await w.pass(SECOND);
      assert.deepEqual([await markingOf(w, draft, "bo"), await markingOf(w, draft)], [null, null]);

      // The same words marked otherwise are another marking; and of a case already prepared, whose text is fixed, none is asked.
      await written(w, draft, says(claim, "question"));
      assert.notEqual(await markingOf(w, draft), null);
      assert.deepEqual((await judged(w, prepared)).wants, []);
    },
});
