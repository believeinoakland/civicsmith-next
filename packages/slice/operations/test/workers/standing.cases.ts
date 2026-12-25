// The pause as watches and requests meet it: what is due meanwhile, looking there and then, and one look afterward.
import assert from "node:assert/strict";
import {
  actHistory,
  fetchingPause,
  fetchingPauses,
  pauseFetching,
  resumeFetching,
} from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { checkNow, dueSlate } from "../../contract.ts";
import { list, looks, plant, watchOf } from "./acts.ts";
import { SITE, TIPS, WEEK, type World, world } from "./support.ts";

const MINUTES = `${SITE}/minutes.txt`;
const TEXT = "The council met on 4 May.\n\nThe fee is 40 dollars.\n";
const slate = async (w: World, who: "ann" | "sam" = "ann") => await w.done(who, dueSlate, { after: null, limit: 50 });

/** How often the site was asked, whatever else was: a timestamp is no fetch of an act's. */
const ofSite = (w: World): number => w.asked.filter((address) => address.startsWith(SITE)).length;

export const Cases = casesObject({
  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  // canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
  // canon:sygewt — Every look is recorded, including one that found nothing
  "while paused nothing is fetched unasked, every answer says so, what is due is listed, and each is due once afterward":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", MINUTES, TEXT);
      const { watch } = await watchOf(w, "ann", document);
      await w.settle();
      for (const [who, code] of [
        ["ann", "not_an_administrator"],
        ["run", "assistant_fenced"],
      ] as const)
        assert.equal(await w.refused(who, pauseFetching, { reason: null }), code);
      assert.deepEqual(fetchingPause(w.acts), { ok: true, value: null });
      assert.equal(await w.refused("ada", resumeFetching, {}), "fetching_stands");
      assert.equal(await w.refused("ada", pauseFetching, { reason: " " }), "reason_malformed");
      const paused = await w.done("ada", pauseFetching, { reason: "The bill." });
      assert.deepEqual([paused.by, paused.reason], ["ada", "The bill."]);
      assert.equal(await w.refused("ada", pauseFetching, { reason: null }), "fetching_stands");
      assert.deepEqual(fetchingPause(w.acts), { ok: true, value: paused });
      const { request } = await plant(w, "ann", {}, TIPS);
      const made = ofSite(w);
      await w.pass(3 * WEEK);
      assert.equal(ofSite(w), made);
      const [still] = (await list(w, "ann", { which: "not_running" })).items;
      assert.ok(still !== undefined && !still.running.runs && still.running.why[0] === "fetching_paused");
      assert.deepEqual([still.running.due, still.running.overdue], [true, true]);
      const due = await slate(w);
      assert.deepEqual(due.paused, paused);
      assert.deepEqual(
        due.items.map((one) => [one.of, one.act]),
        [
          ["request", request],
          ["watch", watch],
        ],
      );
      assert.deepEqual(
        (await slate(w, "sam")).items.map(({ act }) => act),
        [watch],
      );
      assert.equal(await w.refused("ann", dueSlate, { after: "x", limit: 1 }), "position_malformed");
      // canon:5x3e2t — Check a source now
      const looked = await w.done("ann", checkNow, { act: watch });
      assert.deepEqual([looked.looks[0]?.found.found, looked.paused], ["unchanged", paused]);
      await w.pass(2 * WEEK);
      const { resumed } = await w.done("ada", resumeFetching, {});
      await w.settle();
      const all = await looks(w, "ann", watch);
      assert.equal(all.length, 3, "due once, whatever turns it missed");
      const [entry] = (await w.done("ann", actHistory, { act: watch, after: null, limit: 5 })).items;
      assert.ok(entry?.did === "not_run");
      assert.deepEqual([entry.why, entry.turns, entry.by], [["fetching_paused"], 1, null]);
      const pauses = await w.done("ann", fetchingPauses, { after: null, limit: 10 });
      assert.deepEqual(pauses.items, [{ paused, resumed: { by: "ada", at: resumed } }]);
      assert.equal(await w.refused("ann", fetchingPauses, { after: "x", limit: 10 }), "position_malformed");
      assert.deepEqual(
        w.asked.filter((address) => address.endsWith("budget.txt")).length > 0,
        true,
        "the request was asked for",
      );
    },
});
