import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { WorkRequest } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { contentsOf } from "@civicsmith/world/slice-content";
import {
  askedExpungedUnderHold,
  askedOfThing,
  expungeAskedWords,
  FEED_ITEMS,
  FEED_PACKAGE,
  forwardAsked,
  letGoAsked,
  markItemsDone,
  memberRoute,
  openItems,
  recentlyResolved,
  startAssistantOn,
  takeAsked,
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
/** What the others are told of work that nobody has taken: whose it is, and in which words. */
const toTake = async (w: FeedWorld, who: string) =>
  (await w.ofKind(who, FEED_ITEMS.workToTake)).map(({ class: of, summary, options }) => [
    ...[of, summary.code, summary.values.by, summary.values.words],
    options.map(({ op }) => op.name),
  ]);
const WAITS = ["status", "by_hypotheses", "bo", "Look at the pier's lease", ["take_asked"]];
/** Ann owns that project, and bo and dee have joined it; cy hasn't. */
function shared(state: DurableObjectState, env: Parameters<typeof world>[1]): FeedWorld {
  const w = world(state, env);
  w.here.projects.get(TIPS)?.joined.add("dee");
  w.said.questions.set(PIER, { title: "Who let the pier?" });
  return w;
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
  // canon:8q441g — Work a member asks for stands in the queue of whoever has it until they mark it done
  "the members of a project are told of what one asked, and the first who takes it has it until they let it go, pass it on or can act on it no more":
    async (state, env) => {
      const w = shared(state, env);
      const item = await ask(w, "bo", [PIER, TIPS]);
      const page = async (who: string) =>
        (await w.done(who, askedOfThing, { of: { kind: "question", id: PIER } })).asked.map((one) => [
          ...[one.item, one.by, one.taken, one.with],
          (["mayTake", "mayStart", "mayPassOn", "mayLetGo"] as const).filter((may) => one[may]),
        ]);
      for (const who of ["ann", "dee"]) assert.deepEqual([await toTake(w, who), await queue(w, who)], [[WAITS], []]);
      assert.deepEqual([await queue(w, "bo"), await toTake(w, "bo"), await toTake(w, "cy")], [[item], [], []]);
      assert.deepEqual(await page("ann"), [[item, "bo", false, "bo", ["mayTake"]]]);
      const [untaken] = await w.done("ann", markItemsDone, { items: [item] });
      assert.equal(untaken?.outcome.ok === false && untaken.outcome.code, "item_anothers");

      // Two press at once: one has it, and it leaves everybody else's list.
      const pressed = await Promise.all(["ann", "dee"].map((who) => w.ask(who, takeAsked, { item })));
      assert.deepEqual(
        pressed.map((one) => (one.ok ? "taken" : one.code)),
        ["taken", "asked_taken"],
      );
      assert.deepEqual([await queue(w, "ann"), await queue(w, "bo"), await toTake(w, "dee")], [[item], [], []]);
      assert.deepEqual(await page("bo"), [[item, "bo", true, "ann", []]]);
      assert.deepEqual((await page("ann"))[0]?.[4], ["mayPassOn", "mayLetGo"]);
      // It is met on the page of each thing it names.
      const named = await w.done("dee", askedOfThing, { of: { kind: "project", id: TIPS } });
      assert.deepEqual(
        named.asked.map((one) => one.item),
        [item],
      );
      assert.equal(await w.refused("bo", letGoAsked, { item }), "asked_taken");
      const [others] = await w.done("bo", markItemsDone, { items: [item] });
      assert.equal(others?.outcome.ok === false && others.outcome.code, "item_anothers");

      await w.done("ann", letGoAsked, { item });
      assert.deepEqual([await queue(w, "bo"), await toTake(w, "ann")], [[item], [WAITS]]);
      await w.done("bo", forwardAsked, { item, to: "dee" });
      const [passed] = await w.ofKind("dee", FEED_ITEMS.workAsked);
      assert.deepEqual([passed?.detail.code, passed?.detail.values.from], ["passed_on", "bo"]);

      // She may no longer see one thing it names, then leaves: it is whoever asked's again, and others may take it.
      w.said.questions.set(PIER, { title: "Who let the pier?", seenBy: ["ann", "bo"] });
      assert.deepEqual([await queue(w, "dee"), await queue(w, "bo"), await toTake(w, "ann")], [[], [item], [WAITS]]);
      w.said.questions.set(PIER, { title: "Who let the pier?" });
      assert.deepEqual([await queue(w, "dee"), await queue(w, "bo")], [[item], []]);
      w.here.members.set("dee", { ...(w.here.members.get("dee") ?? assert.fail()), active: false });
      assert.deepEqual([await queue(w, "bo"), await toTake(w, "ann")], [[item], [WAITS]]);

      // Whoever starts the assistant on it has taken it, and keeps it while the assistant has it.
      w.said.assists = true;
      w.said.refusing = "project_kept_away";
      assert.equal(await w.refused("bo", startAssistantOn, { item }), "project_kept_away");
      assert.deepEqual(await toTake(w, "ann"), [WAITS]);
      w.said.refusing = null;
      await w.done("bo", startAssistantOn, { item });
      assert.deepEqual(await toTake(w, "ann"), []);
      assert.equal(await w.refused("bo", forwardAsked, { item, to: "ann" }), "asked_with_assistant");
      const run = "the run";
      w.said.runs.set(item.slice("feed-10:".length), { run, stands: "ended", says: "run_nothing", proposed: 0 });
      await w.done("bo", forwardAsked, { item, to: "ann" });

      await w.done("ann", startAssistantOn, { item });

      // Whoever has it marks it done, and whoever asked is told who did. What was asked is its asker's to remove.
      await w.done("ann", markItemsDone, { items: [item] });
      const [lately] = (await w.done("bo", recentlyResolved, {})).resolved;
      assert.deepEqual([lately?.item, lately?.by], [item, "ann"]);
      assert.equal(await w.refused("bo", takeBackDone, { item }), "item_anothers");
      const ground = { ground: "unlawful_to_hold" } as const;
      assert.equal(await w.refused("ann", expungeAskedWords, { item, ground }), "asked_unknown");
      assert.deepEqual((await w.done("bo", expungeAskedWords, { item, ground })).others, ["ann"]);
      assert.deepEqual(w.keeps(FEED_PACKAGE, "Look at the pier's lease"), []);
    },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "nobody is reached who may not see all that a request names, nor by a hidden project that its asker knows nothing of":
    async (state, env) => {
      const w = shared(state, env);
      w.said.questions.set(PIER, { title: "Who let the pier?", seenBy: ["ann", "bo", "cy"] });
      const item = await ask(w, "bo", [PIER, TIPS]);
      const of = { kind: "question", id: PIER };
      assert.deepEqual(await toTake(w, "ann"), [WAITS]);
      for (const who of ["dee", "cy"]) {
        assert.deepEqual(await toTake(w, who), [], who);
        assert.equal((await w.done(who, openItems, {})).count, 0);
        assert.deepEqual((await w.done(who, askedOfThing, { of })).asked, []);
        assert.equal(await w.refused(who, takeAsked, { item }), "asked_unknown");
        assert.equal(await w.refused("bo", forwardAsked, { item, to: who }), "asked_recipient_unfit");
      }
      await w.done("bo", markItemsDone, { items: [item] });

      // A project that draws on the question asked about, and that bo never joined.
      w.said.drawing = [DUES];
      const dues = w.here.projects.get(DUES) ?? assert.fail();
      dues.hidden = true;
      const other = await ask(w, "bo", [PIER]);
      assert.deepEqual(await toTake(w, "cy"), []);
      assert.equal(await w.refused("bo", forwardAsked, { item: other, to: "cy" }), "asked_not_shared");
      dues.hidden = false;
      assert.deepEqual(await toTake(w, "cy"), [WAITS]);

      // Of a hidden one that bo is in and dee isn't, dee is told nothing, not even that somebody has it, and an id that
      // names nothing is refused no otherwise.
      w.said.questions.set(PIER, { title: "Who let the pier?" });
      dues.hidden = true;
      dues.joined.add("bo");
      w.said.drawing = [TIPS, DUES];
      assert.deepEqual(await toTake(w, "dee"), [WAITS]);
      await w.done("cy", takeAsked, { item: other });
      assert.equal((await w.done("bo", askedOfThing, { of })).asked[0]?.with, "cy");
      assert.deepEqual([await toTake(w, "dee"), (await w.done("dee", askedOfThing, { of })).asked], [[], []]);
      const none = "feed-10:no-such-request";
      for (const one of [other, none]) assert.equal(await w.refused("dee", takeAsked, { item: one }), "asked_unknown");

      // Once bo has left that one, nothing goes by it any more, and once it is done it is told to nobody else.
      dues.joined.delete("bo");
      w.said.left.add(`bo ${DUES}`);
      assert.deepEqual([await queue(w, "cy"), await queue(w, "bo"), await toTake(w, "dee")], [[], [other], [WAITS]]);
      w.said.drawing = [DUES];
      assert.deepEqual([await queue(w, "cy"), await queue(w, "bo")], [[], [other]]);
      // What cy did while bo was in it names cy to him no more once he isn't.
      dues.joined.add("bo");
      w.said.assists = true;
      await w.done("cy", startAssistantOn, { item: other });
      await w.done("cy", markItemsDone, { items: [other] });
      const lately = async () => (await w.done("bo", recentlyResolved, {})).resolved.map(({ by }) => by);
      assert.deepEqual(await lately(), ["cy", "bo"]);
      dues.joined.delete("bo");
      assert.deepEqual(await lately(), ["bo"]);
      assert.equal(await w.refused("dee", takeAsked, { item: other }), "asked_unknown");
      // Nor does removing its words tell him that cy's run holds a copy.
      const ground = { ground: "unlawful_to_hold" } as const;
      assert.deepEqual((await w.done("bo", expungeAskedWords, { item: other, ground })).others, []);
    },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "what stays with its asker reaches nobody, and what concerns no project is told to others only on the page of what it is about":
    async (state, env) => {
      const w = shared(state, env);
      const of = { kind: "question", id: PIER };
      const page = async (who: string) => (await w.done(who, askedOfThing, { of })).asked;
      w.said.alone = true;
      const item = await ask(w, "bo", [PIER, TIPS]);
      assert.deepEqual([await queue(w, "bo"), await toTake(w, "ann"), await page("ann")], [[item], [], []]);
      assert.equal((await page("bo")).length, 1);
      assert.equal(await w.refused("ann", takeAsked, { item }), "asked_unknown");
      assert.equal(await w.refused("bo", forwardAsked, { item, to: "ann" }), "asked_not_shared");
      await w.done("bo", markItemsDone, { items: [item] });

      w.said.alone = false;
      const other = await ask(w, "bo", [PIER]);
      assert.deepEqual([await queue(w, "bo"), await toTake(w, "ann")], [[other], []]);
      assert.deepEqual(
        (await page("ann")).map((one) => [one.item, one.with, one.mayTake]),
        [[other, "bo", false]],
      );
      assert.equal(await w.refused("ann", takeAsked, { item: other }), "asked_not_shared");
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
    // It may be given again, and what the last run proposed is told until the assistant takes it.
    assert.deepEqual(await shown(), ["run_finished", ["start_assistant_on"]]);
    w.said.refusing = "project_kept_away";
    assert.equal(await press(), "project_kept_away");
    assert.deepEqual(await shown(), ["run_finished", ["start_assistant_on"]]);
    w.said.refusing = null;
    await w.done("bo", startAssistantOn, { item });
    assert.equal(w.said.given.length, 4);
    w.said.runs.set(request, { run, stands: "ended", says: "run_nothing", proposed: 0 });
    assert.deepEqual(await shown(), ["run_nothing", ["start_assistant_on"]]);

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
