// Who is told that a finding is to be looked at again: in the lists, in each member's queue, and in the feed.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { withdrawLeg } from "@civicsmith/slice-citing";
import { reopenQuestion, setQuestionAside } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { published } from "@civicsmith/world-docket/cases";
import { causesOn, reachedFrom, reevaluations } from "../../contract.ts";
import { value } from "./callers.ts";
import { asked, concluded, fed, items, looksAgain, onDocument, onQuestion, rest, seenOf } from "./support.ts";
import { DUES, MINE, TIPS, type World, world } from "./world.ts";

const PAGE = { project: null, after: null, limit: 10 };
const listed = async (
  w: World,
  who: "ann" | "bo" | "cy" | "team",
  given: Partial<typeof PAGE | { project: string }> = {},
) => {
  const page = await w.done(who, reevaluations, { ...PAGE, ...given });
  return { ...page, questions: page.items.map(({ question }) => question as string) };
};
const setAside = async (w: World, question: string) => {
  const reason = "Nobody has the minutes.";
  await w.done("ann", setQuestionAside, { question, seen: await seenOf(w, question), to: "deferred", reason });
  await w.settle();
};

export const Cases = casesObject({
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  // canon:rmtb4v — Silence is earned, and only a member re-points a reference
  // canon:yhdy2t — One check across many instances is one item with many instances
  // canon:92rbqw — A flag older than the policy age is a surfaced finding
  "a finding is told to who concluded it and who follows it, once for all its causes, until somebody looks": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("It was signed.\n");
    const [one, two] = [await asked(w, "Was it signed?"), await asked(w, "Was it voted on?")];
    for (const beneath of [one, two]) await rest(w, beneath, onDocument(document), { letter: "D" });
    const finding = await asked(w, "Did the Board keep its own rules?");
    for (const beneath of [one, two]) await rest(w, finding, onQuestion(beneath));
    await concluded(w, finding, "The Board let the pier with no vote");
    // Nothing was looked at yet, and the list says so.
    assert.equal((await listed(w, "ann")).asOf, null);
    await w.settle();
    const quiet = await listed(w, "ann");
    assert.deepEqual([quiet.questions, quiet.next, typeof quiet.asOf], [[], null, "string"]);
    assert.deepEqual(await items(w, "ann"), []);
    const from = fed(w).next;

    await setAside(w, one);
    await setAside(w, two);
    assert.deepEqual((await listed(w, "bo")).questions, [finding]);
    const item = { kind: "finding_moved", question: finding, says: "set_aside", causes: 2 };
    assert.deepEqual(await items(w, "ann"), [item]);
    // Bo sees the question, and is told of it once a project of his draws on it.
    assert.deepEqual(await items(w, "bo"), []);
    await w.draw(TIPS, finding);
    assert.deepEqual(await items(w, "bo"), [item]);
    assert.deepEqual((await listed(w, "bo", { project: TIPS })).questions, [finding]);
    assert.deepEqual((await listed(w, "cy", { project: DUES })).questions, []);
    assert.equal(await w.refused("bo", reevaluations, { ...PAGE, project: MINE }), "project_absent");
    // canon:f0w48t — A non-participant asking about a discoverable project is told only that
    assert.equal(await w.refused("bo", reevaluations, { ...PAGE, project: DUES }), "not_a_participant");
    // Once whoever concluded it has left, everybody who sees it is told.
    w.here.left.add("ann");
    assert.deepEqual(await items(w, "dee"), [item]);
    w.here.left.delete("ann");
    assert.deepEqual(await items(w, "dee"), []);
    const told = fed(w, from);
    assert.deepEqual(
      told.changes.map(({ did, question, by }) => [did, question, by]),
      [
        ["finding_moved", finding, null],
        ["finding_moved", finding, null],
      ],
    );

    await w.pass(31 * DAY);
    assert.deepEqual(await items(w, "ann"), [{ ...item, says: "nobody_looked" }]);
    // The look that comes round each day tells nothing twice.
    assert.deepEqual(fed(w, told.next).changes, []);
    await looksAgain(w, finding, "Neither matters.");
    assert.deepEqual([await items(w, "ann"), (await listed(w, "ann")).questions], [[], []]);
    assert.deepEqual(
      fed(w, told.next).changes.map(({ did, by }) => [did, by]),
      [["reevaluated", "ann"]],
    );
  },

  "the list is told a page at a time, each finding once, the newest move first": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("It was signed.\n");
    const finding = async (words: string) => {
      const beneath = await asked(w, `Is it known: ${words}`);
      await rest(w, beneath, onDocument(document), { letter: "D" });
      const question = await asked(w, words);
      await rest(w, question, onQuestion(beneath));
      await concluded(w, question, words);
      return { beneath, question };
    };
    const [first, second, weaker] = [await finding("one"), await finding("two"), await finding("three")];
    await w.settle();
    const all = async () => {
      const shown: string[] = [];
      let after: string | null = null;
      do {
        const page: Awaited<ReturnType<typeof listed>> = await listed(w, "ann", { after, limit: 1 } as never);
        shown.push(...page.questions);
        after = page.next;
      } while (after !== null);
      assert.deepEqual((await listed(w, "ann")).questions, shown);
      return shown;
    };
    for (const { beneath } of [first, second]) {
      w.clock.advance(DAY / 24);
      await setAside(w, beneath);
    }
    const [leg] = (await w.done("ann", readQuestion, { question: weaker.beneath })).basis.legs;
    await w.done("ann", withdrawLeg, { question: weaker.beneath, leg: leg?.leg ?? "", reason: "Another lease." });
    await w.settle();
    // What has no date comes before all that has one.
    const order = [weaker.question, second.question, first.question];
    assert.deepEqual(await all(), order);
    w.clock.advance(DAY / 24);
    const again = { question: first.beneath, seen: await seenOf(w, first.beneath), reason: "Found.", acknowledged: [] };
    await w.done("ann", reopenQuestion, again);
    await w.settle();
    const moved = [weaker.question, first.question, second.question];
    assert.deepEqual(await all(), moved);
  },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "what one thing reaches is told, question by question, and to each as far as they may see": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read("It was signed.\n");
    const beneath = await asked(w, "Was it signed?");
    await rest(w, beneath, onDocument(document), { letter: "D" });
    const open = await asked(w, "Did the Board keep its own rules?");
    const own = await asked(w, "Who gained by it?", "ann", MINE);
    for (const question of [open, own]) await rest(w, question, onQuestion(beneath));
    const other = await w.read("No vote was held.\n");
    await rest(w, open, onDocument(other), { letter: "D" });
    await setAside(w, beneath);
    await w.hold("No vote was held.\n");
    const reached = async (who: "ann" | "bo", target: string, limit = 10, after: string | null = null) => {
      const { items, next } = await w.done(who, reachedFrom, { target, after, limit });
      return { all: items.map(({ question, causes }) => [question, ...causes.map(({ why }) => why)]), next };
    };
    assert.deepEqual((await reached("bo", beneath)).all, [[open, "set_aside"]]);
    assert.deepEqual((await reached("bo", other)).all, [[open, "out_of_use"]]);
    const both = [open, own].sort().map((question) => [question, "set_aside"]);
    const first = await reached("ann", beneath, 1);
    const second = await reached("ann", beneath, 1, first.next);
    assert.deepEqual([...first.all, ...second.all, second.next], [...both, null]);
    assert.deepEqual((await reached("ann", "a-thing-nobody-holds")).all, []);
  },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  "a published finding is told to the owners of the project that published it, and by its version": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { finding } = await published(w as never);
    await w.settle();
    const weaker = { question: finding.question, says: "weakened", causes: 2 };
    assert.deepEqual(await items(w, "bo"), [{ kind: "published_moved", ...weaker }]);
    assert.deepEqual(await items(w, "ann"), [{ kind: "finding_moved", ...weaker }]);
    assert.deepEqual(await items(w, "cy"), []);
    const on = async (version: string | null) =>
      value(await causesOn(w.reevaluating, await w.as("ann"), finding.question as never, version)).causes.length;
    assert.deepEqual([await on("first"), await on(null)], [2, 0]);
  },
});
