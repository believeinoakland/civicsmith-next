// Asking a standing question: what is kept and answered, what is refused, and what its member changes of it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askStanding,
  changeStanding,
  clearStanding,
  readStanding,
  STANDING_LIMITS,
  standingNews,
  standingQuestions,
  stopStanding,
} from "../../contract.ts";
import { askedFor, asks, findIn, listed, newsOf, now, searchFor } from "./asks.ts";
import { at, DAY, DUES, everyRow, FEES, id, KEPT, MINUTE, START, TIPS, world } from "./support.ts";

export const Cases = casesObject({
  // canon:84jpq6 — Asking a standing question
  // canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
  "a question is kept as it was asked, looked for once by the act, and tells nothing of what was held already": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.read("The marina fee is $40.\n");
    const asked = await asks(w, { every: "weekly", over: { kind: "project", item: TIPS } });
    assert.match(asked.question, /^STQ-/);
    assert.deepEqual(asked, {
      question: asked.question,
      ...{ words: "Did the marina fee change?", ask: searchFor("marina"), over: { kind: "project", item: TIPS } },
      ...{ every: "weekly", until: "2027-01-31", untilBefore: [] },
      asked: asked.asked,
      state: { state: "running", next: "2026-12-29" },
      look: { at: asked.asked, looked: true, whole: true },
      reading: { reads: "off" },
      full: false,
    });
    assert.deepEqual(await listed(w), [asked]);
    assert.deepEqual(await newsOf(w), []);
    assert.deepEqual(await w.items("ann"), []);
    assert.ok(!everyRow(w).includes("$40"), "no word that was found is kept");
  },

  // canon:yzad1w — The member stops it at any time
  "nobody but its member is told of a question, whoever asks and by whichever act": async (state, env) => {
    const w = await world(state, env);
    const { question } = await asks(w, { over: { kind: "project", item: TIPS } });
    await w.read("The marina opens.\n");
    await w.pass(DAY);
    assert.equal((await newsOf(w)).length, 1);
    assert.deepEqual([await listed(w, "bo"), await newsOf(w, null, "bo"), await w.items("bo")], [[], [], []]);
    const never = "STQ-2026-aaaaaaaaaaaaaaaa";
    for (const one of [question, never]) {
      const about = { question: one };
      assert.equal(await w.refused("bo", stopStanding, about), "standing_unknown");
      assert.equal(await w.refused("bo", clearStanding, about), "standing_unknown");
      assert.equal(await w.refused("bo", changeStanding, { ...about, every: null, until: null }), "standing_unknown");
      assert.equal(await w.refused("bo", readStanding, { ...about, read: false }), "standing_unknown");
      assert.equal(await w.refused("bo", standingNews, { ...about, after: null, limit: 5 }), "standing_unknown");
    }
    for (const [who, code] of [
      ["run", "assistant_fenced"],
      ["operator", "class_refused"],
      ["scheduler", "class_refused"],
      ["bare", "not_a_session"],
    ] as const) {
      const looked = who === "run" ? "class_refused" : code;
      assert.equal(await w.refused(who, askStanding, askedFor({})), code);
      assert.equal(await w.refused(who, stopStanding, { question }), code);
      assert.equal(await w.refused(who, standingNews, { question: null, after: null, limit: 5 }), looked);
      assert.deepEqual(await w.items(who), []);
    }
    assert.equal((await listed(w)).length, 1);
  },

  // canon:a54gxs — Choose how often to check, and until when
  "what cannot be kept is refused by its code, and nothing is written": async (state, env) => {
    const w = await world(state, env);
    const rows = everyRow(w);
    const refused = (more: Parameters<typeof askedFor>[0], who: "ann" | "bo" = "ann") =>
      w.refused(who, askStanding, askedFor(more));
    for (const words of ["", "  \n", "\u200b", "a\ud800", "a\u0000b", "x".repeat(STANDING_LIMITS.words + 1)])
      assert.equal(await refused({ words }), "standing_words_malformed", JSON.stringify(words.slice(0, 9)));
    assert.equal(await refused({ words: null, read: true }), "standing_words_malformed");
    for (const until of ["2026-12-22", "2026-12-21", "2026-13-01", "2027-02-30", "tomorrow", ""])
      assert.equal(await refused({ until }), "standing_day_refused", until);
    const within = { in: "selection", selection: "SEL-1" } as const;
    assert.equal(await refused({ ask: searchFor("a", { within }) }), "selection_passes");
    assert.equal(await refused({ ask: { findInThis: { within, kinds: ["money"], term: null } } }), "selection_passes");
    // The codes of the search itself, by which it would be refused now.
    const many = Array.from({ length: 201 }, (_, n) => `INFO-2026-${n}`);
    assert.equal(await refused({ ask: findIn(many, "money") }), "arguments_malformed");
    assert.equal(await refused({ ask: searchFor("x".repeat(2_001)) }), "query_too_long");
    assert.equal(await refused({ ask: searchFor("a", { lanes: ["nowhere"] }) }), "lane_unknown");
    assert.equal(await refused({ ask: findIn([], "weather") }), "kind_unknown");
    const theirs = searchFor("a", { within: { in: "focus", project: DUES } });
    assert.equal(await refused({ ask: theirs }, "bo"), "project_unknown");
    assert.equal(everyRow(w), rows);
  },

  // canon:388sqf — A run's context kind must match the item it names
  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  "what a question is over must be the caller's to ask over, and what they do not see is answered as absent": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const over = (kind: "question" | "project", item: string, who: "ann" | "bo" | "cy" = "bo") =>
      w.refused(who, askStanding, askedFor({ over: { kind, item: item as never } }));
    assert.equal(await over("project", TIPS), "accepted");
    assert.equal(await over("question", FEES), "accepted");
    assert.equal(await over("project", DUES), "context_absent");
    assert.equal(await over("project", FEES), "context_absent");
    assert.equal(await over("question", TIPS), "context_absent");
    assert.equal(await over("question", KEPT), "context_absent");
    assert.equal(await over("question", "Q-2026-cccccccccccccccc"), "context_absent");
    w.here.invited.add(`cy ${TIPS}`);
    assert.equal(await over("project", TIPS, "cy"), "not_joined_participant");
  },

  "an argument that is not of its type is refused at the door": async (state, env) => {
    const w = await world(state, env);
    const good = askedFor({});
    const at = (args: unknown) => w.atDoor("ann", "ask_standing", args);
    assert.equal(await at(good), "accepted");
    const { until: _, ...without } = good;
    for (const bad of [
      without,
      { ...good, more: 1 },
      { ...good, every: "hourly" },
      { ...good, read: "yes" },
      { ...good, over: { kind: "case", item: "x" } },
      { ...good, over: { kind: "record", item: "x" } },
      { ...good, ask: searchFor("marina", { join: null as never }) },
      { ...good, ask: { ...searchFor("marina"), ...findIn([], "money") } },
      { ...good, ask: { findInThis: { within: { in: "whole", from: null }, kinds: ["money"], term: null } } },
      { ...good, ask: searchFor("marina", { lanes: Array.from({ length: 20_000 }, () => "documents") }) },
    ])
      assert.equal(await at(bad), "arguments_malformed", JSON.stringify(bad).slice(0, 200));
    assert.equal(await w.atDoor("ann", "standing_news", { question: null, after: null }), "arguments_malformed");
  },

  "a member has fifty questions running at most, and one that ended makes room": async (state, env) => {
    const w = await world(state, env);
    const first = await asks(w, { until: "2026-12-23" });
    for (let n = 1; n < STANDING_LIMITS.running; n++) await asks(w);
    assert.equal(await w.refused("ann", askStanding, askedFor({})), "standing_full");
    assert.equal(await w.refused("bo", askStanding, askedFor({})), "accepted");
    // Its last day passes by the clock, whether or not the upkeep has come to it.
    w.clock.advance(2 * DAY);
    await asks(w);
    assert.equal(await w.refused("ann", askStanding, askedFor({})), "standing_full");
    assert.equal((await now(w, first)).state.state, "ended");
    const page = await w.done("ann", standingQuestions, { running: true, after: null, limit: 7 });
    assert.equal(page.items.length, 7);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a question with no turn by its last day is kept and says so, until either is changed": async (state, env) => {
    const w = await world(state, env);
    const asked = await asks(w, { every: "monthly", until: "2026-12-29" });
    assert.deepEqual(asked.state, { state: "running", next: null });
    const change = (every: "daily" | "weekly" | "monthly" | null, until: string | null) =>
      w.done("ann", changeStanding, { question: asked.question, every, until });
    assert.deepEqual((await change(null, "2027-01-22")).state, { state: "running", next: "2027-01-22" });
    assert.deepEqual((await change("weekly", null)).state, { state: "running", next: "2026-12-29" });
  },

  // canon:a54gxs — Choose how often to check, and until when
  "changing a question keeps each earlier last day, and what is refused changes nothing": async (state, env) => {
    const w = await world(state, env);
    const asked = await asks(w);
    const change = { question: asked.question, every: null, until: null };
    assert.deepEqual(await w.done("ann", changeStanding, change), asked);
    w.clock.advance(MINUTE);
    const later = await w.done("ann", changeStanding, { ...change, until: "2027-03-01" });
    w.clock.advance(MINUTE);
    await w.done("ann", changeStanding, { ...change, until: "2027-03-01" });
    const sooner = await w.done("ann", changeStanding, { ...change, until: "2026-12-24" });
    assert.deepEqual(later.untilBefore, [{ day: "2027-01-31", at: at(START + MINUTE) }]);
    assert.deepEqual(sooner.untilBefore, [...later.untilBefore, { day: "2027-03-01", at: at(START + 2 * MINUTE) }]);
    assert.equal(
      await w.refused("ann", changeStanding, { ...change, every: "weekly", until: "2026-12-22" }),
      "standing_day_refused",
    );
    assert.deepEqual(await now(w, asked), sooner);
    // The day now given is the last, and not the one before it.
    await w.pass(3 * DAY);
    assert.equal(await w.refused("ann", changeStanding, { ...change, until: "2027-03-01" }), "standing_ended");
    assert.equal((await now(w, asked)).state.state, "ended");
  },

  "questions are read a page at a time, the last asked first, and by no position made elsewhere": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const made: string[] = [];
    for (let n = 0; n < 5; n++) {
      made.unshift((await asks(w)).question);
      // Two asked at one instant are told apart.
      if (n !== 1) w.clock.advance(MINUTE);
    }
    await w.done("ann", stopStanding, { question: made[1] ?? "" });
    const read: string[] = [];
    let after: string | null = null;
    do {
      const page: { readonly items: readonly { readonly question: string }[]; readonly next: string | null } =
        await w.done("ann", standingQuestions, { running: false, after, limit: 2 });
      read.push(...page.items.map(({ question }) => question));
      after = page.next;
    } while (after !== null);
    assert.deepEqual([...read].sort(), [...made].sort());
    assert.equal(read[0], made[0]);
    assert.equal(read.at(-1), made.at(-1));
    assert.equal((await listed(w, "ann", true)).length, 4);
    const one = await w.done("ann", standingQuestions, { running: false, after: null, limit: 0 });
    assert.equal(one.items.length, 1);
    for (const op of [standingQuestions, standingNews] as const) {
      const args = { running: false, question: null, after: "here", limit: 5 };
      const { running: _r, ...news } = args;
      const { question: _q, ...questions } = args;
      const given = op === standingQuestions ? questions : news;
      assert.equal(await w.refused("ann", op as never, given as never), "position_malformed");
    }
  },

  // canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
  "what each act on a question would be refused with is published before it is asked": async (state, env) => {
    const w = await world(state, env);
    const { question } = await asks(w, { over: { kind: "project", item: TIPS } });
    const needs = async (who: "ann" | "bo") =>
      Object.fromEntries(
        (await w.needs(who, id(question))).map(({ op, refusals }) => [op.name, refusals[0]?.code ?? null]),
      );
    const none = { change_standing: null, read_standing: null, stop_standing: null, clear_standing: null };
    assert.deepEqual(await needs("ann"), none);
    assert.deepEqual(
      await needs("bo"),
      Object.fromEntries(Object.keys(none).map((name) => [name, "standing_unknown"])),
    );
    w.here.holds.set(TIPS, true);
    await w.done("ann", stopStanding, { question });
    assert.deepEqual(await needs("ann"), {
      ...none,
      change_standing: "standing_ended",
      read_standing: "standing_ended",
      clear_standing: "hold_in_place",
    });
  },
});
