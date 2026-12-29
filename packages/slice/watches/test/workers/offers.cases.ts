import assert from "node:assert/strict";
import { expungeDocument, handOver, openToTeam, shareWithProjects } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { limitedBearings, WATCHES_PACKAGE } from "../../contract.ts";
import {
  actor,
  bringLimited,
  DAY,
  DUES,
  entity,
  id,
  MINE,
  project,
  TIPS,
  type Who,
  type World,
  world,
} from "./world.ts";

const QUESTION = "INQ-2026-aaaaaaaaaaaaaaaa";
const OTHER = "INQ-2026-bbbbbbbbbbbbbbbb";
const THIRD = "INQ-2026-cccccccccccccccc";
const PARKS = id("PROJ-2026-dddddddddddddddd");
const REASON = "It bears on their question.";

const named = (...projects: readonly string[]): string =>
  projects.map((one) => `The project ${one.slice(-1)}`).join(", ");
/** What a member is told of what they hold: the pieces, the question, the projects, and what the detail says. */
const told = async (w: World, who: Who) =>
  (await w.items(who, WATCHES_PACKAGE)).map(({ subject, instances, summary, detail }) => [
    instances.map(({ id }) => id),
    subject.id,
    summary.values.projects,
    detail.code,
    detail.values.names ?? null,
  ]);
/** A question that two projects draw on, one of them hidden, about these entities. */
const ask = (w: World, question: string, about: readonly string[], more: object = {}) =>
  w.asked.set(question, {
    words: `The question ${question.slice(-1)}?`,
    state: "open",
    about,
    cites: [],
    draws: [DUES, MINE],
    ...more,
  });
/** Material that bo holds, limited to the project they are in. */
const held = async (w: World, text: string, entities: readonly (readonly [string, string])[]): Promise<Id<string>> => {
  const document = await bringLimited(w, TIPS, text, "bo");
  w.names.set(
    document,
    entities.map(([entity, name]) => ({ entity, name })),
  );
  return document;
};

