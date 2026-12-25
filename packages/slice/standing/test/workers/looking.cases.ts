// The looks: when each is made, what is new in one, how far it went, and what goes first.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { expungeObservation, markCitable, recordObservation } from "@civicsmith/slice-content";
import { createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { changeStanding, STANDING_LIMITS, stopStanding } from "../../contract.ts";
import { asks, findIn, idsIn, newsOf, now, searchFor } from "./asks.ts";
import { at, DAY, DUES, everyRow, HOUR, MINUTE, SECOND, START, TIPS, tollId, world } from "./support.ts";

/** The team's day begins at four in the morning by the clock of the world. */
const MIDNIGHT = Date.UTC(2026, 11, 23, 4);

export const Cases = casesObject({
  // canon:bk8xbg — Civicsmith re-runs the search on schedule, without the assistant
  // canon:84jpq6 — Asking a standing question
  "each look is made as its day begins for the team, and a thing is told once in the question's life": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const held = await w.read("The marina fee is $40.\n");
    const asked = await asks(w, { ask: searchFor("marina", { lanes: ["passages", "team"] }) });
    const document = await w.read("The marina opens in May.\n\nThe marina closes in June.\n");
    const note = await w.note({ title: "The marina" });
    await w.settle();
    assert.deepEqual((await now(w, asked)).look, asked.look, "nothing is looked for before its day");
    await w.pass(MIDNIGHT - w.clock.now());
    const [news, ...others] = await newsOf(w);
    assert.ok(news !== undefined && others.length === 0);
    assert.equal(news.question, asked.question);
    assert.match(news.news, /^STN-/);
    assert.equal(news.at, at(MIDNIGHT));
    assert.deepEqual(idsIn(news), [document, String(note)].sort());
    assert.deepEqual(
      news.things.map(({ found }) => found),
      [{ lane: "passages" }, { lane: "passages" }, { lane: "team" }],
    );
    assert.deepEqual([news.more, news.read], [false, { read: "not_asked" }]);
    assert.ok(news.things.every((thing) => !JSON.stringify(thing).includes("opens")));
    assert.deepEqual((await now(w, asked)).state, { state: "running", next: "2026-12-24" });

    // One that went out of the member's sight and came back is not new, and neither is one that changed.
    await w.limitNote(note, [DUES]);
    w.here.projects.set("ann", [TIPS]);
    await w.pass(DAY);
    w.here.projects.set("ann", [TIPS, DUES]);
    await w.limitNote(note, null);
    await w.note({ title: "The marina, again", revises: note });
    await w.pass(2 * DAY);
    assert.equal((await newsOf(w)).length, 1);
    assert.ok(!idsIn(news).includes(String(held)));
  },

  // canon:r36beb — "Find in this", and browse
  "find in this is asked again the same, and a match in the same place is told once": async (state, env) => {
    const w = await world(state, env);
    const [one, two] = [await w.read("The marina fee is $40.\n"), await w.bring("ann", "Mooring costs $90 a day.\n")];
    // The second document is held, so nothing in it could be looked at.
    const asked = await asks(w, { words: null, ask: findIn([one, two], "money", "dates") });
    assert.deepEqual(asked.look, { at: asked.asked, looked: true, whole: false });
    await w.settle();
    await w.pass(2 * DAY);
    const [news, ...others] = await newsOf(w);
    assert.ok(news !== undefined && others.length === 0);
    assert.deepEqual(idsIn(news), [String(two)]);
    assert.deepEqual(
      news.things.map(({ found, undetermined }) => [found, undetermined]),
      [[{ kind: "money" }, false]],
    );
    const { look } = await now(w, asked);
    assert.ok(look?.looked === true && look.whole);
  },

  // canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
  "a turn falls on the same day of the week or of the month, or on the last of a month that has none": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.clock.advance(9 * DAY);
    const nextOf = async (every: "weekly" | "monthly") => {
      const asked = await asks(w, { every, until: "2028-12-31" });
      const days: unknown[] = [];
      for (let n = 0; n < 4; n++) {
        const { state: stands } = await now(w, asked);
        assert.equal(stands.state, "running");
        const next = stands.state === "running" ? stands.next : null;
        days.push(next);
        await w.pass(Date.parse(`${next}T12:00:00Z`) - w.clock.now());
      }
      return days;
    };
    assert.deepEqual(await nextOf("monthly"), ["2027-01-31", "2027-02-28", "2027-03-31", "2027-04-30"]);
    assert.deepEqual(await nextOf("weekly"), ["2027-05-07", "2027-05-14", "2027-05-21", "2027-05-28"]);
  },

  // canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
  // canon:m3nb22 — A count is a disclosure
  "a look sees what its member sees then, and never what another project keeps": async (state, env) => {
    const w = await world(state, env);
    const mine = await asks(w, { ask: searchFor("marina", { lanes: ["team"] }) }, "bo");
    const jot = await w.note({ title: "The marina", project: DUES });
    const shared = await w.note({ title: "The marina fee" });
    await w.settle();
    await w.pass(DAY);
    assert.deepEqual((await newsOf(w, null, "bo")).map(idsIn), [[String(shared)]]);
    const before = everyRow(w);
    await w.note({ title: "The marina, and more", project: DUES });
    await w.pass(DAY);
    assert.ok(!everyRow(w).includes(String(jot)));
    assert.equal(everyRow(w).length, before.length, "what is hidden leaves nothing");
    w.here.projects.set("bo", [TIPS, DUES]);
    await w.pass(DAY);
    assert.equal((await newsOf(w, mine.question, "bo")).length, 2);
    // Out of their sight again, it is gone from what they were told.
    w.here.projects.set("bo", [TIPS]);
    assert.deepEqual((await newsOf(w, null, "bo")).map(idsIn), [[String(shared)]]);
    assert.equal((await w.items("bo")).length, 1);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:5bp3ng — Absence at one level is not evidence of absence at the next
  "a look that could not be made says why, knows nothing, and is tried again the next day": async (state, env) => {
    const w = await world(state, env);
    w.tolls.records.push({ record: tollId(1), text: "marina" });
    w.tolls.refuses = "tolls_down";
    // The first look is not made either, so what it would have found is still no news.
    const first = await asks(w, { every: "monthly" });
    const failed = { at: first.asked, looked: false, why: "lane_not_searched" };
    assert.deepEqual([first.look, first.state], [failed, { state: "running", next: "2026-12-23" }]);
    const focus = searchFor("marina", { within: { in: "focus", project: DUES } });
    const second = await asks(w, { ask: focus, every: "weekly" });
    w.focus.set(DUES, []);
    w.tolls.refuses = null;
    await w.pass(DAY);
    const looked = await now(w, first);
    assert.equal(looked.look?.looked, true);
    assert.deepEqual(looked.state, { state: "running", next: "2027-01-22" });
    assert.deepEqual(await newsOf(w), []);

    w.here.projects.set("ann", [TIPS]);
    await w.pass(7 * DAY);
    const { look, state: stands } = await now(w, second);
    assert.deepEqual(look?.looked === false ? look.why : null, "project_unknown");
    assert.deepEqual(stands, { state: "running", next: "2026-12-31" });
    w.here.projects.set("ann", [TIPS, DUES]);
    await w.note({ title: "The marina", project: DUES });
    await w.pass(DAY);
    assert.equal((await newsOf(w, second.question)).length, 1);
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "a look too long for one go is gone on with, and is known and told only once it has ended": async (state, env) => {
    const w = await world(state, env);
    const toll = (n: number) => ({ record: tollId(n), text: "marina" });
    const add = (from: number, to: number) => {
      for (let n = from; n < to; n++) w.tolls.records.push(toll(n));
    };
    add(0, 3_000);
    const asked = await asks(w, { ask: searchFor("marina", { lanes: ["tolls"] }) });
    assert.equal(asked.look, null, "it has not come to its end");
    await w.settle();
    assert.deepEqual((await now(w, asked)).look?.looked, true);
    add(3_000, 5_700);
    await w.pass(MIDNIGHT - w.clock.now() - SECOND);
    w.clock.advance(SECOND);
    // One firing goes through ten pages of it.
    await w.fire();
    assert.deepEqual(await newsOf(w), []);
    assert.deepEqual(await w.items("ann"), []);
    await w.settle();
    const [news, ...others] = await newsOf(w);
    assert.ok(news !== undefined && others.length === 0);
    assert.equal(news.things.length, STANDING_LIMITS.news);
    assert.deepEqual([news.more, news.things[0]?.thing], [true, { id: tollId(3_000) }]);
    const [item] = await w.items("ann");
    assert.deepEqual(item?.summary, { code: "turned_up_at_least", values: { things: 501 } });
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a look that loses its place, or in which a document is expunged, begins again and leaves nothing out": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("The marina opens.\n");
    for (let n = 0; n < 3_000; n++) w.tolls.records.push({ record: tollId(n), text: "marina" });
    const lost = await asks(w, { ask: searchFor("marina", { lanes: ["passages", "tolls"] }) });
    assert.equal(lost.look, null);
    await w.expunge(document);
    assert.ok(!everyRow(w).includes(document));
    await w.fire();
    assert.equal((await now(w, lost)).look, null);
    const going = w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE name LIKE '%slice_standing%going'")
      .toArray()[0]?.name;
    // As a position is that was made before a copy was put back.
    w.state.storage.sql.exec(`UPDATE "${String(going)}" SET position = 'made elsewhere'`);
    await w.settle();
    const { look } = await now(w, lost);
    assert.ok(look?.looked === true && look.whole);
    await w.pass(DAY);
    assert.deepEqual(await newsOf(w), [], "all of it was found by the first look");
  },

  "a question knows ten thousand things, says when it does, and then tells of no other": async (state, env) => {
    const w = await world(state, env);
    for (let n = 0; n < STANDING_LIMITS.known - 1; n++) w.tolls.records.push({ record: tollId(n), text: "marina" });
    const lanes = ["tolls"];
    const asked = await asks(w, { ask: searchFor("marina", { lanes }) });
    await w.settle();
    const near = await now(w, asked);
    assert.deepEqual([near.full, near.look?.looked === true && near.look.whole], [false, true]);
    for (const n of [1, 2, 3]) w.tolls.records.push({ record: tollId(20_000 + n), text: "marina" });
    await w.pass(DAY);
    const [news] = await newsOf(w);
    assert.deepEqual([news?.things.length, news?.more], [1, false]);
    const full = await now(w, asked);
    assert.deepEqual([full.full, full.look?.looked === true && full.look.whole], [true, false]);
    const [needs] = (await w.items("ann")).filter(({ kind }) => kind.name === "standing_needs");
    assert.equal(needs?.summary.code, "knows_all_it_may");
    await w.pass(DAY);
    assert.equal((await newsOf(w)).length, 1);
  },

  "a question waits while its member is not active, wakes nothing, and goes on once they are back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const asked = await asks(w, { until: "2026-12-31" });
    w.here.left.add("ann");
    await w.note({ title: "The marina" }, "bo");
    await w.pass(3 * DAY);
    w.here.left.delete("ann");
    assert.deepEqual((await now(w, asked)).look, asked.look, "none was made while they were away");
    await w.settle();
    assert.equal((await newsOf(w)).length, 1);
    assert.deepEqual((await now(w, asked)).state, { state: "running", next: "2026-12-26" });
  },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "what has waited past its cadence goes first, then what an open gap is served by, an aspiration, and the longest wait":
    async (state, env) => {
      const serving = new Map<string, "objective_gap" | "aspiration">([
        [TIPS, "aspiration"],
        [DUES, "objective_gap"],
      ]);
      const w = await world(state, env, { serves: (over) => serving.get(over) ?? null });
      for (let n = 0; n < 2_400; n++) w.tolls.records.push({ record: tollId(n), text: "marina" });
      const ask = searchFor("marina", { lanes: ["tolls"] });
      const over = (project: typeof TIPS) => ({ kind: "project", item: project }) as const;
      const late = await asks(w, { ask });
      await w.settle();
      w.clock.advance(MINUTE);
      const plain = await asks(w, { ask, every: "weekly" });
      const aspired = await asks(w, { ask, every: "weekly", over: over(TIPS) });
      const gap = await asks(w, { ask, every: "weekly", over: over(DUES) });
      await w.settle();
      // Nothing fires for eight days: the daily one has waited a week, the others a day.
      w.clock.advance(8 * DAY - HOUR);
      const looks = async () =>
        Promise.all([late, gap, aspired, plain].map(async (one) => (await now(w, one)).look?.at));
      const before = await looks();
      const order: number[] = [];
      for (let firing = 0; firing < 8 && order.length < 4; firing++) {
        await w.fire();
        w.clock.advance(SECOND);
        const after = await looks();
        order.push(...[0, 1, 2, 3].filter((n) => after[n] !== before[n] && !order.includes(n)));
      }
      assert.deepEqual(order, [0, 1, 2, 3]);
    },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a look that breaks off holds up no other question, and is made once its claim has run out": async (state, env) => {
    const w = await world(state, env);
    const broken = await asks(w, { ask: searchFor("a", { within: { in: "focus", project: TIPS } }) });
    const sound = await asks(w);
    w.focus.set(TIPS, new Proxy([], { get: () => assert.fail("the focus is broken") }));
    await w.pass(MIDNIGHT - w.clock.now() - SECOND);
    w.clock.advance(SECOND);
    const threw = (await w.fire()).threw.map(String);
    assert.deepEqual(threw, ["standing-search"]);
    await w.settle();
    assert.notDeepEqual((await now(w, sound)).look, sound.look);
    assert.deepEqual((await now(w, broken)).look, broken.look);
    w.focus.set(TIPS, []);
    await w.pass(HOUR);
    assert.notDeepEqual((await now(w, broken)).look, broken.look);
  },

  // canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
  "a team with no question that runs is woken for none": async (state, env) => {
    const w = await world(state, env);
    await w.settle();
    const idle = w.alarm();
    const { question } = await asks(w, { every: "weekly", until: "2027-02-28" });
    const early = await asks(w);
    assert.equal(w.alarm(), at(MIDNIGHT));
    await w.done("ann", changeStanding, { question: early.question, every: "weekly", until: null });
    for (const one of [question, early.question]) await w.done("ann", stopStanding, { question: one });
    await w.pass(MIDNIGHT - w.clock.now());
    assert.ok(idle === null || Date.parse(idle) > START);
    assert.deepEqual(
      (await w.fire()).ran.map(String).filter((name) => name.startsWith("standing")),
      [],
    );
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a document that is expunged is nowhere in what a question knows, told or was asked to look in": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [gone, kept] = [await w.read("The marina fee is $40.\n"), await w.read("The marina fee is $50.\n")];
    const find = await asks(w, { ask: findIn([gone, kept], "money") });
    const named = searchFor("marina", { within: { in: "documents", documents: [gone] } });
    const only = await asks(w, { ask: named });
    const search = await asks(w, { ask: searchFor("marina", { lanes: ["passages"] }) });
    const late = await w.read("The marina is closed.\n");
    await w.pass(DAY);
    assert.deepEqual((await newsOf(w)).map(idsIn), [[String(late)]]);
    for (const one of [gone, late]) await w.expunge(one);
    for (const one of [gone, late]) assert.ok(!everyRow(w).includes(one), "an id of it is still held");
    assert.deepEqual(await newsOf(w), []);
    assert.deepEqual((await now(w, find)).ask, findIn([kept], "money"));
    await w.pass(DAY);
    for (const one of [find, only, search]) assert.equal((await now(w, one)).look?.looked, true);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "a member's account that is expunged is nowhere in what a question knows, told or was asked to look in": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const account = async (words: string): Promise<string> => {
      const stated = { words, observedAt: "2026-12-20", where: null, basis: "I was there", relays: null };
      return (await w.done("ann", recordObservation, { ...stated, project: null, draft: null })).observation;
    };
    const known = await account("The marina was shut.");
    const search = await asks(w, { ask: searchFor("marina", { lanes: ["team"] }) });
    const within = (documents: readonly string[]) =>
      searchFor("marina", { lanes: ["team"], within: { in: "documents", documents } });
    const only = await asks(w, { ask: within([known]) });
    const late = await account("The marina is open again.");
    await w.pass(DAY);
    assert.deepEqual((await newsOf(w)).map(idsIn), [[late]]);
    for (const observation of [known, late]) {
      assert.ok(everyRow(w).includes(observation));
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeObservation, { observation, ground, reason: "it may not be held" });
      assert.ok(!everyRow(w).includes(observation), "its id is still held");
    }
    assert.deepEqual(await newsOf(w), []);
    assert.deepEqual((await now(w, only)).ask, within([]));
    await w.pass(DAY);
    assert.equal((await now(w, search)).look?.looked, true);
  },

  // canon:84jpq6 — Asking a standing question
  "what the record held as a question was asked is never told, though an expunging makes room for it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("The marina opens.\n");
    for (let n = 0; n < STANDING_LIMITS.known + 5; n++) w.tolls.records.push({ record: tollId(n), text: "marina" });
    const asked = await asks(w, { ask: searchFor("marina", { lanes: ["passages", "tolls"] }) });
    await w.settle();
    assert.equal((await now(w, asked)).full, true);
    await w.expunge(document);
    await w.pass(DAY);
    assert.deepEqual(await newsOf(w), []);
    assert.equal((await now(w, asked)).full, true, "it still tells of no other, and says so");
  },

  "a question that left nothing out has room again once something it knew is expunged": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("The marina opens.\n");
    for (let n = 1; n < STANDING_LIMITS.known; n++) w.tolls.records.push({ record: tollId(n), text: "marina" });
    const asked = await asks(w, { ask: searchFor("marina", { lanes: ["passages", "tolls"] }) });
    await w.settle();
    assert.equal((await now(w, asked)).full, true);
    await w.expunge(document);
    assert.equal((await now(w, asked)).full, false);
    assert.deepEqual(await w.items("ann"), []);
    const late = tollId(20_000);
    w.tolls.records.push({ record: late, text: "marina" });
    await w.pass(DAY);
    assert.deepEqual((await newsOf(w)).map(idsIn), [[late]]);
  },

  // canon:a54gxs — Choose how often to check, and until when
  "a look that could not be made is tried the next day, though its question is then asked less often": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.tolls.records.push({ record: tollId(1), text: "marina" });
    w.tolls.refuses = "tolls_down";
    const asked = await asks(w, { every: "weekly" });
    const change = { question: asked.question, every: "monthly", until: null } as const;
    const changed = await w.done("ann", changeStanding, change);
    assert.deepEqual(changed.state, { state: "running", next: "2026-12-23" });
    w.tolls.refuses = null;
    await w.pass(DAY);
    const after = await now(w, asked);
    assert.deepEqual([after.look?.looked, after.state], [true, { state: "running", next: "2027-01-22" }]);
  },

  "a look that loses its place each time is given up until the next day, and says so": async (state, env) => {
    const w = await world(state, env);
    for (let n = 0; n < 3_000; n++) w.tolls.records.push({ record: tollId(n), text: "marina" });
    const asked = await asks(w, { ask: searchFor("marina", { lanes: ["tolls"] }) });
    const [going] = w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE name LIKE '%slice_standing%going'")
      .toArray();
    // Every position kept is one that was made elsewhere.
    w.state.storage.sql.exec(
      `CREATE TRIGGER lost AFTER INSERT ON "${String(going?.name)}" BEGIN UPDATE "${String(going?.name)}" SET position = 'made elsewhere'; END`,
    );
    w.state.storage.sql.exec(`UPDATE "${String(going?.name)}" SET position = 'made elsewhere'`);
    await w.settle();
    const { look, state: stands } = await now(w, asked);
    assert.deepEqual(look?.looked === false && look.why, "position_malformed");
    assert.deepEqual(stands, { state: "running", next: "2026-12-23" });
  },

  // canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
  "a cadence that is no longer known is read as monthly": async (state, env) => {
    const w = await world(state, env);
    const asked = await asks(w);
    const [table] = w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_standing%question'")
      .toArray();
    w.state.storage.sql.exec(`UPDATE "${String(table?.name)}" SET every = 'hourly'`);
    assert.equal((await now(w, asked)).every, "monthly");
    await w.pass(DAY);
    assert.deepEqual((await now(w, asked)).state, { state: "running", next: "2027-01-22" });
  },

  // canon:bk8xbg — Civicsmith re-runs the search on schedule, without the assistant
  "what turns up in each lane is told with what it is, a member's own account among it": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("One stays.\n\nThe marina goes.\n", { name: "a.txt" });
    const asked = async (query: string, lane: string) =>
      (await asks(w, { ask: searchFor(query, { lanes: [lane] }) })).question;
    const [documents, content, subjects, team] = [
      await asked("harbor", "documents"),
      await asked("content:doc-para", "content"),
      await asked("harbor", "subjects"),
      await asked("harbor", "team"),
    ];
    const [ledger] = await w.manyNamed(1, () => "The harbor ledger");
    const place: JsonValue = { kind: "doc-para", para: 1, ref: "paragraph 2" };
    const marked = { document, place, quote: "The marina goes." };
    await w.done("ann", markCitable, marked as never);
    const { entity } = await w.done("ann", createEntity, {
      kind: "body",
      label: "Harbor Board",
      aliases: [],
    } as never);
    const { observation } = await w.done("ann", recordObservation, {
      words: "The harbor was closed.",
      observedAt: "2026-12-20",
      where: null,
      basis: "I stood there",
      relays: null,
      draft: null,
      project: null,
    });
    await w.pass(DAY);
    const told = async (question: string) =>
      (await newsOf(w, question)).flatMap(({ things }) =>
        things.map(({ found, thing }) => [found, "id" in thing ? thing.id : [thing.document, thing.place.kind]]),
      );
    assert.deepEqual(await told(documents), [[{ lane: "documents" }, ledger]]);
    assert.deepEqual(await told(content), [[{ lane: "content" }, [document, "doc-para"]]]);
    assert.deepEqual(await told(subjects), [[{ lane: "subjects" }, entity]]);
    assert.deepEqual(await told(team), [[{ lane: "team" }, observation]]);
  },
});
