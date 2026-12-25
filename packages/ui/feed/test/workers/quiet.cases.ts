import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DAY, START, TIPS } from "@civicsmith/world";
import {
  endMute,
  endSnooze,
  lookedAtCase,
  muteItem,
  muteKinds,
  openItems,
  readFeed,
  snoozeCase,
  whatIAnswered,
  whatIQuieted,
} from "../../contract.ts";
import { inProject, keys, question, to, world } from "./world.ts";

export const Cases = casesObject({
  // canon:x3vv2s — A mute is personal, per item or per kind within a case, and a To-do cannot be muted
  // canon:6mh4f1 — A member's own feed states what it suppresses, and a mute is undone from there
  "a mute quiets its own member's feed alone, says what it keeps out, and is ended from there": async (state, env) => {
    const w = world(state, env);
    w.said.questions.set("INQ-1", { title: "Who voted?" });
    w.said.above.set("b", ["INQ-1"]);
    w.said.items = [
      { kind: "status", key: "a" },
      { kind: "noticed", key: "b" },
      { kind: "noticed", key: "c", case: question("INQ-1") },
      { kind: "noticedToo", key: "d", case: question("INQ-1") },
      { kind: "noticed", key: "e" },
      { kind: "toDo", key: "f", addressed: to("bo") },
    ];
    await w.done("bo", muteItem, { item: "others-3:a" });
    await w.done("bo", muteKinds, { case: "INQ-1", kinds: ["thing_noticed"] });
    assert.deepEqual(keys(await w.feed("bo")), ["d", "f", "e"], "a kind not named, or under no such case, still comes");
    assert.deepEqual([...keys(await w.feed("ann"))].sort(), ["a", "b", "c", "d", "e"]);
    const { quieted } = await w.done("bo", readFeed, { order: "usual", class: null, after: null, limit: 1 });
    assert.equal(quieted, 2);
    const { quiet } = await w.done("bo", whatIQuieted, {});
    assert.deepEqual(
      quiet.map((one) => (one.quiet === "case" ? null : [one.quiet, one.kind, one.keeps])),
      [
        ["item", "thing_status", 1],
        ["kind", "thing_noticed", 2],
      ],
    );
    assert.deepEqual((await w.done("ann", whatIQuieted, {})).quiet, []);
    // canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
    w.said.failing = "others_unreadable";
    assert.deepEqual(
      (await w.done("bo", whatIQuieted, {})).quiet.map((one) => one.quiet !== "case" && one.keeps),
      [null, null],
    );
    assert.equal(await w.refused("bo", muteItem, { item: "others-2:e" }), "source_unanswered");
    w.said.failing = null;

    assert.equal(await w.refused("bo", muteItem, { item: "others-1:f" }), "to_do_not_muted");
    assert.equal(await w.refused("ann", muteItem, { item: "others-1:f" }), "item_unknown", "another's to-do");
    const kinds = (...named: string[]) => w.refused("bo", muteKinds, { case: "INQ-1", kinds: named });
    assert.deepEqual(
      [await kinds("thing_to_do"), await kinds("no_such_kind"), await kinds()],
      ["to_do_not_muted", "kind_unknown", "kind_unknown"],
    );
    assert.equal(await w.refused("bo", muteKinds, { case: "INQ-2", kinds: ["thing_noticed"] }), "case_unknown");

    assert.deepEqual(await w.done("bo", endMute, { item: "others-3:a" }), { ended: true });
    assert.deepEqual(await w.done("bo", endMute, { case: "INQ-1", kind: "thing_noticed" }), { ended: true });
    assert.deepEqual(await w.done("bo", endMute, { case: "INQ-1", kind: "thing_noticed" }), { ended: false });
    assert.equal((await w.feed("bo")).length, 6);
  },

  // canon:xmg6pv — A member may snooze a case until a local date or an instant; a snooze changes no item
  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  "a case put off until a local day marks its items for its member until that day begins": async (state, env) => {
    const w = world(state, env);
    w.said.questions.set("INQ-1", { title: "Who voted?" });
    w.said.items = [
      { kind: "toDo", key: "a", case: question("INQ-1"), addressed: to("bo") },
      { kind: "noticed", key: "b" },
    ];
    const day = at(START + 3 * DAY).slice(0, 10);
    const { until } = await w.done("bo", snoozeCase, { case: "INQ-1", until: day });
    assert.equal(Date.parse(until), Date.parse(`${day}T08:00:00Z`), "a day begins in the team's zone");
    const snoozed = async () => (await w.feed("bo")).map((one) => one.snoozed);
    assert.deepEqual(await snoozed(), [until, null], "the item is in the feed still, and says so");
    assert.deepEqual(await w.done("bo", openItems, {}), { count: 1, whole: true });
    const { answered } = await w.done("bo", whatIAnswered, { after: null, limit: 10 });
    assert.deepEqual(
      answered.map((one) => one.did === "snoozed" && [one.case.title, one.until]),
      [["Who voted?", until]],
    );
    const put = (until: string) => w.refused("bo", snoozeCase, { case: "INQ-1", until });
    assert.deepEqual(
      [await put(at(START - DAY)), await put(at(w.clock.now()).slice(0, 10)), await put("tomorrow")],
      ["until_passed", "until_passed", "until_malformed"],
    );
    await w.pass(3 * DAY);
    assert.deepEqual(await snoozed(), [null, null]);
    assert.deepEqual(await w.done("bo", endSnooze, { case: "INQ-1" }), { ended: false }, "it ended by itself");
  },

  // canon:34498y — The entry is standing and accumulating; it notifies again only on a snooze increment or something new
  "an item is new until the member looks at a case it is under, and one raised since is new again": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.said.items = [
      { kind: "noticed", key: "a", case: inProject(TIPS) },
      { kind: "noticed", key: "b" },
    ];
    const fresh = async () => (await w.feed("bo")).filter((one) => one.new);
    assert.equal((await fresh()).length, 2);
    await w.pass(1000);
    await w.done("bo", lookedAtCase, { case: TIPS });
    assert.deepEqual(keys(await fresh()), ["b"]);
    await w.done("bo", lookedAtCase, { case: null });
    assert.deepEqual(await fresh(), []);
    w.said.items.push({ kind: "noticed", key: "c", case: inProject(TIPS), raised: at(w.clock.now() + 1000) });
    assert.deepEqual(keys(await fresh()), ["c"]);
  },
});
