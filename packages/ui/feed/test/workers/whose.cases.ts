// One request is the same member's to everybody who is told of it.
import assert from "node:assert/strict";
import type { WorkRequest } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, value } from "@civicsmith/world";
import {
  askedOfThing,
  askerOf,
  expungeAskedWords,
  FEED_ITEMS,
  letGoAsked,
  memberRoute,
  takeAsked,
} from "../../contract.ts";
import { type FeedWorld, world } from "./world.ts";

const PIER = "INQ-1";
const ID = "work-1";
/** What an item says of whose it is, and what it offers. */
const told = async (w: FeedWorld, who: string, kind: "workAsked" | "workToTake") =>
  (await w.ofKind(who, FEED_ITEMS[kind])).map(({ addressed, whose, options }) => [
    addressed,
    whose,
    options.map(({ op }) => op.name),
  ]);

export const Cases = casesObject({
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "what one asked is theirs to them and to the others, until somebody takes it or they keep it for themselves": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.said.questions.set(PIER, { title: "Who let the pier?" });
    const feed = w.said.handle ?? assert.fail("the feed has not started");
    const route = memberRoute(feed);
    const ask = { of: [PIER, TIPS], words: "Look at the pier's lease" };
    const request = { id: ID, kind: "hypotheses", receiver: "propose_hypothesis", ask, subject: null };
    value(await route.take(await w.as("bo"), request as never as WorkRequest));
    const item = `feed-10:${ID}`;
    const asker = [{ to: "member", member: "bo" }];
    assert.deepEqual(await told(w, "bo", "workAsked"), [[asker, "mine", ["take_asked", "forward_asked"]]]);
    assert.deepEqual(await told(w, "ann", "workToTake"), [[asker, null, ["take_asked"]]]);
    const page = async (who: string) => {
      const { asked } = await w.done(who, askedOfThing, { of: { kind: "question", id: PIER } });
      return asked.map(({ with: has, taken, mayTake }) => [has, taken, mayTake]);
    };
    assert.deepEqual([await page("bo"), await page("ann")], [[["bo", false, true]], [["bo", false, true]]]);

    await w.done("ann", takeAsked, { item });
    const taker = [{ to: "member", member: "ann" }];
    assert.deepEqual(await told(w, "ann", "workAsked"), [[taker, "mine", ["forward_asked", "let_go_asked"]]]);
    assert.deepEqual([await told(w, "bo", "workAsked"), await told(w, "bo", "workToTake")], [[], []]);
    // Whoever has it, who asked stays told as it was.
    assert.deepEqual([askerOf(feed, ID), askerOf(feed, "work-2")], ["bo", null]);
    await w.done("ann", letGoAsked, { item });
    assert.deepEqual(await told(w, "ann", "workToTake"), [[asker, null, ["take_asked"]]]);

    // Kept by whoever asked, it is offered to nobody else.
    await w.done("bo", takeAsked, { item });
    assert.deepEqual(await told(w, "ann", "workToTake"), []);
    assert.deepEqual(await told(w, "bo", "workAsked"), [[asker, "mine", ["forward_asked", "let_go_asked"]]]);
    await w.done("bo", letGoAsked, { item });

    // Its words removed for good, nobody is told of it, and who asked is known yet for what came of it.
    const other = { ...request, id: "work-3", ask: { of: [PIER], words: "Look at the lease again" } };
    value(await route.take(await w.as("bo"), other as never as WorkRequest));
    await w.done("bo", expungeAskedWords, { item: "feed-10:work-3", ground: { ground: "confidential" } });
    assert.equal((await told(w, "bo", "workAsked")).length, 1);
    assert.equal(askerOf(feed, "work-3"), "bo");

    // With whoever asked gone it is nobody's, and that is said.
    w.here.members.set("bo", { ...(w.here.members.get("bo") ?? assert.fail()), active: false });
    assert.deepEqual(await told(w, "ann", "workToTake"), [["all_who_see", null, ["take_asked"]]]);
  },
});
