// The assistant's reading of what is new, through the slot it fills, and a team that has none.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeStanding,
  clearStanding,
  readStanding,
  registerStandingReader,
  type StandingShown,
  stopStanding,
} from "../../contract.ts";
import { asks, newsOf, now, searchFor } from "./asks.ts";
import { at, DAY, DUES, everyRow, HOUR, MINUTE, TIPS, tollId, type World, world } from "./support.ts";

const team = searchFor("marina", { lanes: ["team"] });
/** Has a note turn up in a member's questions the next day. */
async function turnsUp(w: World, project: typeof DUES | null = null): Promise<string> {
  const note = await w.note({ title: "The marina", project });
  await w.pass(DAY);
  return String(note);
}
const reads = async (w: World, { question }: StandingShown, read: boolean) =>
  (await w.done("ann", readStanding, { question, read })) as StandingShown;
const kinds = async (w: World): Promise<readonly string[]> =>
  (await w.items("ann")).map(({ kind, summary }) => `${kind.name} ${summary.code}`);
const run = ({ question }: StandingShown): string => `RUN-${question}`;

export const Cases = casesObject({
  // canon:s7qamn — Only when something new turns up does the assistant read it
  // canon:3wjtq6 — The answer reaches the member's queue once, labeled as the assistant's
  // canon:7z23py — Transcripts are internal notes, never in the record
  "what is new is handed to the assistant alone, and its reading takes the list's place in the queue": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { assistant: true });
    const asked = await asks(w, { ask: team, read: true });
    assert.deepEqual(asked.reading, { reads: "on", run: run(asked) });
    assert.deepEqual(w.reader.allowed, [
      { question: asked.question, until: "2027-01-31", words: "Did the marina fee change?" },
    ]);
    await w.pass(DAY);
    assert.deepEqual(w.reader.read, [], "nothing new, nothing read");
    const note = await turnsUp(w);
    const [news] = await newsOf(w);
    assert.ok(news !== undefined);
    assert.deepEqual(w.reader.read, [{ question: asked.question, news: news.news, things: [{ id: note }] }]);
    assert.deepEqual(news.read, { read: "waiting", since: news.at });
    assert.deepEqual(await kinds(w), []);
    await w.reader.came(asked.question, news.news);
    // Told twice, or by another's name, it is kept as it was first told.
    await w.reader.came(asked.question, news.news, "reading_ended");
    const [read] = await newsOf(w);
    assert.ok(read?.read.read === "yes" && read.read.run === run(asked));
    const [item, ...others] = await w.items("ann");
    assert.ok(item !== undefined && others.length === 0);
    assert.deepEqual([item.kind.name, item.kind.machineWork], ["standing_read", true]);
    assert.deepEqual(item.summary, { code: "read_what_turned_up", values: { things: 1 } });
    assert.deepEqual(item.basis.rests, [
      { kind: "standing_news", id: news.news },
      { kind: "run", id: run(asked) },
    ]);
  },

  // canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
  "a reading that does not come is waited for a day, and one that comes later raises nothing more": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { assistant: true });
    const asked = await asks(w, { ask: team, read: true, every: "weekly" });
    await w.pass(6 * DAY);
    await turnsUp(w);
    const [news] = await newsOf(w);
    assert.ok(news !== undefined);
    const left = Date.parse(news.at) + DAY - w.clock.now();
    await w.pass(left - MINUTE);
    assert.deepEqual(await kinds(w), []);
    await w.pass(MINUTE);
    const before = await w.items("ann");
    assert.deepEqual(await kinds(w), ["standing_found turned_up"]);
    assert.deepEqual((await newsOf(w))[0]?.read, { read: "waiting", since: news.at });
    await w.reader.came(asked.question, news.news);
    assert.equal((await newsOf(w))[0]?.read.read, "yes");
    assert.deepEqual(await w.items("ann"), before);
  },

  "a reading refused leaves the list, is told with its reason, and is over once news is read again": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { assistant: true });
    const asked = await asks(w, { ask: team, read: true });
    w.reader.refusesRead = "credential_ended";
    await turnsUp(w);
    assert.deepEqual((await newsOf(w))[0]?.read, { read: "no", why: "credential_ended" });
    assert.deepEqual((await now(w, asked)).reading, { reads: "unable", why: "credential_ended" });
    assert.deepEqual(await kinds(w), ["standing_found turned_up", "standing_needs no_longer_read"]);
    const [, needs] = await w.items("ann");
    assert.deepEqual(needs?.summary.values, { why: "credential_ended" });
    assert.deepEqual(
      needs?.options.map(({ op }) => String(op.name)),
      ["read_standing", "change_standing", "stop_standing"],
    );

    w.reader.refusesRead = null;
    await turnsUp(w);
    const [second] = await newsOf(w);
    // A reading that ended before it answered says nothing of the next.
    await w.reader.came(asked.question, String(second?.news));
    assert.deepEqual((await now(w, asked)).reading, { reads: "on", run: run(asked) });
    await turnsUp(w);
    const [third] = await newsOf(w);
    await w.reader.came(asked.question, String(third?.news), "reading_ended");
    assert.deepEqual((await now(w, asked)).reading, { reads: "on", run: run(asked) });
    assert.deepEqual(await kinds(w), [
      "standing_found turned_up",
      "standing_read read_what_turned_up",
      "standing_found turned_up",
    ]);
  },

  "a question the assistant cannot read for is kept all the same, and may be allowed again": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    w.reader.refusesAllow = "no_account";
    const asked = await asks(w, { ask: team, read: true });
    assert.deepEqual(asked.reading, { reads: "unable", why: "no_account" });
    await turnsUp(w);
    assert.deepEqual((await newsOf(w))[0]?.read, { read: "no", why: "no_account" });
    // It never read for it, and its member was told so as they asked.
    assert.deepEqual(await kinds(w), ["standing_found turned_up"]);
    w.reader.refusesAllow = null;
    assert.deepEqual((await reads(w, asked, true)).reading, { reads: "on", run: run(asked) });
    assert.deepEqual(w.reader.read, [], "what was told as a list is not read afterwards");
  },

  // canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
  "a team with no assistant has all of it but the reading": async (state, env) => {
    const w = await world(state, env);
    const asked = await asks(w, { ask: team, read: true });
    assert.deepEqual(asked.reading, { reads: "unable", why: "reader_absent" });
    const note = await turnsUp(w);
    const [news] = await newsOf(w);
    assert.deepEqual(
      [news?.things.map(({ thing }) => thing), news?.read],
      [[{ id: note }], { read: "no", why: "reader_absent" }],
    );
    assert.deepEqual(await kinds(w), ["standing_found turned_up"]);
    await w.done("ann", stopStanding, { question: asked.question });
    await w.pass(31 * DAY);
    assert.ok(!everyRow(w).includes(asked.question));
  },

  "there is one reader": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    assert.deepEqual(registerStandingReader(w.standing, w.reader.offered), {
      ok: false,
      code: "standing_reader_registered",
    });
  },

  // canon:s7qamn — Only when something new turns up does the assistant read it
  "the reading may be allowed later and ended again, by a question with words alone": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    const silent = await asks(w, { ask: team, words: null });
    const about = { question: silent.question, read: true };
    assert.equal(await w.refused("ann", readStanding, about), "standing_words_malformed");
    const asked = await asks(w, { ask: team });
    assert.deepEqual((await reads(w, asked, true)).reading, { reads: "on", run: run(asked) });
    await turnsUp(w);
    assert.equal(w.reader.read.length, 1);
    assert.deepEqual((await reads(w, asked, false)).reading, { reads: "off" });
    assert.deepEqual(w.reader.closed, [asked.question]);
    // What was being read is told as a list at once, since nobody reads it any more.
    const [mine] = await newsOf(w, asked.question);
    assert.deepEqual(mine?.read, { read: "no", why: "reading_ended" });
    await turnsUp(w);
    assert.equal(w.reader.read.length, 1);
    assert.deepEqual((await newsOf(w, asked.question))[0]?.read, { read: "not_asked" });
    assert.deepEqual((await reads(w, asked, false)).reading, { reads: "off" });
    assert.equal(w.reader.closed.length, 1);
  },

  // canon:a54gxs — Choose how often to check, and until when
  "a last day changed is given to the reader too": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    const { question } = await asks(w, { ask: team, read: true });
    const change = { question, every: null, until: "2027-06-30" };
    await w.done("ann", changeStanding, change);
    await w.done("ann", changeStanding, { ...change, every: "weekly", until: null });
    assert.deepEqual(
      w.reader.allowed.map(({ until }) => until),
      ["2027-01-31", "2027-06-30"],
    );
  },

  // canon:yzad1w — The member stops it at any time
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "a question that ends while its reading is being allowed leaves no run open": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    const [stopped, cleared] = [await asks(w, { ask: team }), await asks(w, { ask: team })];
    w.reader.whileAllowing = () => w.done("ann", stopStanding, { question: stopped.question });
    assert.equal((await reads(w, stopped, true)).state.state, "ended");
    assert.equal(w.reader.closed.at(-1), stopped.question);
    w.reader.whileAllowing = () => w.done("ann", clearStanding, { question: cleared.question });
    await reads(w, cleared, true);
    assert.equal(w.reader.closed.at(-1), cleared.question);
    assert.ok(!everyRow(w).includes(cleared.question));
  },

  "a close that is refused is asked again until it is answered, though the question is gone": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    const { question } = await asks(w, { ask: team, read: true });
    w.reader.refusesEnd = "assistant_down";
    await w.done("ann", clearStanding, { question });
    await w.pass(3 * HOUR);
    const asked = w.reader.closed.length;
    assert.ok(asked >= 3, `asked ${asked} times`);
    w.reader.refusesEnd = null;
    await w.pass(HOUR);
    await w.pass(DAY);
    assert.equal(w.reader.closed.length, asked + 1);
    assert.ok(!everyRow(w).includes(question));
  },

  // canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
  "nothing the member no longer sees is handed on": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    await asks(w, { ask: team, read: true });
    const shared = await w.note({ title: "The marina" });
    await w.note({ title: "The marina", project: DUES });
    await w.settle();
    // Between the look and its handing over, the member leaves the project.
    const away = w.standingStart.away;
    let made = 0;
    Object.assign(w.standingStart, {
      away: (member: never) => {
        made += 1;
        if (made === 2) w.here.projects.set("ann", [TIPS]);
        return away(member);
      },
    });
    await w.pass(DAY);
    assert.deepEqual(
      w.reader.read.map(({ things }) => things),
      [[{ id: shared }]],
    );
  },

  // canon:ctk11w — The answer reaches your queue once
  // canon:3wjtq6 — The answer reaches the member's queue once, labeled as the assistant's
  "news that is with the assistant as its question's last day ends is told once, by what came of it": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { assistant: true });
    const over = Date.UTC(2026, 11, 24, 4);
    for (let n = 0; n < 2; n++) await asks(w, { ask: team, read: true, until: "2026-12-23" });
    await w.note({ title: "The marina" });
    await w.settle();
    w.clock.advance(over - MINUTE - w.clock.now());
    const inQueue: (readonly string[])[] = [];
    w.reader.whileReading = async () => {
      w.clock.advance(2 * MINUTE);
      inQueue.push(await kinds(w));
    };
    w.reader.refusesEnd = "assistant_down";
    assert.deepEqual((await w.fire()).threw, []);
    const [handed, ...others] = w.reader.read;
    assert.ok(handed !== undefined && others.length === 0, "the other was not handed over once the day had ended");
    inQueue.push(await kinds(w));
    await w.reader.came(handed.question, handed.news);
    inQueue.push(await kinds(w));
    assert.deepEqual(inQueue, [
      ["standing_found turned_up"],
      ["standing_found turned_up"],
      ["standing_found turned_up", "standing_read read_what_turned_up"],
    ]);
    // Only the other's is told as a list, and it is one from the end of the day.
    const lists = (await w.items("ann")).filter(({ kind }) => kind.name === "standing_found");
    assert.deepEqual(
      lists.map(({ subject, raised }) => [subject.id === handed.question, raised.at]),
      [[false, at(over)]],
    );
  },

  // canon:ctk11w — The answer reaches your queue once
  "news whose handing broke off about its question's end is a list once its claim has run out, and stays one": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { assistant: true });
    const over = Date.UTC(2026, 11, 24, 4);
    const { question } = await asks(w, { ask: team, read: true, until: "2026-12-23" });
    await w.note({ title: "The marina" });
    await w.settle();
    w.clock.advance(over - MINUTE - w.clock.now());
    w.reader.breaksAt.add("read").add("end");
    assert.deepEqual((await w.fire()).threw.map(String), ["standing-search"]);
    w.clock.advance(2 * MINUTE);
    assert.deepEqual(await kinds(w), []);
    w.clock.advance(15 * MINUTE);
    const told = await w.items("ann");
    assert.deepEqual(await kinds(w), ["standing_found turned_up"]);
    const [news] = await newsOf(w);
    await w.reader.came(question, String(news?.news));
    await w.settle();
    assert.deepEqual(await w.items("ann"), told);
  },

  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  // canon:yzad1w — The member stops it at any time
  "a reader that breaks off fails no act of the member's": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    w.reader.breaksAt.add("allow").add("end");
    const failed = { reads: "unable", why: "reader_failed" } as const;
    const asked = await asks(w, { ask: team, read: true });
    assert.deepEqual(asked.reading, failed);
    assert.equal(w.alarm(), at(Date.UTC(2026, 11, 23, 4)), "its next look is armed");
    assert.deepEqual((await reads(w, asked, true)).reading, failed);
    assert.deepEqual((await reads(w, asked, false)).reading, { reads: "off" });
    const cleared = await asks(w, { ask: team, read: true });
    assert.equal((await w.done("ann", stopStanding, { question: asked.question })).state.state, "ended");
    assert.deepEqual(await w.done("ann", clearStanding, { question: cleared.question }), { cleared: true });
    // The closes are asked again, and one that breaks off holds up no other.
    w.reader.closed.length = 0;
    await w.pass(HOUR + MINUTE);
    assert.deepEqual([...w.reader.closed].sort(), [asked.question, cleared.question].sort());
    w.reader.breaksAt.clear();
    await w.pass(HOUR);
    w.reader.closed.length = 0;
    await w.pass(3 * HOUR);
    assert.deepEqual(w.reader.closed, []);
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a reader that breaks off over one piece of news is given the others, and that one again later": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { assistant: true });
    const [one, two] = [await asks(w, { ask: team, read: true }), await asks(w, { ask: team, read: true })];
    await w.note({ title: "The marina" });
    await w.settle();
    w.clock.advance(Date.UTC(2026, 11, 23, 4) - w.clock.now());
    w.reader.whileReading = () => Promise.reject(new Error("the reader broke off"));
    assert.deepEqual((await w.fire()).threw.map(String), ["standing-search"]);
    assert.deepEqual(w.reader.read.map(({ question }) => question).sort(), [one.question, two.question].sort());
    const [broken] = w.reader.read;
    await w.pass(HOUR);
    assert.deepEqual(w.reader.read.slice(2), [broken]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
  "once there is an assistant no question says there is none, and each reads when its member allows it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const asked = await asks(w, { ask: team, read: true });
    assert.deepEqual(asked.reading, { reads: "unable", why: "reader_absent" });
    assert.ok(registerStandingReader(w.standing, w.reader.offered).ok);
    const ended = { reads: "unable", why: "reading_ended" };
    assert.deepEqual((await now(w, asked)).reading, ended);
    await turnsUp(w);
    assert.deepEqual((await newsOf(w))[0]?.read, { read: "no", why: "reading_ended" });
    assert.deepEqual((await reads(w, asked, true)).reading, { reads: "on", run: run(asked) });
  },

  // canon:yzad1w — The member stops it at any time
  "a close still owed stays owed though the reading is asked for again and refused": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    const asked = await asks(w, { ask: team, read: true });
    w.reader.refusesEnd = "assistant_down";
    await reads(w, asked, false);
    w.reader.refusesAllow = "no_account";
    assert.deepEqual((await reads(w, asked, true)).reading, { reads: "unable", why: "no_account" });
    w.reader.refusesEnd = null;
    w.reader.closed.length = 0;
    await w.pass(3 * HOUR);
    assert.deepEqual(w.reader.closed, [asked.question]);
  },

  // canon:a54gxs — Choose how often to check, and until when
  "a last day changed while the reading is being allowed is the one the reader is left with": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    const asked = await asks(w, { ask: team });
    const change = { question: asked.question, every: null, until: "2026-12-30" };
    w.reader.whileAllowing = () => w.done("ann", changeStanding, change);
    const read = await reads(w, asked, true);
    assert.deepEqual([read.until, read.reading], ["2026-12-30", { reads: "on", run: run(asked) }]);
    assert.equal(w.reader.allowed.at(-1)?.until, "2026-12-30");
  },

  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "of more than one piece of news names, the reader is given what it names, and the item says it read a part": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { assistant: true });
    const asked = await asks(w, { ask: searchFor("marina", { lanes: ["tolls"] }), read: true });
    for (let n = 0; n < 501; n++) w.tolls.records.push({ record: tollId(n), text: "marina" });
    await w.pass(DAY);
    const [handed] = w.reader.read;
    assert.equal(handed?.things.length, 500);
    await w.reader.came(asked.question, String(handed?.news));
    const [item] = await w.items("ann");
    assert.deepEqual(item?.summary, { code: "read_part_of_it", values: { things: 501 } });
  },

  "more news than one run hands over is handed over by the runs after it, each piece once": async (state, env) => {
    const w = await world(state, env, { assistant: true });
    for (let n = 0; n < 12; n++) await asks(w, { ask: team, read: true });
    await turnsUp(w);
    assert.equal(w.reader.read.length, 12);
    assert.equal(new Set(w.reader.read.map(({ news }) => news)).size, 12);
  },
});
