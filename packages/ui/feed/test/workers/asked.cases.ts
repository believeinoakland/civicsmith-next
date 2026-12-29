import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { WorkRequest } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { contentsOf } from "@civicsmith/world/slice-content";
import {
  askedExpungedUnderHold,
  expungeAskedWords,
  FEED_ITEMS,
  FEED_PACKAGE,
  markItemsDone,
  memberRoute,
  openItems,
  recentlyResolved,
  startAssistantOn,
  takeBackDone,
} from "../../contract.ts";
import { type FeedWorld, keys, world } from "./world.ts";

const PIER = "INQ-1";
let drawn = 0;
/** Has a member ask for work on some things, as `kernel/work` hands it to the member's route: its item's id, or why not. */
async function ask(
  w: FeedWorld,
  who: string,
  of: readonly string[],
  words = "Look at the pier's lease",
): Promise<string> {
  const ctx = await w.as(who);
  drawn += 1;
  const request = { id: `work-${drawn}`, kind: "hypotheses", receiver: "propose_hypothesis", ask: { of, words } };
  const route = memberRoute(w.said.handle ?? assert.fail("the feed has not started"));
  const taken = await route.take(ctx, { ...request, subject: null } as never as WorkRequest);
  return taken.ok ? `feed-10:${request.id}` : String(taken.code);
}
const queue = async (w: FeedWorld, who: string) => (await w.ofKind(who, FEED_ITEMS.workAsked)).map(({ id }) => id);

