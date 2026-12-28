import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, START } from "@civicsmith/world";
import { markItemsDone, openItems, recentlyResolved, takeBackDone, whatIAnswered } from "../../contract.ts";
import { type FeedWorld, keys, to, world } from "./world.ts";

const ID = (key: string) => `others-5:${key}`;
const marks = async (w: FeedWorld, who: string, ...items: readonly string[]) =>
  (await w.done(who, markItemsDone, { items })).map(({ item, outcome }) => [item, outcome.ok ? "done" : outcome.code]);
const lately = async (w: FeedWorld, who: string) =>
  (await w.done(who, recentlyResolved, {})).resolved.map(({ item, by, subject }) => [item, by, subject.id]);

export const Cases = casesObject({
  // canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
  // canon:pzk1wd — Resolution is attributed and visible, never a deletion
  "a to-do that names no act is marked done for everybody, says by whom, and comes back when that is taken back":
    async (state, env) => {
      const w = world(state, env);
      w.said.items = [
        { kind: "general", key: "a", addressed: "nobody_yet" },
        { kind: "general", key: "b", addressed: to("cy") },
        { kind: "toDo", key: "c", addressed: "nobody_yet" },
        { kind: "noticed", key: "d" },
      ];
      assert.deepEqual(await marks(w, "bo", ID("a"), ID("b"), "others-1:c", "others-2:d", ID("none")), [
        [ID("a"), "done"],
        [ID("b"), "item_anothers"],
        ["others-1:c", "not_marked_done"],
        ["others-2:d", "not_marked_done"],
        [ID("none"), "item_unknown"],
      ]);
      const [anothers] = await w.done("bo", markItemsDone, { items: [ID("b")] });
      assert.deepEqual(anothers?.outcome.ok === false && anothers.outcome.facts, [{ name: "with", value: "cy" }]);
      for (const who of ["bo", "cy"]) assert.ok(!keys(await w.feed(who)).includes("a"), who);
      assert.equal((await w.done("bo", openItems, {})).count, 2);
      assert.deepEqual(await marks(w, "cy", ID("a")), [[ID("a"), "item_done"]]);
      assert.deepEqual(await lately(w, "cy"), [[ID("a"), "bo", "a"]]);
      const answers = async (who: string) =>
        (await w.done(who, whatIAnswered, { after: null, limit: 10 })).answered.map((one) => [
          one.did,
          one.did === "resolved" && one.subject.id,
        ]);
      assert.deepEqual([await answers("bo"), await answers("cy")], [[["resolved", "a"]], []]);

      // An administrator may end another's, and nobody else is told of it but whose it was.
      assert.deepEqual(await marks(w, "ann", ID("b")), [[ID("b"), "done"]]);
      assert.deepEqual(await lately(w, "bo"), [[ID("a"), "bo", "a"]]);
      assert.equal((await lately(w, "cy")).length, 2);

      assert.equal(await w.refused("bo", takeBackDone, { item: ID("b") }), "item_anothers");
      await w.done("cy", takeBackDone, { item: ID("a") });
      assert.equal(await w.refused("cy", takeBackDone, { item: ID("a") }), "item_unknown");
      assert.ok(keys(await w.feed("bo")).includes("a"));
      assert.deepEqual([await lately(w, "bo"), await answers("bo")], [[], []]);
      assert.equal(await w.refused({ unsigned: "bo" }, markItemsDone, { items: [ID("a")] }), "not_a_session");

      // What nobody raises any more is told of no more, and where its source fails, that there may be more.
      await marks(w, "bo", ID("a"));
      w.said.failing = "others_unreadable";
      assert.deepEqual(await w.done("bo", recentlyResolved, {}), { resolved: [], more: true });
      assert.deepEqual(await marks(w, "bo", ID("a")), [[ID("a"), "source_unanswered"]]);
      w.said.failing = null;
      w.said.items = [];
      assert.deepEqual(await w.done("bo", recentlyResolved, {}), { resolved: [], more: false });
    },

  "one marked done is to do again once raised anew, or once it holds what nobody marked": async (state, env) => {
    const w = world(state, env);
    const holding = (...instances: readonly string[]) => {
      w.said.items = [{ kind: "general", key: "a", addressed: "nobody_yet", instances }];
    };
    const isOpen = async () => (await w.feed("cy")).length === 1;
    holding("one", "two");
    await marks(w, "bo", ID("a"));
    assert.equal(await isOpen(), false);
    holding("two", "three");
    assert.equal(await isOpen(), true);
    await marks(w, "cy", ID("a"));
    holding("one", "three");
    assert.equal(await isOpen(), false, "what each member marked counts together");
    assert.deepEqual(await lately(w, "bo"), [[ID("a"), "cy", "a"]]);
    // Who sees only what was marked first isn't told that another marked what they may not see.
    holding("one", "two");
    assert.deepEqual(await lately(w, "bo"), [[ID("a"), "bo", "a"]]);
    w.said.items = [{ kind: "general", key: "a", addressed: "nobody_yet", raised: at(START + 60_000) }];
    assert.equal(await isOpen(), true);
  },
});
