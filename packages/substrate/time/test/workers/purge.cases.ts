// A document purged outside any act of time's: the whens resting on its dated facts are refused stale, never served,
// until the rebuild on the scheduler's alarm derives them again and sets off the cascade over each moved date.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addParticipant,
  attest,
  eventDateHeld,
  eventDocuments,
  eventOf,
  eventsFor,
  holdEvent,
  readEvent,
  sequence,
  setStatus,
  splitEvent,
  whoWasSent,
} from "../../contract.ts";
import {
  act,
  cascadesFed,
  datedFact,
  document,
  entity,
  event,
  finding,
  fireOnce,
  flagged,
  refusedWith,
  testimony,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "a purged document's dates are refused stale until rebuilt, and the rebuild flags what rested on them": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const doc = document(w);
    const fact = await datedFact(w, doc, "2026-11-01");
    const held = await wrote(w, holdEvent, {
      kind: "meeting",
      status: "scheduled",
      attestation: { datedFact: fact.id, passage: null },
      where: null,
      concerns: [council],
      within: null,
    });
    const room = await wrote(w, attest, {
      event: held.id,
      attestation: testimony("I was in the room.", "2026-11-03"),
    });
    // The council is also named by the testimony, which the purge leaves, so the event stays listed for it; an event
    // whose only attestation stating the link was purged is no longer listed (links.cases.ts).
    await wrote(w, addParticipant, {
      event: held.id,
      entity: council,
      role: "organizer",
      attestation: room.attestations.find((a) => "testimony" in a.by)?.id,
      vote: null,
    });
    const other = await event(w, "vote", "2026-11-02", [council]);
    const citer = finding(w, [held.id]);
    await w.purgeBundle(doc);
    refusedWith(await act(w, readEvent, { event: held.id }), "when_stale", "never served stale");
    refusedWith(await act(w, sequence, { a: held.id, b: other.id }), "when_stale");
    refusedWith(eventOf(w.time, w.ctx.ann, held.id), "when_stale");
    refusedWith(eventDocuments(w.time, w.ctx.ann, held.id), "when_stale", "refused as eventOf refuses");
    const listed = value(
      await act(w, eventsFor, { entity: council, kinds: null, from: null, to: null, after: null, limit: 10 }),
    );
    assert.deepEqual(
      listed.items.map((one) => [one.id, one.when?.value]),
      [
        [other.id, "2026-11-02"],
        [held.id, "2026-11-03"],
      ],
      "a list refuses no one item: it shows the when derived afresh",
    );
    assert.deepEqual(value(await act(w, whoWasSent, { event: held.id })), { sentTo: [], copied: [], present: [] });
    const report = await fireOnce(w);
    assert.ok(report.ran.includes("when-rebuild" as never));
    const rebuilt = value(await act(w, readEvent, { event: held.id }));
    assert.deepEqual(rebuilt.when, { value: "2026-11-03", precision: "day", zone: "America/Los_Angeles" });
    assert.deepEqual(flagged(w), [citer], "the moved date is not silent");
    assert.deepEqual(cascadesFed(w), [["date_moved", held.id]]);
    const again = await fireOnce(w);
    assert.ok(!again.ran.includes("when-rebuild" as never), "nothing is left to rebuild");
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:cqpe2q — A cascade flags every direct dependent
  "an event attested only by a purged document's fact, which no one sees any longer, still flags what rested on it":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const fact = await datedFact(w, doc, "2026-11-01");
      const held = await wrote(w, holdEvent, {
        kind: "meeting",
        status: "scheduled",
        attestation: { datedFact: fact.id, passage: null },
        where: null,
        concerns: [],
        within: null,
      });
      const citer = finding(w, [held.id]);
      await w.purgeBundle(doc);
      const report = await fireOnce(w);
      assert.ok(report.ran.includes("when-rebuild" as never));
      assert.deepEqual(flagged(w), [citer], "the moved date is not silent");
      assert.deepEqual(cascadesFed(w), [["date_moved", held.id]]);
      const again = await fireOnce(w);
      assert.ok(!again.ran.includes("when-rebuild" as never), "nothing is left to rebuild");
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a purge that takes the notice canceling an event tells of its date given again, once, though an act comes first":
    async (s) => {
      const w = await world(s);
      const canceled = async () => {
        const doc = document(w);
        const notice = { datedFact: (await datedFact(w, doc, "2026-11-02")).id, passage: null };
        const { id } = await event(w, "meeting", "2026-11-01");
        const { attestations } = await wrote(w, setStatus, { event: id, status: "canceled", attestation: notice });
        return { id, doc, notice: attestations.at(-1)?.id };
      };
      const [split, acted] = [await canceled(), await canceled()];
      await wrote(w, attest, { event: split.id, attestation: testimony("I was there.") });
      const parted = { event: split.id, attestations: [split.notice], reason: "It is another's." };
      const other = (await wrote(w, splitEvent, parted)).split.id;
      const before = cascadesFed(w).length;
      await w.purgeBundle(split.doc);
      await w.purgeBundle(acted.doc);
      const { cascade } = await wrote(w, attest, { event: acted.id, attestation: testimony("So was I.") });
      assert.deepEqual(cascade.unreached, [], "the act moved nothing itself");
      await fireOnce(w);
      assert.deepEqual(cascadesFed(w).slice(before), [
        ["date_moved", acted.id],
        ["date_moved", other],
        ["date_moved", split.id],
      ]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "a purge of the document of an attestation's passage alone moves the day it gave, or the status it stated, and tells of it":
    async (s) => {
      const w = await world(s);
      const [facts, words] = [document(w), document(w)];
      const by = { datedFact: (await datedFact(w, facts, "2026-11-05")).id, passage: whole(words) };
      const dated = await wrote(w, holdEvent, {
        ...{ kind: "meeting", status: "scheduled", attestation: by, where: null, concerns: [], within: null },
      });
      await wrote(w, attest, { event: dated.id, attestation: testimony("I was there.", "2026-11-01") });
      const off = await event(w, "meeting", "2026-11-01");
      await wrote(w, setStatus, { event: off.id, status: "canceled", attestation: by });
      const before = cascadesFed(w).length;
      await w.purgeBundle(words);
      refusedWith(await act(w, readEvent, { event: dated.id }), "when_stale", "never served stale");
      await fireOnce(w);
      const ids = [dated.id, off.id].sort();
      assert.deepEqual(
        cascadesFed(w).slice(before),
        ids.map((id) => ["date_moved", id]),
      );
      assert.deepEqual(
        ids.map((id) => eventDateHeld(w.time, id)?.value),
        ["2026-11-01", "2026-11-01"],
      );
      const again = await fireOnce(w);
      assert.ok(!again.ran.includes("when-rebuild" as never), "nothing is left to rebuild");
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a purge of two documents tells of a date that moved only for whoever saw one of them": async (s) => {
    const w = await world(s);
    const [limited, open] = [document(w, true), document(w)];
    const held = await wrote(w, holdEvent, {
      ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
      attestation: { datedFact: (await datedFact(w, limited, "2026-12-01")).id, passage: null },
    });
    const later = { datedFact: (await datedFact(w, open, "2026-12-05")).id, passage: null };
    await wrote(w, attest, { event: held.id, attestation: later });
    await wrote(w, attest, { event: held.id, attestation: testimony("I was there.", "2026-12-01") });
    const before = cascadesFed(w).length;
    await w.purgeBundle(limited);
    await w.purgeBundle(open);
    await fireOnce(w);
    assert.deepEqual(cascadesFed(w).slice(before), [["date_moved", held.id]]);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "an act on an event whose status rests on what a split left elsewhere tells first of the purge that took it": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const notice = { datedFact: (await datedFact(w, doc, "2026-11-02")).id, passage: null };
    const { id } = await event(w, "meeting", "2026-11-01");
    const { attestations } = await wrote(w, setStatus, { event: id, status: "canceled", attestation: notice });
    const parted = { event: id, attestations: [attestations.at(-1)?.id], reason: "It is another's." };
    const other = (await wrote(w, splitEvent, parted)).split.id;
    const before = cascadesFed(w).length;
    await w.purgeBundle(doc);
    const online = { event: id, status: "moved_online", attestation: testimony("By video.") };
    assert.deepEqual((await wrote(w, setStatus, online)).cascade.unreached, [], "the act moved nothing itself");
    await fireOnce(w);
    assert.deepEqual(cascadesFed(w).slice(before), [
      ["date_moved", other],
      ["date_moved", id],
    ]);
  },
});
