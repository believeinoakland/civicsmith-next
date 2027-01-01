// The grade of a day that a member read in a document: C where its passage gives the day, and undetermined where it
// doesn't or that can't be told; by the fact's own row alone, until a reading gives a letter.
import assert from "node:assert/strict";
import { findIn, neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptTimeProposal,
  addParticipant,
  askForDate,
  datedFactOf,
  datedFactsFor,
  eventGrade,
  holdEvent,
  holdEventFound,
  proposeToTime,
  readEvent,
  recordDatedFacts,
  registerDayReader,
  relateEvents,
  relationsOfEvents,
  TIME_PACKAGE,
} from "../../contract.ts";
import { act, document, entity, event, finding, onPage, value, type World, world, wrote } from "./support.ts";

/** What the passages say of each day: that it is there, that it isn't; of any other it can't be told. */
type Told = Record<string, boolean>;
const reading = (told: Told) => ({
  before: (time: Parameters<typeof registerDayReader>[0]) =>
    void value(registerDayReader(time, async (_ctx, _passage, date) => told[date.value] ?? null)),
});
const [THERE, NOT_THERE, UNTOLD] = ["2026-09-14", "2026-09-15", "2026-09-16"];
const day = (doc: string, page: number, on: string) => ({
  ...{ passage: onPage(doc, page), kind: "issued", value: on, method: "typed" },
});
const plain = { where: null, concerns: [], within: null };
const C = { scale: "capture", letter: "C" };
const NONE = { scale: "capture", letter: null };

/** What a search of all that time holds gives as the grade of each record, but the signing's. */
const gradesFound = (w: World, but: string): Record<string, unknown> => {
  const all = { types: null, terms: null, entities: null, documents: null, fields: [], on: null };
  const { items } = value(
    findIn(w.reader, w.ctx.ann, TIME_PACKAGE.name, { ...all, order: null, after: null, limit: 50 }),
  );
  return Object.fromEntries(items.flatMap((one) => (one.record === but ? [] : [[one.record, one.grounds.grade]])));
};

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "a day that a member read is C where its passage gives it, and undetermined where it doesn't or that can't be told, by each act":
    async (s) => {
      const w = await world(s, reading({ "2026-09-14": true, "2026-09-15": false }));
      for (const [on, inText, grade] of [
        [THERE, true, C],
        [NOT_THERE, false, NONE],
        [UNTOLD, null, NONE],
      ] as const) {
        const doc = document(w);
        const asked = await wrote(w, askForDate, day(doc, 1, on));
        assert.deepEqual([asked.inText, asked.grade], [inText, grade]);
        const facts = [day(doc, 2, on)];
        const [found] = await wrote(w, recordDatedFacts, { document: doc, requestedBy: finding(w, [doc]), facts });
        assert.deepEqual([found?.inText, found?.grade], [inText, grade]);
        const told = { kind: "meeting", status: "scheduled", passage: onPage(doc, 3), directness: "direct" };
        const held = await wrote(w, holdEventFound, { ...told, ...plain, date: day(doc, 3, on) });
        assert.deepEqual(
          held.attestations.map((one) => [one.inText, one.grade]),
          [[inText, grade]],
        );
      }
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a program's day with no letter stays undetermined though a member asks for the same, and a proposal taken up too":
    async (s) => {
      const w = await world(s, reading({ "2026-09-14": true }));
      const doc = document(w);
      const requestedBy = finding(w, [doc]);
      const facts = [{ ...day(doc, 1, THERE), method: "the reader's heading field" }];
      const [drawn] = await wrote(w, recordDatedFacts, { document: doc, requestedBy, facts }, w.ctx.scheduler);
      assert.ok(drawn !== undefined);
      assert.deepEqual([drawn.inText, drawn.grade], [true, NONE]);
      const before = datedFactOf(w.time, w.ctx.ann, drawn.id);
      const asked = await wrote(w, askForDate, day(doc, 1, THERE), w.ctx.bo);
      assert.deepEqual([asked.id, asked.grade], [drawn.id, NONE]);
      assert.deepEqual(datedFactOf(w.time, w.ctx.ann, drawn.id), before, "nothing tells Ann that Bo asked");

      const proposal = { datedFact: { passage: onPage(doc, 2), kind: "issued", value: THERE } };
      const sent = value(await act(w, proposeToTime, { request: null, proposal }, w.ctx.assistant));
      await wrote(w, acceptTimeProposal, { proposal: sent.proposal, taken: { uptake: "as_proposed" } });
      const all = value(await act(w, datedFactsFor, { document: doc }));
      assert.deepEqual(
        all.map((fact) => [fact.inText, fact.grade]),
        [
          [true, NONE],
          [true, NONE],
        ],
      );
    },

  // canon:xndp3h — Strength is derived, never stated
  "a letter given later takes the place of the C, and a text read anew that no longer gives the day takes it back":
    async (s) => {
      const told: Told = { "2026-09-14": true };
      const w = await world(s, reading(told));
      const doc = document(w);
      const attested = async (page: number) => {
        const { id } = await wrote(w, askForDate, day(doc, page, THERE));
        const attestation = { datedFact: id, passage: null };
        const held = await wrote(w, holdEvent, { kind: "meeting", status: "scheduled", attestation, ...plain });
        return async () => value(await act(w, readEvent, { event: held.id })).attestations.map(({ grade }) => grade);
      };
      const [raised, lost] = [await attested(1), await attested(2)];
      assert.deepEqual([await raised(), await lost()], [[C], [C]]);

      const facts = [{ ...day(doc, 1, THERE), grade: "A" }];
      await wrote(w, recordDatedFacts, { document: doc, requestedBy: finding(w, [doc]), facts });
      assert.deepEqual(await raised(), [{ scale: "capture", letter: "A" }]);

      told["2026-09-14"] = false;
      assert.deepEqual((await wrote(w, askForDate, day(doc, 2, THERE))).grade, NONE);
      assert.deepEqual(await lost(), [NONE]);
    },

  // canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
  "the C is read at the end of a link, for the link itself, in Explore and in a search": async (s) => {
    const w = await world(s, reading({ "2026-09-14": true }));
    const doc = document(w);
    const fact = await wrote(w, askForDate, day(doc, 1, THERE));
    const attestation = { datedFact: fact.id, passage: null };
    const vote = await wrote(w, holdEvent, { kind: "vote", status: "scheduled", attestation, ...plain });
    const signing = await event(w, "signing");
    const mover = { entity: await entity(w, "person", "Cal Reyes"), role: "mover", vote: null };
    await wrote(w, addParticipant, { event: vote.id, attestation: vote.attestations[0]?.id, ...mover });
    const link = await wrote(w, relateEvents, { from: vote.id, to: signing.id, kind: "authorizes", attestation });
    assert.deepEqual([link.assertion, link.ends.from], [C, C]);
    const [read] = value(await act(w, relationsOfEvents, { events: [vote.id] }));
    assert.deepEqual([read?.assertion, read?.ends.from, read?.attestation.grade], [C, C, C]);

    const walked = { ...C, scale: "connection" };
    assert.deepEqual(eventGrade(vote), walked);
    const ask = { node: vote.id as Id<string>, kinds: null, at: null, after: null, limit: 10 };
    const { items } = value(neighbours(w.reader, w.ctx.ann, TIME_PACKAGE.name, ask));
    assert.deepEqual(
      items.map(({ grounds }) => grounds.grade),
      [walked, walked],
    );
    assert.deepEqual(gradesFound(w, signing.id), { [vote.id]: C, [link.id]: walked, [fact.id]: C });
  },
});
