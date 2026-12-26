import assert from "node:assert/strict";
import { watches } from "@civicsmith/slice-operations";
import { stopAct } from "@civicsmith/slice-standing-acts";
import { endStep, startStep } from "@civicsmith/slice-steps";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, MINUTE, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import * as C from "../../contract.ts";
import { condition, drawn, evidence, planned, stated } from "./support.ts";
import { cutOff, world } from "./world.ts";

const SITE = "https://harbor.example.gov";
const page = async (w: World, name: string) =>
  String((await capture(w, `${SITE}/${name}.txt`, `What ${name} says of the tips.`)).document);
const whole = (document: string) => ({ document: document as never, place: null });
const watch = (watched: boolean, reason = "It isn't settled.") => ({ project: TIPS, watched, reason });
/** The project's watches that stand for its work, by address. */
const standing = async (w: World, who: Who = "ann") =>
  (
    await w.done(who, watches, { which: "all", project: TIPS, address: null, document: null, after: null, limit: 50 })
  ).items
    .filter(({ running }) => running.next !== null)
    .map(({ address }) => address.replace(`${SITE}/`, ""))
    .sort();
const told = (sources: C.Watched["sources"] | null | undefined) =>
  sources?.map((one) => [one.document, "why" in one ? one.why : one.watch === null ? null : "watched"]).sort();
const sorted = (rows: readonly (readonly [string, string])[]) => [...rows].sort();
const closing = (as: C.ClosedAs) => ({ project: TIPS, as, why: null, supersededBy: null });

