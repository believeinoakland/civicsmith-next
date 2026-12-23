// Being stopped at any instant, overlapping, waiting on a browser or a host, a copy put back, and a purge.
import assert from "node:assert/strict";
import { readBundle } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import { acquireClaim, parseStoreName, purge } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  checkNow,
  newsAfter,
  operationsRebuild,
  ratifySweep,
  startOperations,
  stopAct,
  sweepRuns,
} from "../../contract.ts";
import { looks, watchOf } from "./looking.cases.ts";
import { plant } from "./requesting.cases.ts";
import {
  actor,
  DAY,
  everyRow,
  HOUR,
  HUSH,
  id,
  linksPage,
  MINUTE,
  SITE,
  value,
  WEEK,
  type World,
  world,
} from "./support.ts";
import { draft } from "./sweeping.cases.ts";
import { list } from "./watching.cases.ts";

const MINUTES = `${SITE}/minutes.txt`;
const TEXT = "The council met on 4 May.\n\nThe fee is 40 dollars.\n";
/** Writes to one of operations' tables as a program stopped in the middle would have left it. */
const left = (w: World, table: string, change: string, ...values: readonly (string | number | null)[]): void =>
  void w.state.storage.sql.exec(change.replaceAll("TABLE", `corpus__slice_operations__${table}`), ...values);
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
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a run of a sweep stopped before it could note what it fetched takes that up, and asks for nothing twice": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const agenda = `${SITE}/council/a.txt`;
    w.pages.set(agenda, { type: "text/plain", body: TEXT });
    w.pages.set(`${SITE}/council/list`, { type: "text/html", body: linksPage([agenda, "Agenda"]) });
    const { sweep, version } = await draft(w, "ann");
    await w.done("ann", ratifySweep, { sweep, version });
    await w.settle();
    const runs = async () => (await w.done("ann", sweepRuns, { sweep, after: null, limit: 5 })).items;
    const before = await runs();
    assert.equal(before[0]?.filed, 1);
    left(w, "run_link", "UPDATE TABLE SET state = 'asking', found = NULL, filed = 0, document = NULL");
    left(w, "swept", "UPDATE TABLE SET filed = 0, document = NULL, asked_ms = NULL");
    left(w, "run", "UPDATE TABLE SET ended = NULL, fetch_ms = ?", w.clock.now());
    const asked = ofSite(w);
    await arm(w.start.scheduler);
    await w.settle();
    assert.equal(ofSite(w), asked);
    const [after] = await runs();
    assert.deepEqual([after?.filed, after?.fetched[0]?.document], [1, before[0]?.fetched[0]?.document]);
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
  // canon:97q32s — A member authors every transition that binds
  "what the system stops is written to the act's own record by its next run": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch, version } = await watchOf(w, "sam", document, HUSH);
    await w.expunge(document);
    await w.settle();
    const held = readBundle(w.aboveRecord, await w.as("sam"), id(watch));
    assert.ok(held.ok && String(held.value.state) === "stopped" && held.value.version !== version);
    assert.equal(readBundle(w.aboveRecord, await w.as("ann"), id(watch)).ok, false);
  },
  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  "in a copy put back the news goes on past the last given, and what waited for a capture is looked at again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(`${SITE}/budget.txt`, { type: "text/plain", body: TEXT });
    const { request } = await plant(w, "ann");
    await w.settle();
    const told = newsAfter(w.operating, null, 5);
    w.pages.set(MINUTES, "browser absent");
    const { request: other } = await plant(w, "ann", { addresses: [MINUTES] });
    await w.wake();
    await w.settle();
    assert.equal((await looks(w, "ann", other))[0]?.found.found, "waiting");
    w.forget("open", "reached", "proposal");
    for (let time = 0; time < 2; time += 1) assert.equal(operationsRebuild(w.operating).rebuild(null), null);
    assert.deepEqual((await looks(w, "ann", other))[0]?.found, { found: "not_sent", why: "act_not_in_force" });
    w.pages.set(MINUTES, { type: "text/plain", body: TEXT });
    await arm(w.start.scheduler);
    await w.pass(MINUTE);
    assert.equal((await looks(w, "ann", other))[0]?.found.found, "first");
    const next = newsAfter(w.operating, told.next, 5);
    assert.deepEqual(
      next.news.map(({ act }) => act),
      [other],
    );
    assert.notEqual(request, other);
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
      package: "@civicsmith/intake-fetch",
      packageCode: "unattended_gate_registered",
    });
  },
});
