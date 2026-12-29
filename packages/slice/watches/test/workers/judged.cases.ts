import assert from "node:assert/strict";
import { expungeDocument, handOver, openToTeam } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { type LimitedLook, limitedBearings, limitedLook, setLimitedLooks, WATCHES_PACKAGE } from "../../contract.ts";
import {
  actor,
  bringLimited,
  DAY,
  DUES,
  entity,
  HOUR,
  id,
  MINE,
  project,
  TIPS,
  type Who,
  type World,
  world,
} from "./world.ts";

const NAMED = "INQ-2026-aaaaaaaaaaaaaaaa";
const BORNE = "INQ-2026-bbbbbbbbbbbbbbbb";
const LEFT = "INQ-2026-cccccccccccccccc";
const CITED = "INQ-2026-dddddddddddddddd";
const PARKS = id("PROJ-2026-dddddddddddddddd");
const WHY = "It says who was paid.";
const PASSAGE = "Acme was paid";
/** Six pages, so two askings of five pages and of one. */
const PAGES = ["one", "two", `three: ${PASSAGE} twice`, "four", "five", "six"];
const FROM = PAGES[2]?.indexOf(PASSAGE) ?? 0;

const told = async (w: World, who: Who) =>
  (await w.items(who, WATCHES_PACKAGE))
    .filter(({ kind }) => kind.name === "limited_bears")
    .map(({ subject, detail }) => [subject.id, detail.code]);
const ask = (w: World, question: string, about: readonly string[], more: object = {}) =>
  w.asked.set(question, {
    words: `Question ${question.at(-1)}?`,
    state: "open",
    about,
    cites: [],
    draws: [DUES],
    ...more,
  });
type Bears = { readonly unit: number; readonly from: number; readonly to: number; readonly why: string | null };
const YES: Bears = { unit: 2, from: FROM, to: FROM + PASSAGE.length, why: WHY };
/** What the AI says of each question it is asked: a yes where it reads the unit with the passage, a no, or nothing. */
const says = (w: World, of: Readonly<Record<string, "yes" | "no" | "nothing">>) => {
  w.ai.answers = async ({ questions, units }) => ({
    ok: true,
    value: {
      ...{ model: "an-ai", version: "1" },
      judged: questions.flatMap((question) => {
        const said = of[question] ?? "nothing";
        return said === "nothing" ? [] : [{ question, bears: said === "yes" && units.includes(YES.unit) ? YES : null }];
      }),
    },
  });
};
const lookOf = async (w: World, document: Id<string>, who = "bo"): Promise<LimitedLook | null> =>
  w.done(who, limitedLook, { document });
const listed = async (w: World, document: Id<string>) => {
  const look = await lookOf(w, document);
  return look?.read == null
    ? look?.looks
    : [look.bears.map(({ question }) => question), look.not.map(({ question, named }) => [question, named])];
};
/** A world in which an AI is tested and bo holds a document of six pages that names the clerk. */
const begun = async (state: DurableObjectState, env: Parameters<typeof world>[1]) => {
  const w = world(state, env);
  w.ai.tested = true;
  const clerk = await entity(w, "office", "City Clerk");
  const document = await bringLimited(w, TIPS, "A paper.\n", "bo");
  w.names.set(document, [{ entity: clerk, name: "City Clerk" }]);
  w.ai.texts.set(document, PAGES);
  return { w, clerk, document };
};
const nextDay = async (w: World, days = 1) => {
  w.clock.advance(days * DAY);
  await w.settle();
};
const NAMES_DECIDE = [[NAMED, "named_there"]];