export const Cases = casesObject({
  // canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
  // canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
  "the work's sources are watched for as long as the condition names them, and closing the project ends it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const [a, b, c] = [await page(w, "a"), await page(w, "b"), await page(w, "c")];
    const given = String((await bring(w, "A letter with no address.")).document);
    const hidden = String((await bring(w, "Told in confidence.", { limitedTo: [MINE] })).document);
    const [first, second] = [await opened(w, "Who took the tips?"), await opened(w, "Who kept them?")];
    for (const [question, document] of [
      [first, a],
      [first, given],
      [second, b],
    ] as const)
      await cited(w, question, whole(document));
    await cited(w, first, whole(hidden), { limited: true });
    assert.equal(await w.refused("ann", C.watchWork, watch(true)), "objective_missing");
    await stated(w, "Whether the tips were shared.");
    assert.equal(await w.refused("ann", C.watchWork, watch(true)), "condition_missing");
    const set = await w.done("ann", C.setCondition, condition([evidence(first), evidence(second)]));
    assert.equal(set.watched, null);
    assert.equal(await w.refused("ann", C.watchWork, watch(false)), "watch_unchanged");
    assert.equal(await w.refused("ann", C.watchWork, watch(true, " ")), "text_malformed");

    const { watched } = await w.done("ann", C.watchWork, watch(true));
    const seen = [
      [a, "watched"],
      [b, "watched"],
      [given, "no_public_address"],
    ] as const;
    assert.deepEqual([watched?.by, watched?.more], ["ann", false]);
    assert.deepEqual(told(watched?.sources), sorted([...seen, [hidden, "no_public_address"]]));
    assert.deepEqual(await standing(w), ["a.txt", "b.txt"]);
    assert.equal(await w.refused("bo", C.watchWork, watch(true)), "watch_unchanged");
    // A leg cited since names another source, which is watched once a member watches afresh.
    await cited(w, second, whole(c));
    await w.pass(MINUTE);
    const again = await w.done("bo", C.watchWork, watch(true, "One more came."));
    assert.deepEqual([again.watched?.by, again.watched?.at], [watched?.by, watched?.at]);
    // To one who may not see the document it is as one not held.
    assert.deepEqual(told(again.watched?.sources), sorted([...seen, [c, "watched"]]));

    const less = await w.done("bo", C.setCondition, condition([evidence(first)], { was: set.act }));
    assert.deepEqual(told(less.watched), sorted([seen[0], seen[2]]));
    assert.deepEqual(await standing(w), ["a.txt"]);
    // One named again since was stopped by no member.
    await cited(w, first, whole(b));
    const shown = async () => (await w.done("bo", C.readProject, { project: TIPS })).watched;
    assert.deepEqual(told((await shown())?.sources), sorted([seen[0], [b, "not_yet"], seen[2]]));
    await w.done("ann", C.watchWork, watch(true));
    assert.deepEqual(await standing(w), ["a.txt", "b.txt"]);
    const none = await w.done("ann", C.setCondition, condition([], { was: less.act }));
    assert.deepEqual([none.watched, await standing(w)], [null, []]);

    await w.done("ann", C.setCondition, condition([evidence(second)], { was: none.act }));
    await w.done("ann", C.watchWork, watch(true));
    assert.deepEqual(await standing(w), ["b.txt", "c.txt"]);
    assert.deepEqual(await w.done("ann", C.watchWork, watch(false)), { watched: null });
    assert.deepEqual(await standing(w), []);
    await w.done("ann", C.watchWork, watch(true));
    await w.done("ann", C.closeProject, closing("resolved"));
    assert.deepEqual(await standing(w), []);
    assert.equal(await w.refused("ann", C.watchWork, watch(true)), "project_closed");
    await w.done("ann", C.reopenProject, { project: TIPS, reason: "A roll came in." });
    assert.equal(await w.refused("ann", C.watchWork, watch(false)), "watch_unchanged");

    // canon:5mwm51 — Recovery from interruption, and overlapping runs
    await w.done("ann", C.watchWork, watch(true));
    await w.pass(MINUTE);
    cutOff(w, "before");
    await assert.rejects(w.ask("ann", C.closeProject, closing("abandoned")));
    assert.deepEqual(await standing(w), ["b.txt", "c.txt"]);
    cutOff(w, "after");
    await assert.rejects(w.ask("ann", C.closeProject, closing("abandoned")));
    const done = await w.done("ann", C.closeProject, closing("abandoned"));
    assert.equal(done.life.is, "closed");
    await w.done("ann", C.reopenProject, { project: TIPS, reason: "Once more." });
    assert.deepEqual(await standing(w), []);

    const { watched: last } = await w.done("ann", C.watchWork, watch(true));
    const source = last?.sources.find(({ document }) => document === b);
    const act = String(source !== undefined && "watch" in source && source.watch);
    await w.done("bo", stopAct, { act, reason: "It never changes." });
    const now = [
      [b, "stopped_by_member"],
      [c, "watched"],
    ] as const;
    assert.deepEqual(told((await shown())?.sources), sorted(now));
  },

  // canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "what goes on is told as each owner sees it, and since when it is quiet only where all of it is seen": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.projects.get(TIPS)?.owners.add("bo");
    const goesOn = async (who: Who = "ann") => {
      const { work } = await w.done(who, C.closeProject, closing("resolved"));
      await w.done("ann", C.reopenProject, { project: TIPS, reason: "To go on." });
      await w.pass(MINUTE);
      return work;
    };
    const nothing = { open: false, awaited: false, fetches: false, quietSince: null, withheld: false };
    assert.deepEqual(await goesOn(), nothing);
    const question = await drawn(w, "Who took the tips?");
    const step = await planned(w, "Ask the clerk.", { on: "questions", questions: [question] });
    assert.deepEqual(await goesOn("bo"), { ...nothing, open: true });
    await w.done("ann", startStep, { step, takeOver: false });
    const { step: over } = await w.done("ann", endStep, { step, note: null });
    assert.ok(over.ended);
    assert.deepEqual(await goesOn("bo"), { ...nothing, quietSince: over.ended });
    // A step taken in the project on a question that one of its owners may not see, whatever becomes of it.
    const hidden = await opened(w, "What do we know?", { project: MINE });
    const own = await planned(w, "Ask our own source.", { on: "questions", questions: [hidden] }, true);
    assert.deepEqual(await goesOn("bo"), { ...nothing, withheld: true });
    assert.equal((await goesOn("ann")).open, true);
    await w.done("ann", endStep, { step: own, note: null });
    assert.deepEqual(await goesOn("bo"), { ...nothing, withheld: true });
    assert.notEqual((await goesOn("ann")).quietSince, null);
  },
});
