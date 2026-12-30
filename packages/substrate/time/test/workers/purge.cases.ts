// A document purged outside any act of time's: the whens resting on its dated facts are refused stale, never served,
// until the rebuild on the scheduler's alarm derives them again and sets off the cascade over each moved date. One
// expunged moves the same dates, told as soon as the alarm fires, and time's rows of it go by an expunging of their own.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  acceptTimeProposal,
  addParticipant,
  attest,
  attestationSeen,
  eventDateHeld,
  eventDocuments,
  eventOf,
  eventsFor,
  holdEvent,
  openTimeProposals,
  proposeToTime,
  readEvent,
  seenOrGone,
  sequence,
  setAsideTimeProposal,
  setStatus,
  splitEvent,
  TIME_PACKAGE,
  timeRebuild,
  whoWasSent,
} from "../../contract.ts";
import {
  act,
  cascadesFed,
  DAY,
  datedFact,
  document,
  entity,
  event,
  expungeDocument,
  finding,
  fireOnce,
  flagged,
  heldApart,
  onPage,
  refusedWith,
  requestId,
  testimony,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

/** The tables of time's in which a text stands anywhere. */
const standing = (s: DurableObjectState, text: string) =>
  s.storage.sql
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%substrate%time%'")
    .toArray()
    .map(({ name }) => String(name))
    .filter((name) => JSON.stringify(s.storage.sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(text));

/** The tombstones that time left. */
const left = (s: DurableObjectState) =>
  kernelStore.tombstones(heldApart(s), 0, 100).tombstones.filter(({ owner }) => owner === TIME_PACKAGE.name);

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
    assert.deepEqual(value(await act(w, whoWasSent, { event: held.id })), {
      sentTo: [],
      copied: [],
      present: [],
      removed: [],
    });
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
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "an expunged document's dates and words are gone once no hold keeps them, and each date it moved is told once, before an act":
    async (s) => {
      const w = await world(s);
      const [facts, words, other] = [document(w, true), document(w), document(w)];
      const heldFrom = (fact: string, passage: unknown) =>
        wrote(w, holdEvent, {
          ...{ kind: "meeting", status: "scheduled", concerns: [], within: null, where: { stated: "Canal Room" } },
          attestation: { datedFact: fact, passage },
        });
      const fact = (await datedFact(w, facts, "2026-11-05")).id;
      const first = await heldFrom(fact, onPage(facts, 7));
      const second = await heldFrom((await datedFact(w, other, "2026-11-06")).id, onPage(words, 8));
      await wrote(w, attest, { event: second.id, attestation: testimony("I was there.", "2026-11-02") });
      const proposal = { datedFact: { passage: onPage(words, 9), kind: "meeting", value: "2026-11-07" } };
      value(await act(w, proposeToTime, { request: requestId(1), proposal }, w.ctx.assistant));
      const standsIn = (text: string) => standing(s, text);
      for (const text of ["Canal Room", "page 7", "page 8", "page 9", "2026-11-05", "2026-11-07"])
        assert.notDeepEqual(standsIn(text), [], text);
      const before = cascadesFed(w).length;
      await expungeDocument(w, facts, { ground: "unlawful_to_hold" });
      await expungeDocument(w, words, { ground: "confidential" });
      w.holds.add(words);

      const [gone, unseen] = [first, second].map(({ attestations }) => attestations[0]?.id);
      assert.ok(gone !== undefined && unseen !== undefined);
      refusedWith(await act(w, readEvent, { event: first.id }), "event_unknown");
      const { cascade } = await wrote(w, attest, { event: second.id, attestation: testimony("So was I.") });
      assert.deepEqual(cascade.unreached, [], "the act moved nothing itself");
      const told = [
        ["date_moved", second.id],
        ["date_moved", first.id],
      ];
      assert.deepEqual(cascadesFed(w).slice(before), told.slice(0, 1), "what the expunging moved is told first");
      await fireOnce(w);
      assert.deepEqual(cascadesFed(w).slice(before), told);
      assert.deepEqual(["page 7", "2026-11-05", fact].map(standsIn), [[], [], []], "nor the fact's id, a digest of it");
      assert.deepEqual(
        [gone, unseen].map((id) => attestationSeen(w.time, w.ctx.ann, id)),
        [false, false],
      );
      assert.deepEqual(
        [w.ctx.ann, w.ctx.bo].map((ctx) => seenOrGone(w.time, ctx, gone, [])),
        [true, false],
        "what was told of a document limited since stays with whom it was limited to",
      );
      assert.notDeepEqual(standsIn("page 8"), [], "the hold keeps the rows");

      w.holds.clear();
      await fireOnce(w);
      assert.notDeepEqual(standsIn("page 8"), [], "it is tried again a day later");
      await w.purgeBundle(words);
      w.clock.advance(DAY);
      await fireOnce(w);
      for (const text of ["Canal Room", "page 8", "page 9", "2026-11-07"]) assert.deepEqual(standsIn(text), [], text);
      assert.equal(attestationSeen(w.time, w.ctx.ann, unseen), false, "its fact stands in another document");
      assert.equal(value(await act(w, readEvent, { event: second.id })).when?.value, "2026-11-02");
      assert.deepEqual(cascadesFed(w).slice(before), told, "each is told once");
      assert.deepEqual(
        [...new Set(left(s).map(({ key, ground, by }) => [key.document, ground.ground, by].join(" ")))],
        [`${facts} unlawful_to_hold ${w.ctx.admin.caller}`, `${words} confidential ${w.ctx.admin.caller}`],
      );
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "of a decided proposal an expunging takes only what cites the document itself, and leaves its tombstone": async (
    s,
  ) => {
    const w = await world(s);
    const [gone, stands] = [document(w), document(w)];
    const taken = async (proposed: string, content: string) => {
      const dated = (on: string) => ({ datedFact: { passage: onPage(on, 4), kind: "meeting", value: "2026-11-07" } });
      const given = { request: requestId(1), proposal: dated(proposed) };
      const { proposal } = value(await act(w, proposeToTime, given, w.ctx.assistant));
      await wrote(w, setAsideTimeProposal, { proposal, reason: "Not what page 4 says." });
      await wrote(w, acceptTimeProposal, { proposal, taken: { uptake: "edited", content: dated(content) } });
      return () =>
        s.storage.sql
          .exec(`SELECT * FROM "${standing(s, proposal).find((name) => name.endsWith("proposal"))}"`)
          .toArray()
          .filter(({ id }) => id === proposal)
          .map((row) => [row.proposal, row.uptake, row.aside_reason].map((part) => String(part).includes("page 4")));
    };
    const first = await taken(gone, stands);
    await expungeDocument(w, gone, { ground: "unlawful_to_hold" });
    await fireOnce(w);
    assert.deepEqual(first(), [[false, true, false]]);
    const apart = { request: null, after: null, limit: 9, aside: true };
    assert.deepEqual(value(await act(w, openTimeProposals, apart)).items, [], "nor is one emptied told of");
    assert.deepEqual(
      left(s).map(({ key }) => key.document),
      [gone],
      "though no row stood under the document",
    );

    const other = document(w);
    const second = await taken(stands, other);
    await expungeDocument(w, other, { ground: "unlawful_to_hold" });
    await fireOnce(w);
    assert.deepEqual(second(), [[true, false, true]]);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "in a copy taken before an expunging was told of, an act tells of every date it moved": async (s) => {
    const old = await world(s);
    const [facts, words, other] = [document(old), document(old), document(old)];
    const heldFrom = async (document: string, passage: unknown) => {
      const { id } = await wrote(old, holdEvent, {
        ...{ kind: "meeting", status: "scheduled", concerns: [], within: null, where: null },
        attestation: { datedFact: (await datedFact(old, document, "2026-11-05")).id, passage },
      });
      await wrote(old, attest, { event: id, attestation: testimony("I was there.", "2026-11-02") });
      return id;
    };
    const byFact = await heldFrom(facts, null);
    const byPassage = await heldFrom(other, whole(facts));
    const byWords = await heldFrom(other, whole(words));
    for (const document of [facts, words]) await expungeDocument(old, document, { ground: "unlawful_to_hold" });
    const copy = takeCopy(kernelStore, s, old.store, TIME_PACKAGE.name);
    await s.storage.deleteAll();
    const w = await world(s);
    putBack(kernelStore, w.store, TIME_PACKAGE.name, copy);
    rebuilt(timeRebuild(w.time));

    const before = cascadesFed(w).length;
    const told = () =>
      cascadesFed(w)
        .slice(before)
        .map(([, event]) => event);
    await wrote(w, attest, { event: byFact, attestation: testimony("So was I.") });
    assert.deepEqual(told().toSorted(), [byFact, byPassage, byWords].toSorted());
    await wrote(w, attest, { event: byWords, attestation: testimony("So was I.") });
    await fireOnce(w);
    assert.deepEqual(told().toSorted(), [byFact, byPassage, byWords].toSorted(), "each is told once");
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "in a copy, a purge that nothing had told of yet is told of once, and one told of before is not told of again":
    async (s) => {
      const old = await world(s);
      const heldFrom = async (fact: string, passage: string | null) => {
        const { id } = await wrote(old, holdEvent, {
          ...{ kind: "meeting", status: "scheduled", concerns: [], within: null, where: null },
          attestation: {
            datedFact: (await datedFact(old, fact, "2026-11-05")).id,
            passage: passage === null ? null : whole(passage),
          },
        });
        await wrote(old, attest, { event: id, attestation: testimony("I was there.", "2026-11-02") });
        return id;
      };
      const [stands, ...purged] = [document(old), document(old), document(old), document(old), document(old)];
      const [toldFact, toldWords, newFact, newWords] = purged as [string, string, string, string];
      const before = [await heldFrom(toldFact, null), await heldFrom(stands, toldWords)];
      const since = [await heldFrom(newFact, null), await heldFrom(stands, newWords)];
      for (const one of [toldFact, toldWords]) await old.purgeBundle(one);
      await fireOnce(old);
      for (const one of [newFact, newWords]) await old.purgeBundle(one);
      const copy = takeCopy(kernelStore, s, old.store, TIME_PACKAGE.name);
      await s.storage.deleteAll();
      const w = await world(s);
      putBack(kernelStore, w.store, TIME_PACKAGE.name, copy);
      rebuilt(timeRebuild(w.time));

      const fed = cascadesFed(w).length;
      for (const event of before) await wrote(w, attest, { event, attestation: testimony("So was I.") });
      assert.deepEqual(cascadesFed(w).slice(fed), [], "it was told of before the copy was taken");
      await fireOnce(w);
      await fireOnce(w);
      const told = cascadesFed(w).slice(fed);
      assert.deepEqual(told.map(([, event]) => event).toSorted(), since.toSorted());
      for (const event of since) assert.equal(eventDateHeld(w.time, event)?.value, "2026-11-02");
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