export const Cases = casesObject({
  // canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
  // canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
  // canon:m3nb22 — A count is a disclosure
  "what an AI judged stands in place of the names, what it didn't judge is no no, and its holder alone learns of any of it":
    async (state, env) => {
      const { w, clerk, document } = await begun(state, env);
      w.here.projects.set(MINE, project(["ann"], ["bo"], { hidden: true }));
      w.here.projects.set(PARKS, project(["cy"], []));
      w.ai.noAi.add(PARKS);
      ask(w, NAMED, [clerk]);
      ask(w, BORNE, []);
      ask(w, LEFT, [clerk], { draws: [DUES, MINE] });
      ask(w, CITED, [clerk], { cites: [document] });
      // None of these is read beside it: one of a hidden project, one that a project without AI asks, one concluded, and
      // one that only a project asks which has the document.
      ask(w, "INQ-2026-eeeeeeeeeeeeeeee", [], { draws: [MINE] });
      ask(w, "INQ-2026-ffffffffffffffff", [], { draws: [PARKS] });
      ask(w, "INQ-2026-gggggggggggggggg", [], { state: "concluded" });
      ask(w, "INQ-2026-hhhhhhhhhhhhhhhh", [], { draws: [TIPS] });
      says(w, { [NAMED]: "no", [BORNE]: "yes", [LEFT]: "nothing", [CITED]: "no" });
      await nextDay(w);
      const questions = [NAMED, BORNE, LEFT, CITED];
      assert.deepEqual(w.ai.askings, [
        { holder: "bo", document, units: [0, 1, 2, 3, 4], questions },
        { holder: "bo", document, units: [5], questions },
      ]);
      assert.deepEqual(await told(w, "bo"), [
        [BORNE, "read_there"],
        [LEFT, "named_there"],
        [CITED, "cited_there"],
      ]);
      const look = await lookOf(w, document);
      assert.deepEqual(look, {
        looks: "on",
        read: { at: look?.read?.at, by: [{ model: "an-ai", version: "1" }], whole: true },
        bears: [
          {
            question: BORNE,
            words: "Question b?",
            passages: [
              { place: { kind: "pdf-page", page: 2 }, words: PASSAGE, machineRead: false, hidden: false, why: WHY },
            ],
          },
        ],
        not: [{ question: NAMED, words: "Question a?", named: "City Clerk" }],
      });
      // What marks its words is told as it stands when they are shown.
      // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
      for (const marks of [
        { machineRead: true, hidden: false },
        { machineRead: false, hidden: true },
      ]) {
        w.ai.marks = marks;
        const [passage] = (await lookOf(w, document))?.bears[0]?.passages ?? [];
        assert.deepEqual({ machineRead: passage?.machineRead, hidden: passage?.hidden }, marks);
      }
      const shares = await w.done("bo", limitedBearings, { document });
      assert.deepEqual(
        shares.map(({ question }) => question),
        [BORNE, LEFT, CITED],
      );
      // Ann reads the document too, and administers; cy asks the questions.
      for (const who of ["ann", "cy", "dee"])
        assert.deepEqual([await told(w, who), await lookOf(w, document, who)], [[], null], who);
      for (const who of [{ away: "bo" }, { ai: "bo", over: { kind: "project", item: TIPS } }] as Who[])
        assert.deepEqual(await told(w, who), []);
      // What is kept names neither who holds it nor a project, and holds no words of the document.
      for (const word of ['"bo"', TIPS, DUES, PASSAGE]) assert.deepEqual(w.keeps(WATCHES_PACKAGE, word), [], word);

      // Read in part, a no decides nothing, and neither does one that leaves out what is kept inside the team.
      w.ai.texts.set(document, [...PAGES, "seven"]);
      w.ai.isWhole = false;
      says(w, { [NAMED]: "no", [BORNE]: "yes", [LEFT]: "no", [CITED]: "no" });
      assert.deepEqual(await listed(w, document), "on", "a text read anew tells nothing at once");
      await nextDay(w);
      const inPart = [
        [NAMED, "named_there"],
        [BORNE, "read_there"],
        [LEFT, "named_there"],
        [CITED, "cited_there"],
      ];
      assert.deepEqual([await told(w, "bo"), await listed(w, document)], [inPart, [[BORNE], []]]);
      assert.equal((await lookOf(w, document))?.read?.whole, false);
    },

  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
  "what was judged is told only while it stands, at once, and goes with the document, the question and the holding":
    async (state, env) => {
      const { w, clerk, document } = await begun(state, env);
      ask(w, NAMED, [clerk]);
      ask(w, BORNE, []);
      says(w, { [NAMED]: "no", [BORNE]: "yes" });
      await nextDay(w);
      const read = [[BORNE], [[NAMED, "City Clerk"]]];
      const byAi = [[BORNE, "read_there"]];
      assert.deepEqual([await told(w, "bo"), await listed(w, document)], [byAi, read]);

      // A project of the document keeps it from AI: the names decide at once, as where nothing was read. The asking
      // project's own "no AI" takes nothing back.
      w.ai.noAi.add(TIPS);
      assert.deepEqual([await told(w, "bo"), await listed(w, document)], [NAMES_DECIDE, "on"]);
      w.ai.noAi.delete(TIPS);
      w.ai.noAi.add(DUES);
      assert.deepEqual([await told(w, "bo"), await listed(w, document)], [byAi, read]);
      w.ai.noAi.delete(DUES);

      // The holder leaves all of its projects: they are told nothing of what they see no more, and are told it again once
      // they join one.
      w.here.projects.set(TIPS, project(["ann"], []));
      assert.deepEqual([await told(w, "bo"), await listed(w, document)], [[], undefined]);
      await nextDay(w);
      w.here.projects.set(TIPS, project(["ann"], ["bo"]));
      assert.deepEqual([await told(w, "bo"), await listed(w, document)], [byAi, read]);

      // The holder's own switch, which anybody may set and nobody else hears of.
      assert.deepEqual(await w.done("bo", setLimitedLooks, { on: false }), { looks: "off" });
      assert.deepEqual([await told(w, "bo"), await listed(w, document)], [NAMES_DECIDE, "off"]);
      await w.done("bo", setLimitedLooks, { on: true });

      // The project that asks turns hidden: its question is in no list.
      w.here.projects.set(DUES, project(["cy"], [], { hidden: true }));
      assert.deepEqual([await told(w, "bo"), await listed(w, document)], [[], [[], []]]);
      w.here.projects.set(DUES, project(["cy"], []));

      // Concluded, a question goes by the names. Reworded, it is told no more at once, and its reason goes at the next
      // firing.
      ask(w, NAMED, [clerk], { state: "concluded" });
      assert.deepEqual(await told(w, "bo"), [...NAMES_DECIDE, ...byAi]);
      ask(w, NAMED, [clerk]);
      ask(w, BORNE, [], { words: "Something else?" });
      assert.deepEqual([await told(w, "bo"), await listed(w, document)], [[], [[], [[NAMED, "City Clerk"]]]]);
      assert.notDeepEqual(w.keeps(WATCHES_PACKAGE, WHY), []);
      w.ai.changed.push(BORNE as Id<string>);
      await w.settle();
      assert.deepEqual(w.keeps(WATCHES_PACKAGE, WHY), []);

      // Handed on, the new holder is told and the old one no more; and once nobody asks a question that anybody may learn
      // of, or it was purged, which no feed tells, the round of the day lets go of it, also while the holder is in none of
      // the document's projects.
      await w.done("bo", handOver, { documents: [document], to: actor("ann"), reason: "I am leaving." });
      assert.deepEqual([await lookOf(w, document), (await lookOf(w, document, "ann"))?.not.length], [null, 1]);
      assert.notDeepEqual(w.keeps(WATCHES_PACKAGE, NAMED), []);
      w.asked.delete(NAMED);
      w.here.projects.set(TIPS, project(["dee"], []));
      await nextDay(w);
      w.here.projects.set(TIPS, project(["ann"], ["bo"]));
      assert.deepEqual(w.keeps(WATCHES_PACKAGE, NAMED), []);

      // A document's rows go as it is expunged, with nothing to say that they were; and, opened, at the round.
      says(w, { [BORNE]: "yes" });
      await nextDay(w, 7);
      assert.notDeepEqual(w.keeps(WATCHES_PACKAGE, WHY), []);
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." });
      assert.deepEqual(w.keeps(WATCHES_PACKAGE, document), []);
      const second = await bringLimited(w, TIPS, "Another paper.\n", "bo");
      w.ai.texts.set(second, PAGES);
      await nextDay(w);
      assert.deepEqual(await told(w, "bo"), byAi);
      await w.done("bo", openToTeam, { documents: [second], reason: "They let me." });
      assert.deepEqual([await told(w, "bo"), await lookOf(w, second)], [[], null]);
      await nextDay(w);
      assert.deepEqual(w.keeps(WATCHES_PACKAGE, second), []);
    },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
  "a look goes on where it was cut short, keeps nothing that changed meanwhile, and new questions wait a week": async (
    state,
    env,
  ) => {
    const { w, document } = await begun(state, env);
    ask(w, BORNE, []);
    // While no AI is tested, nothing is asked or written, and nothing is judged.
    w.ai.tested = false;
    await nextDay(w);
    assert.deepEqual([w.ai.askings, w.keeps(WATCHES_PACKAGE, BORNE)], [[], []]);
    // Nor for a holder who is in none of the document's projects.
    w.ai.tested = true;
    w.here.projects.set(TIPS, project(["ann"], []));
    await nextDay(w);
    assert.deepEqual(w.ai.askings, []);
    w.here.projects.set(TIPS, project(["ann"], ["bo"]));

    // Stopped after the first asking was kept, it asks the second alone, an hour later.
    says(w, { [BORNE]: "yes" });
    const answers = w.ai.answers;
    w.ai.answers = async (asking) => {
      if (!asking.units.includes(5)) return answers(asking);
      return { ok: false, code: "provider_down" } as never;
    };
    await nextDay(w);
    const parts = () => w.ai.askings.splice(0).map(({ units, questions }) => [units.length, questions.length]);
    assert.deepEqual(parts(), [
      [5, 1],
      [1, 1],
    ]);
    assert.deepEqual(await listed(w, document), [[BORNE], []]);

    // While the AI is asked, a project keeps the document from AI: the answer is thrown away.
    w.ai.answers = async (asking) => {
      w.ai.noAi.add(TIPS);
      return answers(asking);
    };
    await w.pass(HOUR);
    assert.deepEqual(parts(), [[1, 1]]);
    w.ai.noAi.delete(TIPS);
    assert.equal((await lookOf(w, document))?.read?.whole, false);
    // The question is asked in other words meanwhile: that one was not judged, and the place moves on.
    w.ai.answers = async (asking) => {
      ask(w, BORNE, [], { words: "Something else?" });
      return answers(asking);
    };
    await nextDay(w);
    assert.deepEqual([parts(), await listed(w, document)], [[[1, 1]], [[], []]]);

    // It was begun two days ago, so the question in its new words and a new one wait till the week is over, and go
    // together.
    w.ai.answers = answers;
    ask(w, LEFT, []);
    says(w, { [BORNE]: "yes", [LEFT]: "no" });
    for (let day = 0; day < 5; day += 1) await nextDay(w);
    assert.deepEqual(parts(), []);
    await nextDay(w);
    assert.deepEqual(parts(), [
      [5, 2],
      [1, 2],
    ]);
    assert.deepEqual(await listed(w, document), [[BORNE], [[LEFT, null]]]);
    // With all of it judged nothing is asked any more.
    await nextDay(w, 8);
    assert.deepEqual(parts(), []);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "no copy tells what was judged or who wants no AI, and in one put back none looks until a holder says so": async (
    state,
    env,
  ) => {
    const { w: old, document } = await begun(state, env);
    ask(old, BORNE, []);
    says(old, { [BORNE]: "yes" });
    await nextDay(old);
    assert.deepEqual(await listed(old, document), [[BORNE], []]);
    await old.done("dee", setLimitedLooks, { on: false });
    const now = old.clock.now();
    const copy = takeCopy(kernelStore, state, old.store, WATCHES_PACKAGE.name);
    for (const word of [WHY, '"dee"', BORNE])
      assert.ok(!JSON.stringify([copy.rows, copy.markers]).includes(word), word);
    await state.storage.deleteAll();
    const w = world(state, env);
    w.clock.advance(now - w.clock.now());
    putBack(kernelStore, w.store, WATCHES_PACKAGE.name, copy);
    for (const each of w.rebuilds()) rebuilt(each);
    w.ai.tested = true;
    const again = await bringLimited(w, TIPS, "A paper.\n", "bo");
    w.ai.texts.set(again, PAGES);
    ask(w, BORNE, []);
    says(w, { [BORNE]: "yes" });
    await nextDay(w);
    assert.deepEqual([w.ai.askings, await listed(w, again)], [[], "off_since_put_back"]);
    await w.done("bo", setLimitedLooks, { on: true });
    await nextDay(w);
    assert.deepEqual(await listed(w, again), [[BORNE], []]);
  },
});
