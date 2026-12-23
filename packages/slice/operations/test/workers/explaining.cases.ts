// What is told of an act beside its looks: whom each presented as, why turns passed, and the items of an act that
// ended, is done, or whose source is out of reach.
import assert from "node:assert/strict";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ActEntry,
  actHistory,
  askForStanding,
  checkNow,
  fetchingPause,
  setWatchEnd,
  standingBehind,
  takeOverAct,
  watches,
} from "../../contract.ts";
import { looks, watchOf } from "./looking.cases.ts";
import { plant } from "./requesting.cases.ts";
import {
  bytesOf,
  type CallerName,
  DAY,
  HOUR,
  MINUTE,
  page,
  SITE,
  START,
  sha256Of,
  TIPS,
  type World,
  world,
} from "./support.ts";

const MINUTES = `${SITE}/minutes.txt`;
const BUDGET = `${SITE}/budget.txt`;
const TEXT = "The council met on 4 May.\n\nThe fee is 40 dollars.\n";
const OTHER = "The council met on 4 May.\n\nThe fee is 55 dollars.\n";
const items = async (w: World, who: CallerName, name: string) =>
  (await w.items(who)).filter(({ kind }) => String(kind.name) === name);
const history = async (w: World, act: string): Promise<readonly ActEntry[]> =>
  (await w.done("ann", actHistory, { act, after: null, limit: 50 })).items;
const table = (name: string) => `corpus__slice_operations__${name}`;

