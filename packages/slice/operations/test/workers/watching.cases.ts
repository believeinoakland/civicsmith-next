// Watches: asking for one, how often it looks, its last day, who may change it, and how it is listed.
import assert from "node:assert/strict";
import { broughtByMember } from "@civicsmith/intake-capture";
import { actHistory, armActs, type FrequencyReason, stopAct } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeWatch,
  checkNow,
  meetingsChanged,
  namedRequests,
  readNamedRequest,
  readWatch,
  registerMeetingClock,
  setFrequency,
  setWatchEnd,
  takeVersion,
  watchDocument,
  watches,
  watchReader,
} from "../../contract.ts";
import { askWatch, list, looks, plant, wanted, watchOf } from "./acts.ts";
import {
  type CallerName,
  DAY,
  DUES,
  from,
  HOUR,
  HUSH,
  id,
  MINUTE,
  SITE,
  START,
  TIPS,
  WEEK,
  type World,
  world,
} from "./support.ts";

const MINUTES = `${SITE}/minutes.txt`;
const TEXT = "The council met on 4 May.\n\nThe fee is 40 dollars.\n";
const asked = { page: "as_served", archiveSave: "declined", until: null } as const;
const OFTEN: FrequencyReason = { reason: "changes_often" };

const did = async (w: World, act: string) =>
  (await w.done("ann", actHistory, { act, after: null, limit: 50 })).items.map((entry) => entry.did);

