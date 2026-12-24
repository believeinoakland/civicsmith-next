// What keeps every act from running and who sets it going again: the pause, a member who left, a browser never read;
// what is due; and what an act's history says of the turns that passed.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  actHistory,
  checkNow,
  dueSlate,
  fetchingPause,
  fetchingPauses,
  pauseFetching,
  ratifySweep,
  resumeFetching,
  standingBehind,
  stopAct,
  takeOverAct,
} from "../../contract.ts";
import { draft, list, looks, plant, watchOf } from "./acts.ts";
import { DAY, id, MINUTE, SITE, TIPS, WEEK, type World, world } from "./support.ts";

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
      assert.deepEqual(fetchingPause(w.operating), { ok: true, value: null });
      assert.equal(await w.refused("ada", resumeFetching, {}), "fetching_stands");
      assert.equal(await w.refused("ada", pauseFetching, { reason: " " }), "reason_malformed");
      const paused = await w.done("ada", pauseFetching, { reason: "The bill." });
      assert.deepEqual([paused.by, paused.reason], ["ada", "The bill."]);
      assert.equal(await w.refused("ada", pauseFetching, { reason: null }), "fetching_stands");
      assert.deepEqual(fetchingPause(w.operating), { ok: true, value: paused });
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
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  "an act whose member left pauses until another takes it over, and then presents as them": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "bo", document, TIPS);
    await w.settle();
    assert.equal(await w.refused("ann", takeOverAct, { act: watch }), "act_standing");
    assert.deepEqual(await standingBehind(w.operating, "watch")("bo" as never), [{ ref: watch, project: TIPS }]);
    assert.deepEqual(await standingBehind(w.operating, "sweep")("bo" as never), []);
    w.here.left.add("bo");
    await w.pass(3 * WEEK);
    assert.equal((await looks(w, "ann", watch)).length, 1);
    const [paused] = (await list(w, "ann")).items;
    assert.ok(
      paused !== undefined &&
        !paused.running.runs &&
        paused.running.why.includes("member_gone") &&
        paused.behind.active === false,
    );
    assert.equal(await w.refused("cy", takeOverAct, { act: watch }), "act_unknown");
    assert.equal(await w.refused("ada", takeOverAct, { act: watch }), "not_joined");
    const taken = await w.done("ann", takeOverAct, { act: watch });
    assert.deepEqual([taken.behind.member, taken.behind.active], ["ann", true]);
    await w.settle();
    const [look] = await looks(w, "ann", watch);
    assert.equal(look?.as, "ann");
    const history = (await w.done("ann", actHistory, { act: watch, after: null, limit: 9 })).items;
    assert.deepEqual(
      history.map((one) => one.did),
      ["not_run", "taken_over", "made"],
    );
    assert.ok(history[0]?.did === "not_run" && history[0].why.includes("member_gone") && history[0].turns === 2);
  },
  // canon:wsngq2 — A ratified sweep keeps running after its ratifier stops being an owner, until it is changed or taken out of force
  "a member who comes back has their acts run again, and any member of its project takes a sweep over, ratifying nothing":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", MINUTES, TEXT);
      const { watch } = await watchOf(w, "bo", document);
      w.here.left.add("bo");
      await w.pass(DAY);
      assert.deepEqual(await looks(w, "ann", watch), []);
      w.here.left.delete("bo");
      await w.pass(DAY + MINUTE);
      assert.equal((await looks(w, "ann", watch)).length, 1);

      const { sweep, version } = await draft(w, "ann");
      const ratified = await w.done("ann", ratifySweep, { sweep, version });
      w.here.left.add("ann");
      const taken = await w.done("bo", takeOverAct, { act: sweep });
      assert.equal(taken.behind.member, "bo");
      w.here.left.delete("ann");
      const history = (await w.done("ann", actHistory, { act: sweep, after: null, limit: 9 })).items;
      assert.deepEqual(
        history.map((one) => one.did),
        ["taken_over", "ratified", "made"],
      );
      assert.equal(ratified.ratified?.by, "ann");
    },
  "an act's history is read a page at a time, and its refusals are the usual ones": async (state, env) => {
    const w = await world(state, env);
    const { request } = await plant(w, "ann", {}, TIPS);
    await w.done("ann", stopAct, { act: request, reason: "Enough." });
    const first = await w.done("bo", actHistory, { act: request, after: null, limit: 1 });
    assert.equal(first.items[0]?.did, "stopped");
    const rest = await w.done("bo", actHistory, { act: request, after: first.next, limit: 9 });
    assert.deepEqual([rest.items.map(({ did }) => did), rest.next], [["made"], null]);
    assert.equal(await w.refused("bo", actHistory, { act: request, after: "?", limit: 1 }), "position_malformed");
    assert.equal(await w.refused("cy", actHistory, { act: request, after: null, limit: 1 }), "act_unknown");
    assert.equal(await w.refused("cy", stopAct, { act: request, reason: null }), "act_unknown");
    assert.equal(await w.refused("ann", stopAct, { act: id("SWEEP-1"), reason: null }), "act_unknown");
    const { request: other } = await plant(w, "ann");
    assert.equal(await w.refused("ann", stopAct, { act: other, reason: " " }), "reason_malformed");
    // canon:m3nb22 — A count is a disclosure
    // A position met in one act tells no entry's number in another.
    await w.done("ann", stopAct, { act: other, reason: null });
    const { next } = await w.done("ann", actHistory, { act: other, after: null, limit: 1 });
    assert.ok(next !== null && next !== first.next);
    assert.equal(await w.refused("ann", actHistory, { act: request, after: next, limit: 1 }), "position_malformed");
  },
});
