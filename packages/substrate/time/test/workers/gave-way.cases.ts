// What time does with what it read in a letter that stays while its file gives way: hidden at once, told to whoever may
// see it, removed once no hold keeps it, and read again in the copy.
import assert from "node:assert/strict";
import { findIn, relationshipsRemoved } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cascadesSetOff } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptTimeProposal,
  addParticipant,
  attest,
  attestationSeen,
  datedFactOf,
  datedFactsFor,
  datesRemoved,
  eventDateHeld,
  eventListed,
  eventMovesGone,
  eventMovesSeen,
  eventOf,
  eventOffs,
  eventsFor,
  holdEvent,
  limitedTo,
  markDatedFactsStale,
  openTimeProposals,
  proposeToTime,
  readEvent,
  relateEvents,
  seenOrGone,
  setStatus,
  setWhere,
  statementsOf,
  TIME_PACKAGE,
  teamTime,
  timeExpungedUnderHold,
  timeline,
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
  fireOnce,
  givesWay,
  onPage,
  refusedWith,
  requestId,
  testimony,
  value,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what time read in a letter whose file gave way is hidden at once, told to who sees it, removed, and read again in the copy":
    async (s) => {
      const w = await world(s);
      const [council, clerk] = [await entity(w, "body", "Harbor Council"), await entity(w, "person", "Ines Roe")];
      const [letter, open] = [document(w, true), document(w)];
      const old = await datedFact(w, letter, "2026-11-05");
      const by = { datedFact: old.id, passage: onPage(letter, 7) };
      const kept = await event(w, "meeting", "2026-11-09", [council]);
      const own = { kind: "vote", status: "scheduled", concerns: [council], within: null, where: null };
      const alone = await wrote(w, holdEvent, { ...own, attestation: by });
      const published = await datedFact(w, open, "2026-10-10", "published");
      const sent = async (attestation: unknown) => {
        const { attestations } = await wrote(w, setStatus, { event: kept.id, status: "canceled", attestation });
        const id = attestations.at(-1)?.id;
        assert.ok(id !== undefined);
        await wrote(w, setWhere, { event: kept.id, where: { stated: "Canal Room" }, attestation: id });
        await wrote(w, addParticipant, {
          event: kept.id,
          entity: clerk,
          role: "recipient",
          attestation: id,
          vote: "aye",
        });
        return id;
      };
      const said = await sent(by);
      await wrote(w, relateEvents, { from: kept.id, to: alone.id, kind: "answers", attestation: by });
      const proposal = { datedFact: { passage: onPage(letter, 9), kind: "meeting", value: "2026-11-07" } };
      value(await act(w, proposeToTime, { request: requestId(1), proposal }, w.ctx.assistant));
      const to = limitedTo(w.time, said);

      const standing = (text: string) =>
        [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%substrate%time%'")]
          .map(({ name }) => String(name))
          .filter((name) => JSON.stringify([...s.storage.sql.exec(`SELECT * FROM "${name}"`)]).includes(text));
      const words = ["page 7", "page 9", "2026-11-05", "2026-11-07", "Canal Room", "aye", old.id];
      const whose = (entity: string) => ({ entity, kinds: null, from: null, to: null, limit: 9 });
      const reads = async (ctx: CallContext = w.ctx.ann) => ({
        kept: value(await act(w, readEvent, { event: kept.id }, ctx)),
        alone: [eventListed(w.time, ctx, alone.id), eventOffs(w.time, ctx, alone.id)],
        off: eventOffs(w.time, ctx, kept.id)?.stated,
        listed: value(
          await act(w, eventsFor, { entity: council, kinds: null, from: null, to: null, after: null, limit: 9 }, ctx),
        ).items.map(({ id }) => id),
        sent: value(await act(w, whoWasSent, { event: kept.id }, ctx)),
        gaps: [
          value(await act(w, eventsFor, { ...whose(council), after: null }, ctx)).removed,
          value(await act(w, eventsFor, { ...whose(council), kinds: ["award"], after: null }, ctx)).removed,
          value(await act(w, statementsOf, { entity: clerk, from: null, to: null, limit: 9 }, ctx)).removed,
          value(await act(w, timeline, { over: [council], from: null, to: null, limit: 9 }, ctx)).removed,
          relationshipsRemoved(w.reader, ctx, TIME_PACKAGE.name, { node: council as Id<string>, kinds: null }),
          relationshipsRemoved(w.reader, ctx, TIME_PACKAGE.name, { node: kept.id, kinds: null }),
          // Of the kinds asked alone: the letter said what an event concerned, and who was sent another.
          ...(
            [
              [council, "event_concerns"],
              [council, "event_recipient"],
              [kept.id, "event_recipient"],
              [kept.id, "event_speaker"],
            ] as const
          ).map(([node, kind]) =>
            relationshipsRemoved(w.reader, ctx, TIME_PACKAGE.name, {
              node: node as Id<string>,
              kinds: [kind as never],
            }),
          ),
        ],
        dates: await act(w, datedFactsFor, { document: letter }, ctx),
        removed: await act(w, datesRemoved, { document: letter }, ctx),
        fact: datedFactOf(w.time, ctx, old.id),
        seen: attestationSeen(w.time, ctx, said),
        once: seenOrGone(w.time, ctx, said, to),
        proposed: value(await act(w, openTimeProposals, { request: null, after: null, limit: 9 }, ctx)).items.length,
        found: value(
          findIn(w.reader, ctx, TIME_PACKAGE.name, {
            ...{ types: null, terms: null, entities: null, documents: [letter as Id<string>] },
            ...{ fields: [], on: null, order: null, after: null, limit: 9 },
          }),
        ).items.length,
      });
      const [before, hidden] = [await reads(), await reads(w.ctx.bo)];
      assert.deepEqual(
        [before.kept.status, before.kept.removed, before.removed, before.once, hidden.once],
        ["canceled", [], { ok: true, value: [] }, true, false],
      );

      // Hidden from the act on, though nothing has run, and never refused as stale.
      const fed = cascadesFed(w).length;
      await givesWay(w, letter, { ground: "confidential" });
      await givesWay(w, open, { ground: "confidential" });
      w.holds.add(letter);
      const gone = await reads();
      const removed = [{ went: "passage", document: letter, on: "2026-12-21" }];
      const { participants, status, where, when } = gone.kept;
      assert.deepEqual([participants, status, where, when?.value], [[], "scheduled", null, "2026-11-09"]);
      assert.deepEqual([gone.kept.removed, gone.kept.participantsRemoved], [removed, removed]);
      assert.deepEqual([gone.alone, gone.listed], [[null, null], [kept.id]]);
      assert.deepEqual(
        [gone.dates, gone.removed],
        [
          { ok: true, value: [] },
          { ok: true, value: removed },
        ],
      );
      assert.deepEqual(gone.sent, { sentTo: [], copied: [], present: [], removed });
      assert.deepEqual([before.gaps, hidden.gaps], [Array(10).fill([]), Array(10).fill([])]);
      assert.deepEqual(gone.gaps, [removed, [], [], ...Array(4).fill(removed), [], removed, []]);
      assert.deepEqual([gone.fact, gone.seen, gone.once, gone.proposed, gone.found], [null, false, true, 0, 0]);
      assert.deepEqual(await reads(w.ctx.bo), hidden, "nobody else's answer moves, and nothing is told them");
      w.went.told = false;
      const { removed: ofEvent, participantsRemoved } = (await reads()).kept;
      assert.deepEqual([ofEvent, participantsRemoved], [removed, []], "a person is told of as far as may be");
      w.went.told = true;
      refusedWith(eventOf(w.time, w.ctx.ann, alone.id), "event_unknown");
      assert.equal(eventDateHeld(w.time, alone.id), null);
      assert.deepEqual(teamTime(w.time, w.ctx.ann).document(open as Id<string>)?.published, []);
      assert.equal(datedFactOf(w.time, w.ctx.ann, published.id), null);

      // An act tells first what went moved, and the firing the rest, each once, by the letter.
      const { cascade } = await wrote(w, attest, { event: kept.id, attestation: testimony("So was I.") });
      assert.deepEqual(cascade.unreached, [], "the act moved nothing itself");
      await fireOnce(w);
      const told = [kept.id, alone.id].map((id) => ["date_moved", id]);
      assert.deepEqual(cascadesFed(w).slice(fed), told);
      const moves = value(cascadesSetOff(w.findings.hold, w.ctx.scheduler, "meaning", null, 100))
        .cascades.slice(fed)
        .map(({ event: { source }, at }) => ({ source, at }));
      assert.deepEqual(eventMovesGone(w.time, moves), [[letter], [letter]]);
      assert.deepEqual(
        [w.ctx.ann, w.ctx.bo].map((ctx) => eventMovesSeen(w.time, ctx, moves).join()),
        ["seen,seen", "withheld,withheld"],
      );
      for (const text of words) assert.notDeepEqual(standing(text), [], text);
      const waiting = await reads();
      assert.deepEqual({ ...waiting, kept: null }, { ...gone, kept: null });

      // What is hidden stands in nobody's way: the same date at the same place of the copy is another fact.
      const again = await datedFact(w, letter, "2026-11-05");
      const cited = { datedFact: again.id, passage: onPage(letter, 7) };
      const marked = { document: letter, facts: [old.id, again.id] };
      assert.notEqual(again.id, old.id);
      const since = await sent(cited);
      const both = await reads();
      assert.deepEqual(
        [both.kept.status, both.kept.statusBy, both.kept.where],
        ["canceled", since, { stated: "Canal Room" }],
      );
      assert.deepEqual([both.kept.removed, both.kept.participants.length], [removed, 1]);
      assert.deepEqual([value(both.dates).map(({ id }) => id), value(both.removed)], [[again.id], removed]);
      assert.equal((await wrote(w, markDatedFactsStale, marked)).marked, 1, "the old one is marked for nobody");

      // Removed once the hold is gone, and read as before.
      const held = await reads();
      w.holds.clear();
      w.clock.advance(DAY);
      await fireOnce(w);
      for (const text of ["page 9", "2026-11-07", old.id]) assert.deepEqual(standing(text), [], text);
      assert.deepEqual(await reads(), held);
      assert.deepEqual(await reads(w.ctx.bo), {
        ...hidden,
        kept: value(await act(w, readEvent, { event: kept.id }, w.ctx.bo)),
      });
      assert.deepEqual(timeExpungedUnderHold(w.time, null, 100).expunged, []);

      // The copy gives way in its turn, on a ground that no hold stops, which the package that keeps the holds is told of.
      const count = cascadesFed(w).length;
      await givesWay(w, letter, { ground: "unlawful_to_hold" });
      w.holds.add(letter);
      await fireOnce(w);
      for (const text of [...words, again.id]) assert.deepEqual(standing(text), [], text);
      assert.deepEqual(cascadesFed(w).slice(count), [["date_moved", kept.id]]);
      const last = await reads();
      const later = [{ ...removed[0], on: "2026-12-22" }];
      assert.deepEqual([last.kept.status, last.kept.removed, value(last.removed)], ["scheduled", later, later]);
      const { expunged, next } = timeExpungedUnderHold(w.time, null, 100);
      assert.deepEqual(
        expunged.map(({ over, hold, ground }) => [over, hold, ground]),
        [[letter, "in_place", "unlawful_to_hold"]],
      );
      assert.deepEqual(timeExpungedUnderHold(w.time, next, 100).expunged, []);

      // Expunged itself, the letter is seen by nobody, and whoever could see it is told so, before a run and after.
      await expungeDocument(w, letter, { ground: "unlawful_to_hold" });
      const whole = [{ went: "document", document: letter, on: "2026-12-22" }];
      for (const run of [null, fireOnce]) {
        await run?.(w);
        const end = await reads();
        assert.deepEqual(
          [end.kept.removed, end.kept.participantsRemoved, end.kept.when?.value],
          [whole, whole, "2026-11-09"],
        );
        assert.deepEqual([end.sent.removed, end.gaps], [whole, gone.gaps.map((of) => (of.length === 0 ? [] : whole))]);
        assert.deepEqual((await reads(w.ctx.bo)).gaps, hidden.gaps);
      }
      refusedWith(await act(w, datesRemoved, { document: letter }), "passage_unknown");
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "an event that lay within another, or answered it, which a letter's old file alone attested, says that something went, to who saw it":
    async (s) => {
      const w = await world(s);
      const [letter, open] = [document(w, true), document(w)];
      const by = async (id: string) => ({ datedFact: (await datedFact(w, id, "2026-11-05")).id, passage: null });
      const own = { kind: "meeting", status: "scheduled", concerns: [], within: null, where: null };
      const larger = await wrote(w, holdEvent, { ...own, attestation: await by(letter) });
      const [kept, beside] = [await event(w, "vote", "2026-11-09"), await event(w, "vote", "2026-11-10")];
      await wrote(w, relateEvents, { from: kept.id, to: larger.id, kind: "within", attestation: await by(letter) });
      await wrote(w, relateEvents, { from: beside.id, to: larger.id, kind: "answers", attestation: await by(open) });
      const read = (ctx: CallContext = w.ctx.ann) => {
        const [one, other] = [kept, beside].map(({ id }) => eventOf(w.time, ctx, id)).map(value);
        return [one?.within, one?.removed, other?.removed];
      };
      const hidden = [null, [], []];
      assert.deepEqual([read(), read(w.ctx.bo)], [[larger.id, [], []], hidden]);
      await givesWay(w, letter, { ground: "unlawful_to_hold" });
      const removed = [{ went: "passage", document: letter, on: "2026-12-21" }];
      assert.deepEqual([read(), read(w.ctx.bo)], [[null, removed, removed], hidden]);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "what is read in the copy in the very millisecond in which it took the file's place is of the copy": async (s) => {
    const w = await world(s);
    const [letter, council] = [document(w), await entity(w, "body", "Harbor Council")];
    const old = await datedFact(w, letter, "2026-11-05");
    await givesWay(w, letter, { ground: "confidential" });
    // The clock goes on once the file has given way: back to when it did.
    w.clock.advance(-1000);
    const read = await datedFact(w, letter, "2026-11-05");
    const own = { kind: "vote", status: "scheduled", concerns: [council], within: null, where: null };
    const held = await wrote(w, holdEvent, {
      ...own,
      attestation: { datedFact: read.id, passage: onPage(letter, 7) },
    });
    const propose = async (value_: string) => {
      const proposal = { datedFact: { passage: onPage(letter, 9), kind: "meeting", value: value_ } };
      return value(await act(w, proposeToTime, { request: null, proposal }, w.ctx.assistant)).proposal;
    };
    const [open, taken] = [await propose("2026-11-07"), await propose("2026-11-08")];
    const content = { datedFact: { passage: onPage(letter, 8), kind: "meeting", value: "2026-11-09" } };
    await wrote(w, acceptTimeProposal, { proposal: taken, taken: { uptake: "edited", content } });
    const reads = async () => [
      value(await act(w, datedFactsFor, { document: letter })).map(({ id, value: on }) => [id === old.id, on.value]),
      eventListed(w.time, w.ctx.ann, held.id)?.when?.value,
      value(await act(w, openTimeProposals, { request: null, after: null, limit: 9 })).items.map(({ id }) => id),
      [...s.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%substrate_time__proposal'")].flatMap(
        ({ name }) => [
          ...s.storage.sql.exec(
            `SELECT uptake ->> '$.content' IS NOT NULL AS kept FROM "${name}" WHERE uptake IS NOT NULL`,
          ),
        ],
      ),
    ];
    const own_ = [
      [
        [false, "2026-11-05"],
        [false, "2026-11-09"],
      ],
      "2026-11-05",
      [open],
      [{ kept: 1 }],
    ];
    assert.deepEqual(await reads(), own_);
    w.clock.advance(DAY);
    await fireOnce(w);
    assert.deepEqual(await reads(), own_, "it stays once what was read in the file goes");
  },
});