export const Cases = casesObject({
  // canon:n3n7eb — Ask for a document to be monitored
  // canon:j323sj — Frequency is scheduled per address, once in each project that watches it and once for the team, never per captured version
  "an address has one watch in each project and one of the team's; one that stands is answered as it is": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const first = await askWatch(w, "bo", { document, project: TIPS, ...asked });
    assert.deepEqual([first.stood, first.watch.basis, first.watch.behind.member], [false, "asked", "bo"]);
    const again = await w.done("ann", watchDocument, {
      document,
      project: TIPS,
      page: "as_seen",
      archiveSave: "ask",
      until: "2027-01-01",
    });
    assert.deepEqual([again.stood, again.watch], [true, first.watch]);
    const team = await w.done("ann", watchDocument, { document, project: null, ...asked });
    assert.ok(!team.stood && team.watch.watch !== first.watch.watch);
    // The other scheme names the same address.
    assert.equal((await list(w, "ann", { address: MINUTES.replace("https", "http") })).items.length, 2);
    assert.equal((await list(w, "cy")).items.length, 1);
    assert.equal((await list(w, "ann", { project: TIPS, document })).items.length, 1);
    assert.deepEqual((await list(w, "ann", { address: `${SITE}/other` })).items, []);
    assert.deepEqual((await list(w, "ann", { document: "INFO-2026-aaaaaaaaaaaaaaaa" })).items, []);
  },
  // canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "each refusal of a watch, in words of its own": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const given = await w.read("A letter with no address.\n");
    const refused = (who: CallerName, args: object) =>
      w.refused(who, watchDocument, { document, project: null, ...asked, ...args });
    assert.equal(await refused("run", {}), "assistant_fenced");
    w.here.idle.add("bo");
    assert.equal(await refused("bo", {}), "capability_missing");
    assert.equal(await refused("ann", { document: "INFO-2026-aaaaaaaaaaaaaaaa" }), "document_unknown");
    assert.equal(await refused("ann", { document: given }), "no_public_address");
    assert.equal(await refused("ann", { project: HUSH }), "project_unknown");
    assert.equal(await refused("ada", { project: TIPS }), "not_joined");
    for (const until of ["2026-12-21", "2027-02-30", "soon"])
      assert.equal(await refused("ann", { until }), "day_refused", until);
    assert.equal(await w.atDoor("ann", "watch_document", { document }), "arguments_malformed");
    const limited = await w.read("A page from the tip.\n", from(`${SITE}/tip.txt`));
    await w.limit("ann", limited, [TIPS]);
    assert.equal(await refused("ann", { document: limited }), "document_limited");
    assert.equal(await refused("ann", { document: limited, project: DUES }), "document_limited");
    assert.equal(await refused("cy", { document: limited }), "document_unknown");
    assert.equal(await refused("ann", { document: limited, project: TIPS }), "accepted");
  },
  // canon:3ws79s — An address's own authored frequency governs how often it is checked; otherwise its contract does
  // canon:79x0sj — A quiet source earns a longer interval step by step, never past monthly, and only from a contract default
  "a quiet watch looks less often after ten looks at its own turn, and a look asked for lengthens nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch, schedule } = await watchOf(w, "ann", document);
    assert.deepEqual(schedule, {
      governs: "contract",
      watching: "substance",
      degraded: false,
      starts: "weekly",
      now: "weekly",
      steps: 0,
      quiet: 0,
    });
    await w.settle();
    for (let n = 0; n < 3; n += 1) await w.done("ann", checkNow, { act: watch });
    await w.pass(9 * WEEK + DAY);
    const [now] = (await list(w, "ann")).items;
    assert.ok(now?.schedule.governs === "contract");
    assert.deepEqual([now.schedule.quiet, now.schedule.steps, now.schedule.now], [10, 1, "monthly"]);
    const made = (await looks(w, "ann", watch)).length;
    await w.pass(2 * WEEK);
    assert.equal((await looks(w, "ann", watch)).length, made, "not within the month");

    w.pages.set(MINUTES, { status: 403 });
    await w.done("ann", checkNow, { act: watch });
    const [back] = (await list(w, "ann")).items;
    assert.ok(back?.schedule.governs === "contract" && back.schedule.now === "weekly" && back.schedule.quiet === 0);
  },
  // canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
  "only an owner of the watch's project sets its frequency, with a reason, and every setting stays": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "ann", document, TIPS);
    const team = await watchOf(w, "ann", document);
    const other = await watchOf(w, "cy", document, DUES);
    await w.settle();
    const set = (who: CallerName, on: string, frequency: "hourly" | null, why: FrequencyReason = OFTEN) =>
      w.refused(who, setFrequency, { watch: on, frequency, why });
    assert.equal(await set("bo", watch, "hourly"), "not_an_owner");
    assert.equal(await set("ann", team.watch, "hourly"), "no_project");
    assert.equal(await set("ann", "WATCH-2026-aaaaaaaaaaaaaaaa", "hourly"), "act_unknown");
    assert.equal(await set("ann", watch, "hourly", { reason: "own_words", words: " " }), "reason_malformed");
    const own = await w.done("ann", setFrequency, { watch, frequency: "hourly", why: OFTEN });
    assert.ok(own.schedule.governs === "own");
    assert.deepEqual([own.schedule.set.frequency, own.schedule.set.by, own.schedule.set.why], ["hourly", "ann", OFTEN]);
    const made = (await looks(w, "ann", watch)).length;
    await w.pass(5 * HOUR + MINUTE);
    assert.equal((await looks(w, "ann", watch)).length, made + 5);
    const [untouched] = (await list(w, "cy", { project: DUES })).items;
    assert.ok(untouched?.watch === other.watch && untouched.schedule.governs === "contract");
    const cleared = await w.done("ann", setFrequency, {
      watch,
      frequency: null,
      why: { reason: "own_words", words: "It settled." },
    });
    assert.ok(cleared.schedule.governs === "contract" && cleared.schedule.quiet === 0);
    assert.deepEqual(await did(w, watch), ["frequency_set", "frequency_set", "made"]);
  },
  // canon:068rfb — A watched address may be given an end date, after which it is never due
  "after its last day a watch is never due and no look is written for it, until another day is set": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "ann", document);
    await w.settle();
    // It is still the 22nd in Oakland until 8 in the morning of the 23rd, UTC.
    const ends = await w.done("bo", setWatchEnd, { watch, until: "2026-12-22" });
    assert.deepEqual([ends.until?.day, ends.until?.by], ["2026-12-22", "bo"]);
    await w.pass(Date.parse("2026-12-23T07:59:00Z") - w.clock.now());
    assert.equal((await w.done("ann", checkNow, { act: watch })).looks.length, 1);
    await w.pass(2 * MINUTE);
    assert.equal(await w.refused("ann", checkNow, { act: watch }), "act_ended");
    const made = (await looks(w, "ann", watch)).length;
    await w.pass(2 * WEEK);
    assert.equal((await looks(w, "ann", watch)).length, made);
    const [ended] = (await list(w, "ann", { which: "not_running" })).items;
    assert.ok(ended?.running.runs === false && ended.running.why.includes("ended"));
    assert.deepEqual([ended.running.next, ended.running.due, ended.running.overdue], [null, false, false]);
    assert.deepEqual(watchReader(w.operating).standing(id(watch)), {
      address: MINUTES,
      project: null,
      until: "2026-12-22",
      ended: true,
    });
    assert.equal(await w.refused("ann", setWatchEnd, { watch, until: "2026-12-22" }), "day_refused");
    const on = await w.done("ann", setWatchEnd, { watch, until: null });
    assert.equal(on.until, null);
    await w.settle();
    assert.equal((await looks(w, "ann", watch)).length, made + 1);
    assert.deepEqual(await did(w, watch), ["end_set", "end_set", "made"]);
  },
  // canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
  "a stopped watch stands again as now asked, keeping its frequency and its history": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch, version } = await watchOf(w, "ann", document, TIPS);
    await w.done("ann", setFrequency, { watch, frequency: "daily", why: OFTEN });
    // Whoever sees it stops it, having joined or not.
    await w.done("ada", stopAct, { act: watch, reason: "It costs too much." });
    assert.equal(await w.refused("ann", stopAct, { act: watch, reason: null }), "act_standing");
    const [stopped] = (await list(w, "ann")).items;
    assert.ok(stopped?.running.runs === false && stopped.running.why.includes("stopped"));
    await w.pass(3 * DAY);
    assert.deepEqual(await looks(w, "ann", watch), []);
    assert.equal(
      await w.refused("ann", changeWatch, { watch, version, page: "as_seen", archiveSave: "ask" }),
      "act_moved_on",
    );
    const { watch: again, stood } = await askWatch(w, "bo", {
      document,
      project: TIPS,
      ...asked,
      until: "2027-06-30",
    });
    assert.deepEqual([stood, again.watch, again.behind.member, again.until?.day], [false, watch, "bo", "2027-06-30"]);
    assert.ok(again.schedule.governs === "own" && again.running.due);
    const history = (await w.done("ann", actHistory, { act: watch, after: null, limit: 50 })).items;
    assert.deepEqual(
      history.map((entry) => entry.did),
      ["end_set", "set_going", "stopped", "frequency_set", "made"],
    );
    const stop = history.find((entry) => entry.did === "stopped");
    assert.deepEqual(stop, { at: stop?.at, by: "ada", did: "stopped", reason: "It costs too much.", code: null });
    await w.settle();
    assert.equal((await looks(w, "ann", watch)).length, 1);
  },
  "how a watch captures is changed over the version read, by who has joined": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch, version } = await watchOf(w, "ann", document, TIPS);
    const change = { watch, version, page: "as_seen", archiveSave: "ask" } as const;
    assert.equal(await w.refused("ada", changeWatch, change), "not_joined");
    assert.equal(await w.refused("cy", changeWatch, change), "act_unknown");
    const changed = await w.done("bo", changeWatch, change);
    assert.deepEqual([changed.page, changed.archiveSave, changed.behind.member], ["as_seen", "ask", "bo"]);
    assert.notEqual(changed.version, version);
    assert.equal(await w.refused("bo", changeWatch, change), "act_moved_on");
    assert.deepEqual(await did(w, watch), ["changed", "made"]);
    for (const op of [setWatchEnd, takeVersion] as const)
      assert.equal(
        await w.refused("ada", op as typeof setWatchEnd, { watch, act: watch, until: null, document } as never),
        "not_joined",
      );
    assert.equal(await w.refused("bo", takeVersion, { act: watch, document }), "version_unknown");
  },
  // canon:n3n7eb — Ask for a document to be monitored
  "a watch by the meetings of a body looks when they meet, and says so while they cannot be told": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { bare: true });
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "ann", document, TIPS);
    const set = await w.done("ann", setFrequency, { watch, frequency: "per_meeting", why: OFTEN });
    assert.ok(!set.running.runs && set.running.why.includes("meetings_unread"));
    assert.equal(set.running.next, null);
    // A body that meets every ten days from the start.
    const every = 10 * DAY;
    w.here.meets = (after) => START + every * (Math.floor((after - START) / every) + 1);
    registerMeetingClock(
      w.operating,
      (_, after) => new Date(w.here.meets(Date.parse(after)) ?? 0).toISOString() as never,
    );
    await w.done("ann", setFrequency, { watch, frequency: "per_meeting", why: OFTEN });
    await w.settle();
    assert.equal((await looks(w, "ann", watch)).length, 1);
    await w.pass(9 * DAY);
    assert.equal((await looks(w, "ann", watch)).length, 1);
    await w.pass(12 * DAY);
    assert.equal((await looks(w, "ann", watch)).length, 3);
  },
  // canon:n3n7eb — Ask for a document to be monitored
  "a watch by the meetings of a body takes its next turn anew as soon as its clock is said to answer otherwise": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, TEXT);
    const { watch } = await watchOf(w, "ann", document, TIPS);
    const other = await watchOf(w, "ann", document);
    await w.done("ann", setFrequency, { watch, frequency: "per_meeting", why: OFTEN });
    await w.settle();
    const weekly = (await w.done("ann", readWatch, { watch: other.watch })).running;
    const told = async () => {
      const { running } = await w.done("ann", readWatch, { watch });
      return running.runs ? running.next : running.why;
    };
    /** Has the clock tell a day from the start, or nothing, and says so. */
    const say = (day: number | null) => {
      const next = day === null ? null : START + day * DAY;
      w.here.meets = (after) => (next !== null && next > after ? next : null);
      w.transact((tx) => meetingsChanged(w.operating, tx, document));
      return next === null ? null : new Date(next).toISOString();
    };
    assert.deepEqual(await told(), ["meetings_unread"]);
    // The first turn of an act that has never looked is due at once; so it looks, and then waits for the meeting.
    say(9);
    await armActs(w.acts);
    await w.settle();
    assert.equal((await looks(w, "ann", watch)).length, 1);
    const far = say(9);
    assert.equal(await told(), far);
    const near = say(4);
    assert.equal(await told(), near);
    assert.throws(() =>
      w.transact((tx) => {
        w.here.meets = () => null;
        meetingsChanged(w.operating, tx, document);
        throw new Error("undone");
      }),
    );
    assert.equal(await told(), near);
    say(null);
    assert.deepEqual(await told(), ["meetings_unread"]);
    assert.deepEqual((await w.done("ann", readWatch, { watch: other.watch })).running, weekly);
    assert.deepEqual(await did(w, watch), ["frequency_set", "made"]);
  },
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "one watch and one request are read by their ids as the lists have them, one unseen answering as one not held":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", MINUTES, TEXT);
      const { watch } = await watchOf(w, "ann", document, TIPS);
      const { request } = await plant(w, "ann", {}, TIPS);
      const hidden = [(await watchOf(w, "sam", document, HUSH)).watch, (await plant(w, "sam", {}, HUSH)).request];
      await w.settle();
      const [listed] = (await list(w, "ann")).items;
      const every = { which: "all", project: null, after: null, limit: 1 } as const;
      const [planted] = (await w.done("ann", namedRequests, every)).items;
      for (const who of ["ann", "run"] as const) {
        assert.deepEqual(await w.done(who, readWatch, { watch }), listed);
        assert.deepEqual(await w.done(who, readNamedRequest, { request }), planted);
      }
      const held = (id: string) => `${id.slice(0, -4)}aaaa`;
      const none = { ok: false, code: "act_unknown" };
      for (const id of [hidden[0], held(watch), request, "x"])
        assert.deepEqual(await w.ask("ann", readWatch, { watch: String(id) }), none);
      for (const id of [hidden[1], held(request), watch, "x"])
        assert.deepEqual(await w.ask("ann", readNamedRequest, { request: String(id) }), none);
    },
  // canon:8z4wzz — See every watched address, including unscheduled ones
  // canon:m3nb22 — A count is a disclosure
  "watches are listed those due first and those with no turn last, a page at a time, no page telling of one unseen":
    async (state, env) => {
      const w = await world(state, env);
      const made: string[] = [];
      for (const name of ["a", "b", "c"]) {
        const document = await w.fetched("ann", `${SITE}/${name}.txt`, `${TEXT}${name}\n`);
        made.push((await watchOf(w, "ann", document, TIPS)).watch);
        await watchOf(w, "sam", document, HUSH);
        await w.pass(MINUTE);
      }
      await w.done("ann", stopAct, { act: String(made[0]), reason: null });
      const all = await list(w, "ann");
      assert.deepEqual(
        all.items.map(({ watch }) => watch),
        [made[1], made[2], made[0]],
      );
      const pages: string[] = [];
      for (let after: string | null = null; ; ) {
        const one = await list(w, "ann", { after, limit: 1 });
        pages.push(...one.items.map(({ watch }) => String(watch)));
        after = one.next;
        if (after === null) break;
      }
      assert.deepEqual(pages, [made[1], made[2], made[0]]);
      assert.equal(await w.refused("ann", watches, wanted({ after: "7" })), "position_malformed");
      assert.equal(await w.refused("ann", watches, wanted({ project: HUSH })), "project_unknown");
      assert.equal((await list(w, "ann", { which: "running" })).items.length, 2);
      assert.equal((await list(w, "ann", { which: "due" })).items.length, 0);
      await w.pass(8 * DAY);
      w.pages.set(`${SITE}/b.txt`, { status: 404 });
      assert.deepEqual((await list(w, "ann", { which: "flagged" })).items, []);
      assert.ok(broughtByMember(w.capturing, `${SITE}/b.txt`, new Date(START).toISOString() as never));
    },
});