export const Cases = casesObject({
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  "a look a member asked for that the system finishes is recorded as whom its fetch presented as": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    for (const answer of [{ type: "text/plain", body: OTHER } as const, { status: 404 } as const]) {
      w.pages.set(MINUTES, "browser absent");
      const { looks: made } = await w.done("bo", checkNow, { act: watch });
      assert.equal(made[0]?.found.found, "waiting");
      w.pages.set(MINUTES, answer);
      await w.pass(2 * HOUR);
      const [look] = await looks(w, "ann", watch);
      assert.deepEqual([look?.as, look?.because], ["ann", "member_asked"], JSON.stringify(look));
    }
    const receipts = receiptsOf(w.provenance, await w.as("ann"), sha256Of(bytesOf(OTHER)));
    assert.deepEqual(
      receipts.map(({ fetch }) => fetch?.onBehalfOf),
      ["ann"],
    );
  },
  // canon:sygewt — Every look is recorded, including one that found nothing
  "turns missed within a day are explained once the act runs again, whoever came back or took it over": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(BUDGET, { type: "text/plain", body: TEXT });
    const { request } = await plant(w, "bo", { cadence: "hourly" }, TIPS);
    await w.pass(2 * HOUR);
    w.here.left.add("bo");
    await w.pass(6 * HOUR);
    const fired = w.alarm();
    assert.ok(fired === null || Date.parse(fired) > w.clock.now(), "nothing keeps the alarm firing meanwhile");
    w.here.left.delete("bo");
    await w.pass(DAY);
    const entries = (await history(w, request)).filter(({ did }) => did === "not_run");
    assert.equal(entries.length, 1, JSON.stringify(entries));
    assert.ok(entries[0]?.did === "not_run");
    assert.deepEqual(entries[0].why, ["member_gone"]);

    w.here.left.add("bo");
    await w.pass(4 * HOUR);
    await w.done("ann", takeOverAct, { act: request });
    await w.settle();
    const told = (await history(w, request)).map(({ did }) => did);
    assert.deepEqual(told, ["not_run", "taken_over", "not_run", "made"]);
  },
  // canon:068rfb — A watched address may be given an end date, after which it is never due
  "a watch past its last day raises no item, and pauses for nobody": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "bo", document, TIPS);
    w.pages.set(MINUTES, { status: 403 });
    await w.settle();
    for (let n = 0; n < 3; n += 1) {
      await w.pass(3 * HOUR);
      await w.done("bo", checkNow, { act: watch });
    }
    assert.equal((await items(w, "ann", "source_out_of_reach")).length, 1);
    assert.equal((await items(w, "ann", "archive_fallback_due")).length, 1);
    await w.done("bo", setWatchEnd, { watch, until: "2026-12-22" });
    await w.pass(2 * DAY);
    w.here.left.add("bo");
    for (const name of ["source_out_of_reach", "archive_fallback_due", "act_paused", "look_owed"])
      assert.deepEqual(await items(w, "ann", name), [], name);
    assert.deepEqual(await standingBehind(w.operating, "watch")("bo" as never), []);
  },
  "a request that has the one document it asked for pauses for nobody": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(BUDGET, { type: "text/plain", body: TEXT });
    const { request } = await plant(w, "bo", { cadence: "once" }, TIPS);
    assert.deepEqual(await standingBehind(w.operating, "watch")("bo" as never), [{ ref: request, project: TIPS }]);
    await w.settle();
    w.here.left.add("bo");
    assert.deepEqual(await items(w, "ann", "act_paused"), []);
    assert.deepEqual(await standingBehind(w.operating, "watch")("bo" as never), []);
  },
  // canon:mx7hf5 — Every item carries a kind, class, subject, case, summary, detail, basis, options, when raised and any deadline
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a source out of reach is raised as of when it went out of reach, and our own holds apart from it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    w.pages.set(MINUTES, { status: 429 });
    await w.pass(HOUR);
    const { looks: first } = await w.done("ann", checkNow, { act: watch });
    await w.pass(MINUTE / 10);
    const { looks: held } = await w.done("ann", checkNow, { act: watch });
    assert.equal(held[0]?.found.found, "held_back");
    const [ours] = await items(w, "ann", "source_out_of_reach");
    assert.deepEqual([ours?.summary.code, ours?.raised], ["held_by_our_pacing", { at: held[0]?.at }]);
    w.pages.set(MINUTES, { status: 403 });
    for (let n = 0; n < 2; n += 1) {
      await w.pass(DAY);
      await w.done("ann", checkNow, { act: watch });
    }
    const [out] = await items(w, "ann", "source_out_of_reach");
    assert.deepEqual([out?.summary.code, out?.raised], ["refused", { at: first[0]?.at }]);
  },
  // canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "the fallbacks of acts nobody stands behind, however many, keep no other waiting": async (state, env) => {
    const w = await world(state, env);
    w.pages.set(BUDGET, { status: 403 });
    const { request } = await plant(w, "ann");
    await w.settle();
    w.here.left.add("bo");
    const { sql } = w.state.storage;
    const fields = JSON.stringify({ cadence: "monthly", addresses: [MINUTES] });
    for (let n = 0; n < 450; n += 1) {
      const act = `NREQ-2026-${String(n).padStart(16, "a")}`;
      sql.exec(
        `INSERT INTO ${table("act")} (act, kind, state, version, fields, behind, behind_at, set_ms) VALUES (?, 'request', 'standing', 'v', ?, 'bo', '2026-12-01T00:00:00Z', 0)`,
        act,
        fields,
      );
      sql.exec(
        `INSERT INTO ${table("address")} (act, place, address, address_key, fallback) VALUES (?, 0, ?, ?, ?)`,
        ...[act, MINUTES, MINUTES, START - DAY + n],
      );
    }
    for (let n = 0; n < 2; n += 1) {
      await w.pass(3 * HOUR);
      await w.done("ann", checkNow, { act: request });
    }
    await w.settle();
    assert.ok((await looks(w, "ann", request)).some(({ because }) => because === "archive_due"));
  },
  // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
  "whether fetching is paused, where that cannot be read, stops it and is said": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "ann", document);
    const { sql } = w.state.storage;
    sql.exec(`ALTER TABLE ${table("pause")} RENAME TO ${table("pause")}_away`);
    await w.pass(HOUR);
    assert.deepEqual(await looks(w, "ann", watch), []);
    assert.deepEqual(fetchingPause(w.operating), { ok: false, code: "pause_unread" });
    const told = await w.done("ann", watches, { ...page(), address: null, document: null });
    const running = told.items[0]?.running;
    assert.ok(told.paused === "pause_unread" && running?.runs === false && running.why.includes("pause_unread"));
    sql.exec(`ALTER TABLE ${table("pause")}_away RENAME TO ${table("pause")}`);
    await w.wake();
    await w.settle();
    assert.equal((await looks(w, "ann", watch)).length, 1);
  },
  "no proposal is asked for where no route takes the work": async (state, env) => {
    const w = await world(state, env, { routeless: true });
    assert.equal(
      await w.refused("ann", askForStanding, { of: "request", gather: "The council's minutes.", project: TIPS }),
      "route_absent",
    );
  },
});
