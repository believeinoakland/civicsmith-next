import assert from "node:assert/strict";
import { follows, policyWatches, setFollowEnd, stopFollow } from "@civicsmith/slice-following";
import { readWatch, setWatchEnd, watches } from "@civicsmith/slice-operations";
import { declareNorm } from "@civicsmith/substrate-norms";
import { withdrawObligation } from "@civicsmith/substrate-obligations";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  answerWatchQuestion,
  linksSeen,
  linkWatch,
  planWatches,
  unlinkWatch,
  WATCHES_PACKAGE,
  type WatchLink,
} from "../../contract.ts";
import { addressWatched, duty, follow, link, OTHER, PLAN, plan, THIRD } from "./linked.ts";
import {
  aiIn,
  at,
  bringLimited,
  capture,
  DAY,
  DUES,
  MINE,
  MINUTE,
  member,
  type Plan,
  START,
  TIPS,
  type Who,
  type World,
  world,
} from "./world.ts";

const QUESTION = "a standing question";
const LAST_DAY = "2027-03-31";
const EVERY_FOLLOW = { which: "all", of: null, project: null, about: null, after: null, limit: 10 } as const;

const linksOf = async (w: World, who: Who, of = PLAN): Promise<readonly WatchLink[]> =>
  (await w.done(who, planWatches, { plan: of, after: null, limit: 50 })).items;
const only = async (w: World, who: Who, of = PLAN): Promise<WatchLink> => {
  const links = await linksOf(w, who, of);
  assert.equal(links.length, 1);
  return links[0] as WatchLink;
};
const stop = (link: WatchLink) => ({ link: link.link, answer: "stop" as const });
const keep = (link: WatchLink, day = LAST_DAY) => ({ link: link.link, answer: { keep: day } });

