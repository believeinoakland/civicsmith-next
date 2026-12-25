// Being stopped at any instant, overlapping, waiting on a browser or a host, and a purge.
import assert from "node:assert/strict";
import { acquireClaim, parseStoreName, purge } from "@civicsmith/kernel-store";
import { stopAct } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { checkNow, startOperations } from "../../contract.ts";
import { list, looks, watchOf } from "./acts.ts";
import { actor, DAY, everyRow, HOUR, id, MINUTE, SITE, value, WEEK, type World, world } from "./support.ts";

const MINUTES = `${SITE}/minutes.txt`;
const TEXT = "The council met on 4 May.\n\nThe fee is 40 dollars.\n";
const ofSite = (w: World): number => w.asked.filter((address) => address.startsWith(SITE)).length;

export const Cases = casesObject({
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:amzw46 — A claim carries its time and expires by itself
  "a turn another run holds is left to it, and taken once that claim has expired": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "ann", document);
    value(acquireClaim(w.start.store, `look:${watch}`, actor("a stopped run"), 15 * MINUTE));
    await w.settle();
    assert.deepEqual(await looks(w, "ann", watch), []);
    await w.pass(20 * MINUTE);
    assert.equal((await looks(w, "ann", watch)).length, 1);
  },
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  // canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
  "a look our own pacing holds back says so, until when, counts as no failure, and is made once that ends": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "ann", document);
    w.pages.set(MINUTES, { status: 429 });
    await w.done("ann", checkNow, { act: watch });
    w.pages.set(MINUTES, { type: "text/plain", body: TEXT });
    const { looks: made } = await w.done("ann", checkNow, { act: watch });
    assert.ok(made[0]?.found.found === "held_back", JSON.stringify(made));
    assert.equal(made[0].found.why, "cooling_off");
    const [held] = (await list(w, "ann")).items;
    assert.deepEqual([held?.failing?.times, held?.failing?.heldBack], [1, 1]);
    assert.equal(held?.running.next, made[0].found.until);
    await w.pass(Date.parse(made[0].found.until) - w.clock.now() + 30 * MINUTE);
    const [then] = await looks(w, "ann", watch);
    assert.equal(then?.found.found, "unchanged");
    const [now] = (await list(w, "ann")).items;
    assert.equal(now?.failing, null);
  },
  "a look whose browser is away waits for its capture, and settles by itself, though the watch was stopped": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    await w.done("ann", stopAct, { act: watch, reason: null });
    w.pages.set(MINUTES, "browser absent");
    const { looks: made } = await w.done("bo", checkNow, { act: watch });
    assert.ok(made[0]?.found.found === "waiting" && made[0].found.for === "capture");
    w.pages.set(MINUTES, { type: "text/plain", body: TEXT });
    await w.pass(HOUR);
    const all = await looks(w, "ann", watch);
    assert.deepEqual(
      all.map(({ found, as }) => [found.found, as]),
      [
        ["unchanged", "bo"],
        ["unchanged", "ann"],
      ],
    );
  },
  "a look that ends after its watch was stopped and set going again takes no turn of the new standing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    w.pages.set(MINUTES, "browser absent");
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    assert.equal((await looks(w, "ann", watch))[0]?.found.found, "waiting");
    await w.done("ann", stopAct, { act: watch, reason: null });
    await watchOf(w, "ann", document);
    w.pages.set(MINUTES, { type: "text/plain", body: TEXT });
    await w.pass(12 * HOUR);
    assert.deepEqual(
      (await looks(w, "ann", watch)).map(({ found }) => found.found),
      ["unchanged", "unchanged"],
      "the first turn of the new standing is its own",
    );
  },
  "a purge of an act clears all that is held of it here": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    assert.ok(everyRow(w).includes(watch));
    value(await purge(w.store, value(parseStoreName("oakland-team")), { form: "bundle", bundle: id(watch) }));
    assert.ok(!everyRow(w).includes(watch));
    await w.pass(WEEK + DAY);
  },
  "operations refuses to start where a package below refuses its registration, and names both": async (state, env) => {
    const w = await world(state, env);
    const again = startOperations(w.start);
    assert.deepEqual(again, {
      ok: false,
      code: "registration_refused",
      package: "@civicsmith/slice-standing-acts",
      packageCode: "slot_filled",
    });
  },
});