export const Cases = casesObject({
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  // canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
  "work asked for stands in the asker's own queue until they mark it done, and comes back when that is taken back":
    async (state, env) => {
      const w = world(state, env);
      w.said.questions.set(PIER, { title: "Who let the pier?" });
      const item = await ask(w, "bo", [PIER]);
      const [shown] = await w.ofKind("bo", FEED_ITEMS.workAsked);
      assert.deepEqual(
        [shown?.id, shown?.class, shown?.whose, shown?.subject.title, shown?.summary.values],
        [item, "to_do", "mine", "Who let the pier?", { words: "Look at the pier's lease" }],
      );
      // Nobody else is told of it, an administrator included.
      for (const who of ["ann", "cy"]) assert.deepEqual(await queue(w, who), [], who);

      assert.equal(await ask(w, "bo", [PIER]), "asked_already");
      assert.match(await ask(w, "cy", [PIER]), /^feed-10:/);
      const other = await ask(w, "bo", [PIER], "Look at its owner");
      w.said.over = "question_divided";
      const [stuck] = await w.ofKind("bo", FEED_ITEMS.workAsked);
      assert.equal(stuck?.detail.code, "question_divided");
      w.said.over = null;

      const [ended] = await w.done("bo", markItemsDone, { items: [item] });
      assert.equal(ended?.outcome.ok, true);
      assert.deepEqual(await queue(w, "bo"), [other]);
      const lately = async () => (await w.done("bo", recentlyResolved, {})).resolved.map((one) => one.item);
      assert.deepEqual(await lately(), [item]);
      await w.done("bo", takeBackDone, { item });
      assert.deepEqual(new Set(await queue(w, "bo")), new Set([item, other]));

      // Done, the same may be asked anew; and what was done too long ago is brought back no more.
      await w.done("bo", markItemsDone, { items: [item] });
      const again = await ask(w, "bo", [PIER]);
      assert.deepEqual(new Set(await queue(w, "bo")), new Set([again, other]));
      await w.pass(15 * DAY);
      assert.equal(await w.refused("bo", takeBackDone, { item }), "item_unknown");
      // Its words can still be taken out for good.
      const gone = await w.done("bo", expungeAskedWords, { item, ground: { ground: "confidential" } });
      assert.equal(gone.item, item);
    },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  // canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
  "a request is given to the assistant by its own member, once, and the item says how that stands": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.said.questions.set(PIER, { title: "Who let the pier?" });
    const item = await ask(w, "bo", [PIER]);
    const request = item.slice("feed-10:".length);
    const shown = async () => {
      const [one] = await w.ofKind("bo", FEED_ITEMS.workAsked);
      return one === undefined ? null : [one.detail.code, one.options.map(({ op }) => op.name)];
    };
    const offered = ["hypotheses", ["start_assistant_on"]];
    const press = (who = "bo") => w.refused(who, startAssistantOn, { item });

    assert.deepEqual(await shown(), ["hypotheses", []]);
    assert.equal(await press(), "not_for_assistant");
    w.said.assists = true;
    assert.deepEqual(await shown(), offered);
    assert.equal(await press("ann"), "asked_unknown");
    w.said.over = "file_waits";
    assert.deepEqual(await shown(), ["file_waits", []]);
    assert.equal(await press(), "asked_over");
    w.said.over = null;
    w.said.questions.set(PIER, { title: "Who let the pier?", seenBy: ["ann"] });
    assert.equal(await press(), "asked_unknown");
    w.said.questions.set(PIER, { title: "Who let the pier?" });
    assert.equal(w.said.given.length, 0);

    // Refused, it is as it was.
    w.said.refusing = "project_kept_away";
    assert.equal(await press(), "project_kept_away");
    assert.deepEqual(await shown(), offered);
    w.said.refusing = null;

    await w.done("bo", startAssistantOn, { item });
    await w.done("bo", startAssistantOn, { item });
    assert.deepEqual(
      w.said.given.map((one) => [one.id, one.kind, one.receiver, one.ask, one.subject]),
      [0, 1].map(() => [
        request,
        "hypotheses",
        "propose_hypothesis",
        { of: [PIER], words: "Look at the pier's lease" },
        null,
      ]),
    );
    assert.deepEqual(await shown(), ["run_estimate", []]);
    const run = "the run";
    w.said.runs.set(request, { run, stands: "works", says: null });
    assert.equal(await shown(), null);
    assert.equal((await w.done("bo", openItems, {})).count, 0);
    w.said.runs.set(request, { run, stands: "ended", says: "run_finished", proposed: 3 });
    assert.deepEqual(await shown(), ["run_finished", []]);
    assert.equal(await press(), "asked_run_ended");

    // Its end leaves it open: the member marks it done.
    assert.equal((await w.done("bo", markItemsDone, { items: [item] }))[0]?.outcome.ok, true);
    assert.equal(await shown(), null);
    assert.equal(await press(), "asked_unknown");
    const gone = await w.done("bo", expungeAskedWords, { item, ground: { ground: "unlawful_to_hold" } });
    assert.equal(gone.run, run);
  },

  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "one thing out of sight hides all of a request, and a purge of one thing leaves no word of it once no hold stands":
    async (state, env) => {
      const w = world(state, env);
      w.said.questions.set(PIER, { title: "Who let the pier?" });
      const { document } = await bring(w, "The lease of the pier.\n");
      const item = await ask(w, "bo", [PIER, document], "Read the kept words");
      w.said.questions.set(PIER, { title: "Who let the pier?", seenBy: ["ann"] });
      assert.deepEqual(await queue(w, "bo"), []);
      assert.equal(await ask(w, "bo", [PIER, document], "Another"), "asked_unknown");
      assert.equal((await w.done("bo", markItemsDone, { items: [item] }))[0]?.outcome.ok, false);
      w.said.questions.set(PIER, { title: "Who let the pier?" });
      assert.deepEqual(await queue(w, "bo"), [item]);

      // A hold on something else stands: what is left waits for it, unread.
      w.here.hold = "PROJ-9";
      await w.purge(document);
      assert.deepEqual(await queue(w, "bo"), []);
      assert.equal(w.keeps(FEED_PACKAGE, "Read the kept words").length, 1);
      w.here.hold = false;
      await w.pass(2 * DAY);
      assert.deepEqual(w.keeps(FEED_PACKAGE, "Read the kept words"), []);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a request goes with a document that is expunged, and a member's words go by an act of their own": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    // Each keeps something of a document, and says how it forgets one.
    for (const begin of [safetyOf, contentsOf]) begin(w);
    w.said.questions.set(PIER, { title: "Who let the pier?" });
    const { document } = await bring(w, "The dues of the pier.\n");
    await ask(w, "bo", [PIER, document], "About the dues");
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
    assert.deepEqual(await queue(w, "bo"), []);
    await w.settle();
    assert.deepEqual(w.keeps(FEED_PACKAGE, "About the dues"), []);

    const item = await ask(w, "bo", [PIER], "Her address is on it");
    const confidential = { item, ground: { ground: "confidential" } } as const;
    assert.equal(await w.refused("cy", expungeAskedWords, confidential), "asked_unknown");
    w.here.hold = true;
    assert.equal(await w.refused("bo", expungeAskedWords, confidential), "hold_in_place");
    await w.done("bo", expungeAskedWords, { item, ground });
    assert.deepEqual(keys(await w.feed("bo")), []);
    assert.deepEqual(w.keeps(FEED_PACKAGE, "Her address is on it"), []);
    const { expunged } = askedExpungedUnderHold(w.said.handle ?? assert.fail(), null, 10);
    assert.deepEqual(
      expunged.map(({ ground, by, hold }) => [ground, by, hold]),
      [["unlawful_to_hold", "bo", "in_place"]],
    );
  },
});
