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
import { DAY, DUES, everyRow, HOUR, MINUTE, TIPS, type World, world } from "./support.ts";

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
});