export const Cases = casesObject({
  // canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
  // canon:m3nb22 — A count is a disclosure
  "whoever holds it is told alone, by a name or a leg, of the discoverable projects, and it leaves with the sharing":
    async (state, env) => {
      const w = world(state, env);
      // Bo is in a hidden project too, which would have use for it.
      w.here.projects.set(MINE, project(["ann"], ["bo"], { hidden: true }));
      const [clerk, city] = [await entity(w, "office", "City Clerk"), await entity(w, "institution", "Oakland")];
      w.governments.add(city);
      ask(w, QUESTION, [city, clerk]);
      ask(w, OTHER, [city]);
      const document = await held(w, "The clerk of Oakland told me.\n", [[clerk, "City Clerk"]]);
      w.clock.advance(DAY);
      await w.settle();
      const byName = [[document], QUESTION, named(DUES), "named_there", "City Clerk"];
      assert.deepEqual(await told(w, "bo"), [byName]);
      const [item] = await w.items("bo", WATCHES_PACKAGE);
      assert.deepEqual(
        [item?.id.endsWith(`:${QUESTION}`), item?.addressed, item?.door === "general_resolve" ? [] : item?.door],
        [
          true,
          [{ to: "member", member: "bo" }],
          [{ op: shareWithProjects.description, on: { kind: "document", id: document } }],
        ],
      );
      const bearings = (who: string) => w.done(who, limitedBearings, { document });
      const projects = [{ project: DUES, name: named(DUES) }];
      assert.deepEqual(await bearings("bo"), [{ question: QUESTION, words: "The question a?", projects }]);
      assert.deepEqual([await bearings("ann"), await bearings("cy")], [[], []]);
      // Ann reads the material too, and administers; cy asks the question; bo's own call when away is no session.
      for (const who of [
        "ann",
        "cy",
        "dee",
        { away: "bo" },
        { ai: "bo", over: { kind: "project", item: TIPS } },
      ] as Who[])
        assert.deepEqual(await told(w, who), [], JSON.stringify(who));

      // The city's own name bears only on what is about the city alone.
      w.names.set(document, [{ entity: city, name: "Oakland" }]);
      w.clock.advance(DAY);
      await w.settle();
      assert.deepEqual(await told(w, "bo"), [[[document], OTHER, named(DUES), "named_there", "Oakland"]]);
      ask(w, OTHER, [city], { documents: ["INFO-2026-aaaaaaaaaaaaaaaa"] });
      assert.deepEqual(await told(w, "bo"), [], "that is about something narrower too");
      w.asked.delete(OTHER);

      // A question whose leg rests on it needs no name; one that nobody asks any longer is none.
      const citing = [[document], QUESTION, named(DUES), "cited_there", null];
      ask(w, QUESTION, [], { cites: [document], state: "concluded" });
      assert.deepEqual(await told(w, "bo"), [citing]);
      ask(w, QUESTION, [], { cites: [document], state: "dismissed" });
      assert.deepEqual(await told(w, "bo"), []);

      // One item names every such project; that one is closed isn't told, and one hidden since is never named.
      w.here.projects.set(PARKS, project(["cy"], [], { active: false }));
      ask(w, QUESTION, [], { cites: [document], draws: [DUES, MINE, PARKS] });
      assert.deepEqual(await told(w, "bo"), [[[document], QUESTION, named(DUES, PARKS), "cited_there", null]]);
      w.here.projects.set(PARKS, project(["cy"], [], { hidden: true }));
      assert.deepEqual(await told(w, "bo"), [citing]);
      await w.done("bo", shareWithProjects, { documents: [document], projects: [DUES], reason: REASON });
      assert.deepEqual([await told(w, "bo"), await told(w, "cy")], [[], []]);
    },

  // canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
  "every institution's name counts but a government's, which counts where the question is about governments alone":
    async (state, env) => {
      const w = world(state, env);
      const [city, port, paving, clerk] = [
        await entity(w, "institution", "City of Oakland"),
        await entity(w, "institution", "Port of Oakland"),
        await entity(w, "institution", "Acme Paving"),
        await entity(w, "office", "City Clerk"),
      ];
      w.governments.add(city).add(port);
      const memo = await held(w, "What Acme Paving was paid.\n", [
        [city, "Oakland"],
        [paving, "Acme Paving"],
      ]);
      const email = await held(w, "The city is late again.\n", [[city, "Oakland"]]);
      w.clock.advance(DAY);
      await w.settle();
      ask(w, QUESTION, [city, paving]);
      assert.deepEqual(await told(w, "bo"), [[[memo], QUESTION, named(DUES), "named_there", "Acme Paving"]]);
      ask(w, QUESTION, [paving, clerk]);
      assert.deepEqual(await told(w, "bo"), [[[memo], QUESTION, named(DUES), "named_there", "Acme Paving"]]);
      ask(w, QUESTION, [port, city]);
      assert.deepEqual(await told(w, "bo"), [[[memo, email], QUESTION, named(DUES), "named_there", "Oakland"]]);
      ask(w, QUESTION, [port, city, clerk]);
      assert.deepEqual(await told(w, "bo"), []);
    },

  // canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  // canon:yhdy2t — One check across many instances is one item with many instances
  "a question is told once with every piece, it passes with the material, and nothing of its words is kept once it is opened or removed":
    async (state, env) => {
      const w = world(state, env);
      const clerk = await entity(w, "office", "City Clerk");
      ask(w, QUESTION, [clerk]);
      const name = "The Clerk's Own Name";
      const documents: Id<string>[] = [];
      for (const text of ["one", "two", "three"]) documents.push(await held(w, `${text}\n`, [[clerk, name]]));
      w.clock.advance(DAY);
      await w.settle();
      const [first = "", second = "", third = ""] = documents;
      const pieces = async (who: Who) => (await told(w, who)).map(([documents]) => documents);
      assert.deepEqual(await told(w, "bo"), [[documents, QUESTION, named(DUES), "named_there", name]]);

      // Read a page at a time, each question comes once, with every piece that one of its projects lacks, and with every
      // project that lacks one of those.
      w.here.projects.set(PARKS, project(["cy"], []));
      ask(w, OTHER, [clerk], { cites: [first], draws: [DUES, PARKS] });
      ask(w, THIRD, [clerk], { draws: [MINE] });
      w.here.projects.set(MINE, project(["ann"], ["bo"], { hidden: true }));
      await w.done("bo", shareWithProjects, { documents: [second], projects: [DUES], reason: REASON });
      const paged: unknown[] = [];
      for (let after: string | null = null; ; ) {
        const read = await w.itemsAfter("bo", "limited_bears", after, 1);
        paged.push(
          ...read.items.map(({ subject, instances, summary, detail }) => [
            subject.id,
            instances.map(({ id }) => id),
            summary.values.projects,
            detail.code,
          ]),
        );
        after = read.next;
        if (after === null) break;
      }
      assert.deepEqual(paged, [
        [QUESTION, [first, third], named(DUES), "named_there"],
        [OTHER, documents, named(DUES, PARKS), "both_there"],
      ]);
      // The page of a piece says who lacks that one.
      const parks = await w.done("bo", limitedBearings, { document: second });
      assert.deepEqual(
        parks.map(({ question, projects }) => [question, projects.map(({ project }) => project)]),
        [[OTHER, [PARKS]]],
      );
      w.asked.delete(OTHER);
      w.asked.delete(THIRD);

      await w.done("bo", handOver, { documents: [first], to: actor("ann"), reason: "I am leaving." });
      assert.deepEqual([await pieces("ann"), await pieces("bo")], [[[first]], [[third]]]);
      await w.done("bo", openToTeam, { documents: [second], reason: "They let me." });
      await w.done("ann", expungeDocument, {
        document: third,
        ground: { ground: "unlawful_to_hold" },
        reason: "It may not be held.",
      });
      assert.deepEqual(await pieces("bo"), []);
      await w.done("ann", openToTeam, { documents: [first], reason: "They let me." });
      w.clock.advance(DAY);
      await w.settle();
      assert.deepEqual(w.keeps(WATCHES_PACKAGE, name), []);

      // Nothing is limited any longer, so no look wakes the team.
      const before = w.looked.length;
      await w.pass(3 * DAY);
      assert.equal(w.looked.length, before);
    },
});
