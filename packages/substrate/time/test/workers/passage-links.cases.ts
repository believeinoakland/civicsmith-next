// A relation between events that rests on the passage stating it, with no day: what takes one, how it reads, who sees it,
// and that it goes with its document for everybody.
import assert from "node:assert/strict";
import { findIn, neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attest,
  attestationSeen,
  eventRelationChangesSeen,
  eventRelationsChangedAfter,
  eventsResting,
  holdEvent,
  readEvent,
  relateEvents,
  relationsOfEvents,
  setStatus,
  TIME_PACKAGE,
} from "../../contract.ts";
import {
  act,
  document,
  event,
  expungeDocument,
  fireOnce,
  givesWay,
  onPage,
  PROJECT_A,
  refusedWith,
  testimony,
  UNCHECKED,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** Two events that every member sees, each on a member's word. */
const pair = async (w: World) => ({ from: (await event(w, "vote")).id, to: (await event(w, "signing")).id });
const linksOf = async (w: World, events: string, ctx: CallContext = w.ctx.ann) =>
  value(await act(w, relationsOfEvents, { events: [events] }, ctx));
/** What Explore walks at an event; and the relations that a search finds. */
const walked = (w: World, node: string, ctx: CallContext = w.ctx.ann) => {
  const ask = { node: node as Id<string>, kinds: null, at: null, after: null, limit: 10 };
  return value(neighbours(w.reader, ctx, TIME_PACKAGE.name, ask)).items;
};
const found = (w: World, ctx: CallContext = w.ctx.ann) => {
  const all = { types: null, terms: null, entities: null, documents: null, fields: [], on: null };
  const ask = { ...all, order: null, after: null, limit: 50 };
  const { items } = value(findIn(w.reader, ctx, TIME_PACKAGE.name, ask));
  return items.filter(({ type }) => type === "event_relation");
};

export const Cases = casesObject({
  // canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
  // canon:4gc66g — Cause is stated, never inferred, and a source's stated cause is held as that source's claim
  "a relation rests on the passage that states it, read once and so C, and nothing else takes one": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const ends = await pair(w);
    const attestation = { passage: onPage(doc, 2) };
    const made = await wrote(w, relateEvents, { ...ends, kind: "authorizes", attestation });
    assert.deepEqual(made.assertion, { scale: "capture", letter: "C" });
    assert.equal((await wrote(w, relateEvents, { ...ends, kind: "authorizes", attestation })).id, made.id);
    const [read, ...others] = await linksOf(w, ends.to);
    assert.deepEqual([read?.id, others], [made.id, []]);
    assert.deepEqual(read?.attestation, {
      ...{ id: made.attestation, by: attestation, directness: "direct" },
      ...{ grade: { scale: "capture", letter: "C" }, governs: false },
    });
    const grade = { scale: "connection", letter: "C" };
    assert.deepEqual(
      walked(w, ends.from).map(({ id, grounds }) => [id, grounds]),
      [[made.id, { basis: { cites: [doc] }, grade }]],
    );
    assert.deepEqual(
      found(w).map(({ record, cites, grounds }) => [record, cites, grounds.grade]),
      [[made.id, [attestation.passage], grade]],
    );

    await wrote(w, relateEvents, { ...ends, kind: "stated_cause", attestation });
    const caused = { ...ends, kind: "stated_cause", attestation: testimony("It was why.") };
    refusedWith(await act(w, relateEvents, caused), "arguments_malformed");
    for (const given of [{ passage: null }, { ...attestation, basis: "I read it." }])
      refusedWith(await act(w, relateEvents, { ...ends, kind: "amends", attestation: given }), "arguments_malformed");
    refusedWith(await act(w, attest, { event: ends.from, attestation }), "arguments_malformed");
    refusedWith(await act(w, setStatus, { event: ends.from, status: "canceled", attestation }), "arguments_malformed");
    const held = { kind: "vote", status: "scheduled", attestation, where: null, concerns: [], within: null };
    refusedWith(await act(w, holdEvent, held), "arguments_malformed");
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "the passage of a relation is judged as every other: in use, inside its document, or marked that this can't be told":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const ends = await pair(w);
      const given = { ...ends, kind: "authorizes", attestation: { passage: onPage(doc, 2) } };
      w.outOfUse.add(doc);
      refusedWith(await act(w, relateEvents, given), "document_not_in_use");
      w.outOfUse.clear();
      w.passages.set(doc, "outside");
      refusedWith(await act(w, relateEvents, given), "passage_outside");
      assert.deepEqual(await linksOf(w, ends.from), []);
      w.passages.set(doc, "untold");
      await wrote(w, relateEvents, given);
      assert.deepEqual((await linksOf(w, ends.from))[0]?.attestation.unchecked, UNCHECKED);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a relation by a limited letter's passage is told to nobody outside, and one by an open document goes as that is limited":
    async (s) => {
      const w = await world(s);
      const [limited, doc] = [document(w, true), document(w)];
      const ends = await pair(w);
      const by = (document: string) => ({ ...ends, kind: "authorizes", attestation: { passage: onPage(document, 2) } });
      refusedWith(await act(w, relateEvents, by(limited), w.ctx.bo), "passage_unknown");
      const [hidden, open] = [await wrote(w, relateEvents, by(limited)), await wrote(w, relateEvents, by(doc))];
      const told = async (ctx: CallContext) => [
        (await linksOf(w, ends.from, ctx)).map(({ id }) => id),
        walked(w, ends.from, ctx)
          .map(({ id }) => id)
          .sort(),
        found(w, ctx)
          .map(({ record }) => record)
          .sort(),
      ];
      const both = [hidden.id, open.id];
      assert.deepEqual(await told(w.ctx.ann), [both, [...both].sort(), [...both].sort()]);
      assert.deepEqual(await told(w.ctx.bo), [[open.id], [open.id], [open.id]]);
      const sees = (ctx: CallContext) =>
        both.map((_id, n) => attestationSeen(w.time, ctx, [hidden, open][n]?.attestation ?? assert.fail()));
      assert.deepEqual(
        [sees(w.ctx.ann), sees(w.ctx.bo)],
        [
          [true, true],
          [false, true],
        ],
      );
      const positions = eventRelationsChangedAfter(w.time, null, 500).changes.map(({ position }) => position);
      assert.deepEqual(eventRelationChangesSeen(w.time, w.ctx.ann, positions), ["seen", "seen"]);
      assert.deepEqual(eventRelationChangesSeen(w.time, w.ctx.bo, positions), ["withheld", "seen"]);
      const resting = eventsResting(w.time)([doc as Id<string>], [PROJECT_A], [PROJECT_A]);
      assert.deepEqual(resting, [open.id]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "it goes with its document, by a purge and an expunging, which leaves which document it was and no place in it":
    async (s) => {
      const w = await world(s);
      const [purged, expunged] = [document(w), document(w)];
      const ends = await pair(w);
      for (const doc of [purged, expunged])
        await wrote(w, relateEvents, { ...ends, kind: "authorizes", attestation: { passage: onPage(doc, 2) } });
      assert.equal((await linksOf(w, ends.from)).length, 2);
      const positions = eventRelationsChangedAfter(w.time, null, 500).changes.map(({ position }) => position);
      w.clock.advance(1000);
      await w.purgeBundle(purged);
      await expungeDocument(w, expunged, { ground: "unlawful_to_hold" });
      const none = async () =>
        assert.deepEqual([await linksOf(w, ends.from), walked(w, ends.from), found(w)], [[], [], []]);
      await none();
      await fireOnce(w);
      await none();
      const held = s.storage.sql.exec(
        "SELECT passage FROM meaning__substrate_time__attestation WHERE form = 'passage' ORDER BY seq",
      );
      assert.deepEqual(JSON.parse(String([...held][1]?.passage)), { document: expunged });
      assert.deepEqual(eventRelationChangesSeen(w.time, w.ctx.ann, positions), ["withheld", "seen"]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "once the letter's file gives way it goes, and whoever saw the letter is told so on both events, and nobody else":
    async (s) => {
      const w = await world(s);
      const letter = document(w, true);
      const ends = await pair(w);
      await wrote(w, relateEvents, { ...ends, kind: "authorizes", attestation: { passage: onPage(letter, 2) } });
      const told = (ctx: CallContext) =>
        Promise.all([ends.from, ends.to].map(async (id) => value(await act(w, readEvent, { event: id }, ctx)).removed));
      assert.deepEqual(await told(w.ctx.ann), [[], []]);
      await givesWay(w, letter, { ground: "confidential" });
      const removed = [{ went: "passage", document: letter, on: "2026-12-21" }];
      const gone = async () => {
        assert.deepEqual([await linksOf(w, ends.from), walked(w, ends.from), found(w)], [[], [], []]);
        assert.deepEqual(
          [await told(w.ctx.ann), await told(w.ctx.bo)],
          [
            [removed, removed],
            [[], []],
          ],
        );
      };
      await gone();
      await fireOnce(w);
      await gone();
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an attestation of a form that no code knows is seen by nobody": async (s) => {
    const w = await world(s);
    const held = await event(w);
    const id = held.attestations[0]?.id ?? assert.fail("it is attested");
    assert.equal(attestationSeen(w.time, w.ctx.admin, id), true);
    s.storage.sql.exec("UPDATE meaning__substrate_time__attestation SET form = 'overheard' WHERE id = ?", id);
    assert.equal(attestationSeen(w.time, w.ctx.admin, id), false);
    refusedWith(await act(w, readEvent, { event: held.id }, w.ctx.admin), "event_unknown");
  },
});