export const Cases = casesObject({
  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  "a link goes through the states of its table, and no way else": async (state, env) => {
    const w = world(state, env);
    const of = plan(w, PLAN);
    const watch = await follow(w);
    const made = await link(w, "ann", watch);
    assert.deepEqual(
      [made.asked, made.answer, made.ended, made.reliedOn, made.until],
      [null, null, false, false, null],
    );
    const asked = async () => (await only(w, "ann")).asked;
    assert.equal(await w.refused("ann", answerWatchQuestion, stop(made)), "not_asked");

    of.met = at(START);
    assert.deepEqual(await asked(), { since: at(START), because: "promises_met" });
    of.met = null;
    assert.equal(await asked(), null);
    of.closed = at(START);
    assert.deepEqual(await asked(), { since: at(START), because: "plan_closed" });

    // The watch ending takes the question away, and its going on again brings it back.
    await w.done("ann", stopFollow, { follow: watch.id, reason: null });
    assert.deepEqual([(await only(w, "ann")).ended, await asked()], [true, null]);
    await follow(w);
    assert.notEqual(await asked(), null);

    const answered = await w.done("ann", answerWatchQuestion, keep(made));
    assert.deepEqual(answered.answer, { answer: { keep: LAST_DAY }, by: "ann", at: at(w.clock.now()) });
    assert.deepEqual([answered.asked, answered.until], [null, LAST_DAY]);
    assert.equal(await w.refused("ann", answerWatchQuestion, stop(made)), "not_asked");
    assert.equal(await w.refused("ann", unlinkWatch, { link: made.link }), "link_answered");
    // Though the plan is opened and closed again, nobody is asked twice.
    of.closed = null;
    assert.equal((await w.done("ann", linkWatch, { plan: PLAN, matters: null, watch })).stood, true);
    of.closed = at(w.clock.now());
    assert.equal(await asked(), null);

    // Taken back from either state, and then counted for nothing.
    for (const closed of [null, at(START)]) {
      const other = plan(w, OTHER);
      const second = await link(w, "bo", await follow(w, "b"), OTHER);
      other.closed = closed;
      assert.equal((await only(w, "bo", OTHER)).asked === null, closed === null);
      await w.done("bo", unlinkWatch, { link: second.link });
      assert.deepEqual(await linksOf(w, "bo", OTHER), []);
      assert.equal(await w.refused("bo", unlinkWatch, { link: second.link }), "link_unknown");
      assert.equal(await w.refused("bo", answerWatchQuestion, stop(second)), "link_unknown");
    }
  },

  // canon:d3dtqn — Only a member links a watch to the plan that set it running
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "a watch is linked by a contributing member of the plan's project, to an open plan and a watch that runs": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const of = plan(w, PLAN, { matters: { m1: null, m2: [MINE] } });
    plan(w, OTHER, { project: MINE });
    const watch = await follow(w);
    const asked = { plan: PLAN, matters: ["m1"], watch };
    const refused = (who: Who, over: object = {}) => w.refused(who, linkWatch, { ...asked, ...over });
    assert.equal(await refused(aiIn(TIPS)), "assistant_fenced");
    assert.equal(await refused({ unsigned: "ann" }), "not_a_session");
    w.here.members.set("bo", member({ contributes: false }));
    assert.equal(await refused("bo"), "capability_missing");
    w.here.members.set("bo", member());
    assert.equal(await refused("bo", { matters: [] }), "arguments_malformed");
    // One hidden, and one that is not held.
    for (const plan of [OTHER, "PLAN-2026-cccccccccccccccc"])
      assert.equal(await refused("bo", { plan }), "plan_unknown");
    const matters = await w.ask("bo", linkWatch, { ...asked, matters: ["m1", "m2", "m3"] });
    assert.deepEqual(matters, { ok: false, code: "matter_unknown", items: ["m2", "m3"] });
    const hidden = await follow(w, "hidden", MINE);
    for (const watch of [
      hidden,
      { of: "follow", id: "FOLLOW-2026-0000000000000000" },
      { of: "question", id: QUESTION },
    ])
      assert.equal(await refused("bo", { watch }), "watch_unknown");
    const made = await w.done("bo", linkWatch, asked);
    assert.deepEqual([made.stood, made.link.matters, made.link.by], [false, ["m1"], "bo"]);
    const again = await w.done("ann", linkWatch, { ...asked, matters: null });
    assert.deepEqual([again.stood, again.link.link, again.link.by], [true, made.link.link, "bo"]);
    // Dee sees the project's plan and takes no part in it.
    w.here.projects.get(TIPS)?.invited.add("dee");
    of.project = null;
    const ended = await follow(w, "ended");
    await w.done("ann", stopFollow, { follow: ended.id, reason: null });
    assert.equal(await refused("dee", { watch: ended }), "watch_over");
    of.closed = at(START);
    assert.equal(await refused("dee", { watch: ended }), "plan_closed");
  },

  // canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
  "a watch that another open plan or project relies on is shown and not asked about": async (state, env) => {
    const w = world(state, env);
    const of = plan(w, PLAN);
    const other = plan(w, OTHER, { project: DUES });
    const watch = await follow(w);
    const mine = await link(w, "ann", watch);
    of.closed = at(START);
    const others = await link(w, "ann", watch, OTHER);
    const now = await only(w, "ann");
    assert.deepEqual([now.reliedOn, now.asked], [true, null]);
    assert.equal(await w.refused("ann", answerWatchQuestion, stop(mine)), "watch_relied_on");
    const listed = async (who: Who) => (await w.done(who, follows, EVERY_FOLLOW)).items[0]?.reliedOn;
    assert.equal(await listed("ann"), true);

    // Kept for the other plan until a day, it is still relied on till that day has passed.
    other.closed = at(START);
    of.closed = null;
    assert.equal(await w.refused("ann", answerWatchQuestion, keep(others)), "watch_relied_on");
    await w.done("ann", unlinkWatch, { link: mine.link });
    await w.done("ann", answerWatchQuestion, keep(others));
    const again = await link(w, "ann", watch);
    of.closed = at(START);
    assert.equal(await w.refused("ann", answerWatchQuestion, stop(again)), "watch_relied_on");
    await w.done("ann", setFollowEnd, { follow: watch.id, until: null });
    w.clock.advance(120 * DAY);
    assert.notEqual((await only(w, "ann")).asked, null);

    // One followed for another project is that project's.
    plan(w, THIRD);
    const theirs = await link(w, "ann", await follow(w, "theirs", DUES), THIRD);
    assert.equal(theirs.reliedOn, true);
  },

  // canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
  // canon:m3nb22 — A count is a disclosure
  "a hidden project that relies on a watch changes nothing that somebody outside it is told": async (state, env) => {
    const w = world(state, env);
    const of = plan(w, PLAN, { matters: { m1: null, m2: [MINE] } });
    plan(w, OTHER, { project: MINE });
    const watch = await follow(w, "a", null, "bo");
    const mine = await link(w, "bo", watch);
    of.closed = at(START);
    const told = async () => [
      await w.done("bo", planWatches, { plan: PLAN, after: null, limit: 1 }),
      await w.done("bo", follows, EVERY_FOLLOW),
    ];
    const before = await told();
    await link(w, "ann", watch, OTHER);
    of.closed = null;
    // And one that serves nothing but a matter hidden from bo is answered to him nowhere.
    const served = await link(w, "ann", await follow(w, "b"), PLAN, ["m2"]);
    of.closed = at(START);
    assert.deepEqual((await told())[0], before[0]);
    const both = (await told())[1] as (typeof before)[1];
    assert.deepEqual(
      (both as { items: readonly { reliedOn: boolean }[] }).items.map((one) => one.reliedOn),
      [false, false],
    );
    assert.equal((await linksOf(w, "ann")).length, 2);
    assert.equal((await linksOf(w, "ann")).find((one) => one.link === mine.link)?.reliedOn, true);
    assert.equal(await w.refused("bo", unlinkWatch, { link: served.link }), "link_unknown");
    assert.equal(await w.refused("bo", planWatches, { plan: OTHER, after: null, limit: 5 }), "plan_unknown");
    assert.equal((await w.done("bo", answerWatchQuestion, stop(mine))).ended, true);
  },

  // canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
  // canon:m3nb22 — A count is a disclosure
  "a watched address says that a plan relies on it, and only to whoever may see that plan": async (state, env) => {
    const w = world(state, env);
    const of = plan(w, PLAN, { project: MINE });
    const watch = await addressWatched(w);
    const every = { which: "all", project: null, address: null, document: null, after: null, limit: 10 } as const;
    const told = async (who: Who) => [
      (await w.done(who, readWatch, { watch: watch.id })).reliedOn,
      ...(await w.done(who, watches, every)).items.map(({ reliedOn }) => reliedOn),
    ];
    assert.deepEqual(await told("ann"), [false, false]);
    const made = await link(w, "ann", watch);
    assert.deepEqual(
      [await told("ann"), await told("bo")],
      [
        [true, true],
        [false, false],
      ],
    );
    // Once its plan is closed it is relied on for as long as it was kept for.
    of.closed = at(START);
    assert.deepEqual(await told("ann"), [false, false]);
    await w.done("ann", answerWatchQuestion, keep(made));
    assert.deepEqual(await told("ann"), [true, true]);
    w.clock.advance(120 * DAY);
    assert.deepEqual(await told("ann"), [false, false]);
  },

  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  "the question goes to whoever linked the watch, then to the owners, then to the administrators": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.projects.set(TIPS, { ...(w.here.projects.get(TIPS) as never as object), owners: new Set(["cy"]) } as never);
    w.here.projects.get(TIPS)?.joined.add("dee").add("ann");
    const of = plan(w, PLAN);
    const watch = await follow(w);
    const made = await link(w, "bo", watch);
    of.closed = at(START);
    const isAsked = async (who: string) =>
      (await w.refused(who, answerWatchQuestion, keep(made, "not a day"))) === "day_refused";
    const whom = async () => {
      const asked: string[] = [];
      for (const who of ["ann", "bo", "cy", "dee"])
        if (w.here.members.get(who)?.active && (await isAsked(who))) asked.push(who);
      return asked;
    };
    assert.deepEqual(await whom(), ["bo"]);
    // Everybody who sees the link is told that somebody is asked.
    assert.notEqual((await only(w, "dee")).asked, null);
    w.here.projects.get(TIPS)?.joined.delete("bo");
    assert.deepEqual(await whom(), ["cy"]);
    w.here.projects.get(TIPS)?.joined.add("bo");
    w.here.members.set("bo", member({ active: false }));
    assert.deepEqual(await whom(), ["cy"]);
    w.here.members.set("cy", member({ active: false }));
    assert.deepEqual(await whom(), ["ann"]);
    // She administers, so she sees a project she takes no part in, and whoever sees the link is told that somebody is
    // asked; nobody left may see one that is hidden, and it waits.
    const tips = w.here.projects.get(TIPS);
    assert.ok(tips);
    tips.joined.delete("ann");
    assert.deepEqual([await whom(), (await only(w, "dee")).asked === null], [["ann"], false]);
    tips.hidden = true;
    assert.deepEqual([await whom(), (await only(w, "dee")).asked], [[], null]);
    // One that an administrator linked stays theirs once they have left the project, while they see it.
    tips.hidden = false;
    w.here.members.set("cy", member());
    tips.joined.add("ann");
    const other = plan(w, OTHER);
    const theirs = await link(w, "ann", await follow(w, "b"), OTHER);
    tips.joined.delete("ann");
    other.closed = at(START);
    const asked = (who: Who) => w.refused(who, answerWatchQuestion, keep(theirs, "not a day"));
    assert.deepEqual([await asked("ann"), await asked("cy")], ["day_refused", "not_asked"]);
  },

  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  "the question of a duty that rests on what its linker may see no longer goes on to who may": async (state, env) => {
    const w = world(state, env);
    const document = await bringLimited(w, TIPS, "The jury recommends that the minutes be published.\n", "bo");
    const cites = { document, extent: { kind: "document", ref: "document" } };
    const of = plan(w, PLAN, { project: null });
    const made = await link(w, "bo", await duty(w, { kind: "recommendation", cites, by: null }, "bo"));
    of.closed = at(START);
    const asked = (who: Who) => w.refused(who, answerWatchQuestion, keep(made, "not a day"));
    assert.deepEqual([await asked("bo"), await asked("ann")], ["day_refused", "not_asked"]);
    w.here.projects.get(TIPS)?.joined.delete("bo");
    assert.deepEqual([await asked("bo"), await asked("ann")], ["link_unknown", "day_refused"]);
  },

  "one answer settles every link of the watch whose question is due to the same member, and no other": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const closed: Plan[] = [plan(w, PLAN, { project: null }), plan(w, OTHER, { project: null })];
    closed.push(plan(w, THIRD, { project: null }));
    const watch = await follow(w);
    const mine = await link(w, "bo", watch);
    await link(w, "bo", watch, OTHER);
    await link(w, "cy", watch, THIRD);
    for (const one of closed) one.closed = at(START);
    await w.done("bo", answerWatchQuestion, keep(mine));
    assert.equal((await only(w, "bo", OTHER)).answer?.by, "bo");
    const theirs = await only(w, "cy", THIRD);
    assert.deepEqual([theirs.answer, theirs.reliedOn, theirs.until], [null, true, LAST_DAY]);
  },

  "stopping needs no capability, keeping does, and an answer the owner refuses changes nothing": async (state, env) => {
    const w = world(state, env);
    const of = plan(w, PLAN);
    const made = await link(w, "bo", await follow(w));
    of.closed = at(START);
    assert.equal(await w.refused("bo", answerWatchQuestion, keep(made, "2026-01-01")), "day_refused");
    w.here.members.set("bo", member({ contributes: false }));
    assert.equal(await w.refused("bo", answerWatchQuestion, keep(made)), "capability_missing");
    assert.notEqual((await only(w, "bo")).asked, null);
    const done = await w.done("bo", answerWatchQuestion, stop(made));
    assert.deepEqual([done.ended, done.answer?.answer], [true, "stop"]);
  },

  "an address is stopped or kept by its owner's own act": async (state, env) => {
    const w = world(state, env);
    const of = plan(w, PLAN);
    const watch = await addressWatched(w);
    const made = await link(w, "bo", watch);
    of.closed = at(START);
    assert.equal(await w.refused("bo", answerWatchQuestion, keep(made, "2026-01-01")), "day_refused");
    const kept = await w.done("bo", answerWatchQuestion, keep(made));
    assert.deepEqual([kept.until, kept.answer?.answer, kept.asked], [LAST_DAY, { keep: LAST_DAY }, null]);
    assert.equal((await w.done("ann", readWatch, { watch: watch.id })).until?.by, "bo");
  },

  // canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
  "an answer the program stopped in the midst of counts as given only where the owner acted": async (state, env) => {
    const w = world(state, env);
    const of = plan(w, PLAN);
    const others = plan(w, OTHER);
    w.questions.set(QUESTION, { member: "bo", until: null, ended: false, refuses: null, breaks: "before" });
    const question = w.questions.get(QUESTION);
    assert.ok(question);
    const asked = await link(w, "bo", { of: "question", id: QUESTION });
    const watch = await addressWatched(w);
    const address = await link(w, "bo", watch, OTHER);
    of.closed = at(START);
    others.closed = at(START);

    // Stopped before the owner acted: as never given, and once the claim has run out it is answered.
    await assert.rejects(w.ask("bo", answerWatchQuestion, keep(asked)));
    const now = await only(w, "bo");
    assert.deepEqual([now.answer, now.asked === null], [null, false]);
    assert.equal(await w.refused("bo", answerWatchQuestion, keep(asked)), "not_asked");
    w.clock.advance(3 * MINUTE);
    // Stopped after: given.
    question.breaks = "after";
    await assert.rejects(w.ask("bo", answerWatchQuestion, keep(asked)));
    const then = await only(w, "bo");
    assert.deepEqual([then.answer?.answer, then.asked], [{ keep: LAST_DAY }, null]);
    w.clock.advance(3 * MINUTE);
    assert.equal(await w.refused("bo", answerWatchQuestion, stop(asked)), "not_asked");

    // Of an address its own history tells: a day that another member set is not this one's answer; one of theirs is.
    w.here.breaks = true;
    await assert.rejects(w.ask("bo", answerWatchQuestion, keep(address)));
    w.here.breaks = false;
    assert.notEqual((await only(w, "bo", OTHER)).asked, null);
    await w.done("ann", setWatchEnd, { watch: watch.id, until: "2027-05-01" });
    assert.notEqual((await only(w, "bo", OTHER)).asked, null);
    await w.done("bo", setWatchEnd, { watch: watch.id, until: "2027-06-01" });
    await w.done("ann", setWatchEnd, { watch: watch.id, until: "2027-07-01" });
    const last = await only(w, "bo", OTHER);
    assert.deepEqual([last.answer?.by, last.asked, last.until], ["bo", null, "2027-07-01"]);
  },

  // canon:6qdt0r — Watch
  "a standing question is linked and answered by its own member, and its keeper's refusal is passed on": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const of = plan(w, PLAN);
    w.questions.set(QUESTION, { member: "bo", until: null, ended: false, refuses: "question_busy", breaks: null });
    const watch = { of: "question", id: QUESTION } as const;
    assert.equal(await w.refused("ann", linkWatch, { plan: PLAN, matters: null, watch }), "watch_unknown");
    const made = await link(w, "bo", watch);
    of.closed = at(START);
    assert.deepEqual(await linksOf(w, "ann"), []);
    assert.equal(await w.refused("bo", answerWatchQuestion, stop(made)), "question_busy");
    assert.notEqual((await only(w, "bo")).asked, null);
    (w.questions.get(QUESTION) as { refuses: string | null }).refuses = null;
    assert.equal((await w.done("bo", answerWatchQuestion, stop(made))).ended, true);
  },

  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "a link is answered once and never taken back meanwhile, whatever is asked of it at one time": async (state, env) => {
    const w = world(state, env);
    const of = plan(w, PLAN);
    const others = plan(w, OTHER);
    const third = plan(w, THIRD);
    const followed = await link(w, "bo", await follow(w));
    const owed = await link(w, "bo", await duty(w), OTHER);
    w.questions.set(QUESTION, { member: "bo", until: null, ended: false, refuses: null, breaks: null });
    const question = w.questions.get(QUESTION);
    assert.ok(question);
    const asked = await link(w, "bo", { of: "question", id: QUESTION }, THIRD);
    for (const one of [of, others, third]) one.closed = at(START);

    const twice = await Promise.all([
      w.refused("bo", answerWatchQuestion, keep(followed)),
      w.refused("bo", answerWatchQuestion, keep(followed)),
    ]);
    assert.deepEqual(twice.sort(), ["accepted", "not_asked"]);
    const both = await Promise.all([
      w.refused("bo", answerWatchQuestion, stop(owed)),
      w.refused("bo", unlinkWatch, { link: owed.link }),
    ]);
    assert.deepEqual(both, ["accepted", "link_answered"]);
    // While the owner of the watch carries the answer out.
    let unlinked = "";
    question.meanwhile = async () => {
      unlinked = await w.refused("bo", unlinkWatch, { link: asked.link });
    };
    const done = await w.done("bo", answerWatchQuestion, stop(asked));
    assert.deepEqual([unlinked, done.answer?.answer, done.ended], ["link_answered", "stop", true]);
  },

  "a duty stays the team's whatever a member answers, and ends as the obligation does": async (state, env) => {
    const w = world(state, env);
    const of = plan(w, PLAN);
    const watch = await duty(w);
    const made = await link(w, "bo", watch);
    of.closed = at(START);
    assert.equal(await w.refused("bo", answerWatchQuestion, keep(made, "2026-01-01")), "day_refused");
    const kept = await w.done("bo", answerWatchQuestion, keep(made));
    assert.deepEqual([kept.until, kept.ended, kept.asked], [LAST_DAY, false, null]);
    await w.done("ann", withdrawObligation, { obligation: watch.id, reason: "It was met another way." });
    assert.equal((await only(w, "bo")).ended, true);
  },

  // canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
  "nobody is asked about a policy's watch, which ends with the policy alone": async (state, env) => {
    const w = world(state, env);
    const of = plan(w, PLAN);
    const document = await capture(w, "https://board.example.gov/policy", "The board reads each letter aloud.\n");
    const passage = { document, extent: { kind: "document", ref: "document" } };
    const policy = await w.done("ann", declareNorm, {
      citation: "Policy 7 of the Selectboard",
      kind: "policy",
      issuer: { name: "Selectboard" },
      held: { state: "text", text: [passage] },
      copy: { declared: "undetermined", saysOfItself: [], currentThrough: null },
      period: { start: { stated: false }, end: { stated: false } },
      basis: null,
      supersedes: null,
      reason: "The board works by it.",
      inquiry: null,
      restrictedTo: null,
      detail: { family: null, forceSource: null, owner: null, target: null },
    });
    await w.pass(2 * DAY);
    const watches = await w.done("bo", policyWatches, { which: "all", policy: policy.id, after: null, limit: 1 });
    const made = await link(w, "bo", { of: "follow", id: watches.items[0]?.watch ?? "" });
    of.closed = at(START);
    assert.equal(await w.refused("bo", answerWatchQuestion, stop(made)), "not_asked");
    assert.deepEqual([(await only(w, "bo")).asked, await w.items("bo", WATCHES_PACKAGE)], [null, []]);
  },

  "a plan's watches are read a page at a time, the latest linked first": async (state, env) => {
    const w = world(state, env);
    plan(w, PLAN);
    const made: string[] = [];
    for (const name of ["a", "b", "c"]) made.unshift((await link(w, "ann", await follow(w, name))).link);
    const first = await w.done(aiIn(TIPS), planWatches, { plan: PLAN, after: null, limit: 2 });
    const second = await w.done("bo", planWatches, { plan: PLAN, after: first.next, limit: 2 });
    assert.deepEqual(
      [...first.items, ...second.items].map((one) => one.link),
      made,
    );
    assert.deepEqual([first.paused, second.next], [null, null]);
    assert.equal(
      await w.refused("bo", planWatches, { plan: PLAN, after: "0".repeat(28), limit: 2 }),
      "position_malformed",
    );
  },

  // canon:m3nb22 — A count is a disclosure
  "of links kept by their ids, a call is told those it may see, one taken back among them": async (state, env) => {
    const w = world(state, env);
    const of = plan(w, PLAN);
    const standing = await link(w, "ann", await follow(w, "a"));
    const back = await link(w, "ann", await follow(w, "b"));
    const hidden = await link(w, "ann", await follow(w, "hidden", MINE));
    const links = [back, hidden, standing].map((one) => one.link);
    of.closed = at(START);
    await w.done("ann", unlinkWatch, { link: back.link });
    assert.deepEqual(linksSeen(w.watches, await w.as("ann"), links), links);
    assert.deepEqual(linksSeen(w.watches, await w.as("bo"), links), [back.link, standing.link]);
  },
});
