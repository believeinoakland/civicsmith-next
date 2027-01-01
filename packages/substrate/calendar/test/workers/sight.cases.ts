// Sight in what is placed and expected: an instance's stages are read from the items and dates the call may see, and an
// item it may not see is as one never placed.
import assert from "node:assert/strict";
import { findIn, neighbours, relationshipsRemoved } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { read, run, sql, tombstones } from "@civicsmith/kernel-store";
import { attest, chooseGoverning, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  CALENDAR_PACKAGE,
  calendarExpungedUnderHold,
  declareProgression,
  dischargeStage,
  expectedMeetings,
  holdRecurrence,
  instancesFor,
  overdueRaised,
  placeInStage,
  placingsIn,
  placingsOf,
  progressionOf,
  progressionsHolding,
  proposeDeadline,
  readInstance,
  readProgression,
  registerInForceResolver,
  takeOutOfStage,
  withdrawRecurrence,
} from "../../contract.ts";
import { PLACEMENT, RAISED, RECURRENCE } from "../../src/tables.ts";
import {
  act,
  DAY,
  datedFact,
  document,
  entity,
  event,
  expungeDocument,
  fireOnce,
  givesWay,
  heldApart,
  onPage,
  refusedWith,
  UNCHECKED,
  value,
  type World,
  whole,
  world,
  writing,
  wrote,
} from "./support.ts";

/** An event Ann holds from two dated facts of a document restricted to her project, which Bo may not see. */
async function hiddenEvent(w: World) {
  const hidden = document(w, true);
  const first = await datedFact(w, hidden, "2026-11-01", "meeting", "B", 1);
  const second = await datedFact(w, hidden, "2026-11-03", "meeting", "B", 2);
  const held = await wrote(w, holdEvent, {
    kind: "meeting",
    status: "scheduled",
    attestation: { datedFact: first.id, passage: null },
    where: null,
    concerns: [],
    within: null,
  });
  return wrote(w, attest, { event: held.id, attestation: { datedFact: second.id, passage: null } });
}

/** Meetings, each followed by its minutes within ten days. */
const MEETINGS = {
  key: "meetings",
  name: "Meetings",
  follows: ["body"],
  stages: [
    { key: "meeting", name: "meeting", after: [], holds: "one", timing: null, required: "always" },
    {
      key: "minutes",
      name: "minutes",
      after: ["meeting"],
      holds: "any",
      timing: { due: "after", amount: 10, unit: "days" },
      required: "always",
    },
  ],
  basis: null,
  revises: null,
} as const;

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:v0nj5a — An instance's grade, missing stages and overdue stages are derived on every read and never stored
  "an instance's stages are read from the items and dates the call may see": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await wrote(w, declareProgression, MEETINGS);
    const held = await hiddenEvent(w);
    refusedWith(
      await act(
        w,
        placeInStage,
        { progression: "meetings", entity: council, stage: "meeting", item: held.id, reason: "It is so." },
        w.ctx.bo,
      ),
      "event_unknown",
    );
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: held.id,
      reason: "It is so.",
    });
    const asAnn = value(await act(w, readInstance, { progression: "meetings", entity: council }));
    assert.deepEqual(
      asAnn.stages.map((one) => [one.stage, one.state, one.placed]),
      [
        ["meeting", "present", [held.id]],
        ["minutes", "overdue", []],
      ],
    );
    assert.equal(asAnn.grade?.letter, "B");
    const asBo = value(await act(w, readInstance, { progression: "meetings", entity: council }, w.ctx.bo));
    assert.deepEqual(
      [asBo.stages.map((one) => [one.stage, one.state, one.placed, one.due]), asBo.grade],
      [
        [
          ["meeting", "not_yet_due", [], null],
          ["minutes", "not_yet_due", [], null],
        ],
        null,
      ],
      "an item Bo may not see is not placed to him, and no date or grade of it reaches him",
    );
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a definition's basis is withheld, statement and all, from whoever may not see the document or the norm it cites":
    async (s) => {
      const w = await world(s, {
        before: (calendar) =>
          value(
            registerInForceResolver(calendar, (ctx) => ({
              ok: true,
              value: ctx.caller === "bo" ? null : { inForce: "out", version: null, removed: [] },
            })),
          ),
      });
      const byDocument = { statement: "The mayor's letter says so.", cites: whole(document(w, true)) };
      const byNorm = { statement: "The policy says so.", cites: { norm: "NORM-2026-0001" } };
      await wrote(w, declareProgression, { ...MEETINGS, basis: byDocument });
      await wrote(w, declareProgression, { ...MEETINGS, name: "All meetings", basis: byNorm, revises: 1 });
      const read = async (version: number, ctx: CallContext) =>
        value(await act(w, readProgression, { key: "meetings", version }, ctx));
      for (const [version, basis] of [
        [1, byDocument],
        [2, byNorm],
      ] as const) {
        const held = await read(version, w.ctx.ann);
        assert.deepEqual(held.basis, basis);
        assert.deepEqual(await read(version, w.ctx.bo), { ...held, basis: { withheld: true } });
      }
      const council = await entity(w, "body", "Harbor Council");
      const at = { progression: "meetings", entity: council };
      const { id: item } = await event(w, "meeting", "2026-11-02");
      await wrote(w, placeInStage, { ...at, stage: "meeting", item, reason: "It is so." });
      await fireOnce(w);
      const told = async (ctx: CallContext) => {
        const minutes = value(await act(w, readInstance, at, ctx)).stages[1];
        return [minutes?.state, minutes?.why, value(overdueRaised(w.calendar, ctx, null, 10)).items.length];
      };
      assert.deepEqual(await told(w.ctx.ann), ["undetermined", "basis_undetermined", 0]);
      assert.deepEqual(await told(w.ctx.bo), ["overdue", null, 1], "as it would with no norm named");
      const again = {
        ...MEETINGS,
        name: "All meetings",
        basis: { ...byDocument, cites: whole(document(w)) },
        revises: 2,
      };
      const { definition, wrote: written } = await wrote(w, declareProgression, again, w.ctx.bo);
      assert.deepEqual([definition.basis, written], [{ withheld: true }, false]);
    },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what was read out of an expunged document is gone once no hold keeps it, and what stands on it still stands": async (
    s,
  ) => {
    const w = await world(s);
    const [council, board, excused] = [
      await entity(w, "body", "Harbor Council"),
      await entity(w, "body", "Harbor Board"),
      await entity(w, "body", "Harbor Panel"),
    ];
    const [doc, other] = [document(w), document(w)];
    const basis = { statement: "The rules on their fourth page.", cites: onPage(doc, 4) };
    await wrote(w, declareProgression, { ...MEETINGS, basis });
    const meetingOf = async (entity: string, on: string) => {
      const attestation = { datedFact: (await datedFact(w, doc, on)).id, passage: null };
      const given = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
      const { id } = await wrote(w, holdEvent, { ...given, attestation });
      const reason = "It is so.";
      await wrote(w, placeInStage, { progression: "meetings", entity, stage: "meeting", item: id, reason });
      return id;
    };
    await meetingOf(council, "2026-11-04");
    const stated = { datedFact: (await datedFact(w, other, "2026-11-05")).id, passage: null };
    await wrote(w, attest, { event: await meetingOf(board, "2026-11-05"), attestation: stated });
    const skipped = { progression: "meetings", entity: excused, stage: "minutes", document: onPage(doc, 5) };
    await wrote(w, dischargeStage, { ...skipped, reason: "None were taken." });
    const meets = { body: council, rule: "FREQ=WEEKLY;BYDAY=WE", start: "2026-01-07", zone: "America/Los_Angeles" };
    await wrote(w, holdRecurrence, { ...meets, from: { observed: onPage(doc, 6) } });
    await fireOnce(w);
    const raised = value(overdueRaised(w.calendar, w.ctx.ann, null, 10));
    const { next: first } = value(overdueRaised(w.calendar, w.ctx.ann, null, 1));
    assert.deepEqual(
      raised.items.map((one) => [one.entity, one.derivation.fromWhen.value, one.derivation.due.value]),
      [
        [council, "2026-11-04", "2026-11-14"],
        [board, "2026-11-05", "2026-11-15"],
      ],
    );

    /** The rows of calendar's tables in which a text stands. */
    const standing = (text: string) =>
      s.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%substrate%calendar%'")
        .toArray()
        .flatMap(({ name }) => s.storage.sql.exec(`SELECT * FROM "${name}"`).toArray())
        .filter((row) => JSON.stringify(row).includes(text)).length;
    const read = async () => {
      const [flow, instance] = [
        value(await act(w, readProgression, { key: "meetings", version: null })),
        value(await act(w, readInstance, { progression: "meetings", entity: excused })),
      ];
      return [flow.version, flow.by, flow.stages.length, flow.basis, instance.stages[1]?.state];
    };
    const basisGone = [1, "ann", 2, { withheld: true }, "skipped_with_exception"];
    await expungeDocument(w, doc, { ground: "confidential" });
    w.holds.add(other);
    await fireOnce(w);
    assert.deepEqual(["page 5", "page 6", "BYDAY=WE", "2026-11-04", "2026-11-14"].map(standing), [0, 0, 0, 0, 0]);
    assert.ok(standing("page 4") > 0, "a definition belongs to no document, so any hold keeps it");
    assert.deepEqual(await read(), basisGone, "and it is shown to nobody meanwhile");

    await w.purgeBundle(doc);
    w.holds.clear();
    w.clock.advance(DAY);
    await fireOnce(w);
    assert.deepEqual(["page 4", "fourth page"].map(standing), [0, 0]);
    assert.deepEqual(await read(), basisGone);
    const found = findIn(w.reader, w.ctx.ann, CALENDAR_PACKAGE.name, {
      ...{ types: null, terms: null, entities: null, documents: null, fields: [], on: null },
      ...{ order: null, after: null, limit: 10 },
    });
    assert.deepEqual(value(found).items, [], "a search answers neither anew");
    assert.deepEqual(
      [raised.next, first, null].map((after) => value(overdueRaised(w.calendar, w.ctx.ann, after, 10)).items),
      [[], raised.items.slice(1), raised.items.slice(1)],
      "what was raised is read on from, and stands as it was where another document gives the day",
    );
    const left = tombstones(heldApart(s), 0, 100).tombstones.filter(({ owner }) => owner === CALENDAR_PACKAGE.name);
    assert.deepEqual(
      left.map(({ table, key, ground, by }) => [table, key, ground.ground, by]),
      [
        ["recurrence", { document: doc }],
        ["definition", { progression: "meetings", version: 1 }],
        ["gone_document", { document: doc }],
      ].map((one) => [...one, "confidential", w.ctx.admin.caller]),
    );
  },

  // canon:2fvj3r — Expunging
  "the day an expunged document gave can't be counted back from the day its stage was found overdue": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const stages = MEETINGS.stages.map((one) => ({ ...one, holds: "any" }));
    await wrote(w, declareProgression, { ...MEETINGS, stages });
    const [doc, other] = [document(w), document(w)];
    const given = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
    for (const [from, on] of [
      [other, "2026-12-13"],
      [doc, "2026-12-12"],
      [doc, "2026-12-13"],
    ] as const) {
      const attestation = { datedFact: (await datedFact(w, from, on)).id, passage: null };
      const { id: item } = await wrote(w, holdEvent, { ...given, attestation });
      const at = { progression: "meetings", entity: council, stage: "meeting" };
      await wrote(w, placeInStage, { ...at, item, reason: "It is so." });
    }
    for (let day = 0; day < 4; day++) {
      await fireOnce(w);
      w.clock.advance(DAY);
    }
    const raised = value(overdueRaised(w.calendar, w.ctx.ann, null, 10)).items;
    assert.deepEqual(
      raised.map(({ day, derivation }) => [day, derivation.fromWhen.value]),
      [["2026-12-24", "2026-12-13"]],
    );
    const days = () =>
      value(read(heldApart(s), sql`SELECT day FROM ${RAISED} ORDER BY position`)).map((one) => one.day);
    assert.deepEqual(days(), ["2026-12-23", "2026-12-24", "2026-12-24"]);
    await expungeDocument(w, doc, { ground: "unlawful_to_hold" });
    await fireOnce(w);
    assert.deepEqual(days().slice(0, 3), ["", "2026-12-24", ""]);
    assert.deepEqual(value(overdueRaised(w.calendar, w.ctx.ann, null, 10)).items, raised);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a basis expunged as unlawful to hold while a hold stands is told to the package that keeps the holds": async (s) => {
    const w = await world(s);
    const [doc, other] = [document(w), document(w)];
    await wrote(w, declareProgression, { ...MEETINGS, basis: { statement: "The rules say so.", cites: whole(doc) } });
    w.holds.add(other);
    await expungeDocument(w, doc, { ground: "unlawful_to_hold" });
    await fireOnce(w);
    const { expunged, next } = calendarExpungedUnderHold(w.calendar, null, 10);
    assert.deepEqual(
      expunged.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
      [[null, "unlawful_to_hold", w.ctx.admin.caller, "in_place"]],
    );
    assert.equal(next, expunged[0]?.position);
    assert.deepEqual(calendarExpungedUnderHold(w.calendar, next, 10), { expunged: [], next });
  },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:tnxf4b — The removal of cited material is never silent
  "what was read in a file that gave way is hidden at once and goes once no hold keeps it, whoever may see the letter is told so, and what is read in the copy stays":
    async (s) => {
      const w = await world(s);
      const [letter, other, confidence, unlawful] = [document(w), document(w), document(w), document(w)];
      await expungeDocument(w, confidence, { ground: "confidential" });
      await expungeDocument(w, unlawful, { ground: "unlawful_to_hold" });
      const [council, excused] = [await entity(w, "body", "Harbor Council"), await entity(w, "body", "Harbor Panel")];
      const at = { progression: "meetings", entity: council };
      const basis = { statement: "The rules on their fourth page.", cites: onPage(letter, 4) };
      await wrote(w, declareProgression, { ...MEETINGS, basis });
      w.passages.set(letter, "untold");
      const skipped = { ...at, entity: excused, stage: "minutes", document: onPage(letter, 5) };
      await wrote(w, dischargeStage, { ...skipped, reason: "None were taken." });
      w.passages.clear();
      const meets = { body: council, rule: "FREQ=WEEKLY;BYDAY=WE", start: "2026-01-07", zone: "America/Los_Angeles" };
      await wrote(w, holdRecurrence, { ...meets, from: { observed: onPage(letter, 6) } });
      const sealed = document(w, true);
      await wrote(w, holdRecurrence, { ...meets, body: excused, from: { observed: onPage(sealed, 1) } });
      const stated = async (on: string) => ({ datedFact: (await datedFact(w, letter, on)).id, passage: null });
      const meeting = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
      const { id: item } = await wrote(w, holdEvent, { ...meeting, attestation: await stated("2026-11-04") });
      await wrote(w, placeInStage, { ...at, stage: "meeting", item, reason: "It is so." });
      await fireOnce(w);

      const standing = (text: string) =>
        s.storage.sql
          .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%substrate%calendar%'")
          .toArray()
          .flatMap(({ name }) => s.storage.sql.exec(`SELECT * FROM "${name}"`).toArray())
          .filter((row) => JSON.stringify(row).includes(text)).length;
      const read = async () => {
        const days = { body: council, from: "2026-11-01", to: "2026-11-30", sight: "own" };
        const found = findIn(w.reader, w.ctx.ann, CALENDAR_PACKAGE.name, {
          ...{ types: null, terms: null, entities: null, documents: null, fields: [], on: null },
          ...{ order: null, after: null, limit: 10 },
        });
        const stage = value(await act(w, readInstance, { ...at, entity: excused })).stages[1];
        const { basis, removed } = value(await act(w, readProgression, { key: "meetings", version: null }));
        const expected = value(await act(w, expectedMeetings, days));
        return [
          [basis, removed.map((one) => [one.document, one.on])],
          value(progressionOf(w.calendar, "meetings")).basis,
          [expected.recurrences.length, expected.removed.map((one) => [one.document, one.on])],
          value(found).items.length,
          [stage?.state, stage?.unchecked],
        ];
      };
      const raised = () =>
        value(overdueRaised(w.calendar, w.ctx.ann, null, 10)).items.map(({ derivation }) => derivation.fromWhen.value);
      const dayNow = () => new Date(w.clock.now()).toISOString().slice(0, 10);
      const excusing = ["skipped_with_exception", undefined];
      assert.deepEqual(await read(), [[basis, []], basis, [1, []], 3, ["skipped_with_exception", UNCHECKED]]);
      assert.deepEqual(raised(), ["2026-11-04"]);

      // It gives way while a hold stands in the team: hidden before anything is removed, the stage excused as before.
      w.holds.add(other);
      w.clock.advance(1000);
      await givesWay(w, letter, confidence);
      const withheld = { withheld: true };
      const told = [[letter, dayNow()]];
      // The progression is found by what is left of it, and the recurrence isn't, since nothing of it is.
      const hidden = [[withheld, told], withheld, [0, told], 2, excusing];
      assert.deepEqual(await read(), hidden);

      // The meeting, which the letter alone attested, is read again in the copy, on another day now, in the very
      // millisecond in which the copy took the file's place. What is of no document waits, and only that.
      refusedWith(await act(w, attest, { event: item, attestation: await stated("2026-11-05") }), "event_unknown");
      const again = await wrote(w, holdEvent, { ...meeting, attestation: await stated("2026-11-05") });
      await wrote(w, placeInStage, { ...at, stage: "meeting", item: again.id, reason: "The copy says so." });
      await fireOnce(w);
      assert.deepEqual(await read(), hidden);
      assert.deepEqual(["page 5", "page 6", "2026-11-04", "2026-11-14"].map(standing), [0, 0, 0, 0]);
      assert.equal(standing("page 4"), 1);
      w.clock.advance(DAY);
      await fireOnce(w);
      assert.deepEqual([raised(), standing("page 4")], [["2026-11-05"], 1]);

      // Read again in the copy, which gives way in its turn while the act waits: it is judged by the last.
      let asked = 0;
      w.meanwhile.run = async () => {
        asked += 1;
        w.clock.advance(1000);
        await givesWay(w, letter, confidence);
        w.meanwhile.run = async () => void (asked += 1);
      };
      const revised = { ...basis, statement: "The rules in the copy." };
      await wrote(w, declareProgression, { ...MEETINGS, name: "All meetings", basis: revised, revises: 1 });
      assert.equal(asked, 2, "the record is asked again of the file that stands");
      await wrote(w, holdRecurrence, { ...meets, from: { observed: onPage(letter, 6) } });
      // The basis is filled again. One recurrence read again doesn't say that no other went, so that is still told.
      const anew = [[revised, []], revised, [1, told], 3, excusing];
      assert.deepEqual(await read(), anew);

      // Once the hold has ended, what was read in the old files goes and the rest stays.
      w.holds.clear();
      w.clock.advance(DAY);
      await fireOnce(w);
      assert.deepEqual([standing("fourth page"), standing("in the copy")], [0, 1]);
      assert.deepEqual(await read(), anew);
      assert.deepEqual(calendarExpungedUnderHold(w.calendar, null, 10).expunged, []);

      // An act that no hold stops takes it though one stands, and tells so.
      w.holds.add(letter);
      await givesWay(w, letter, unlawful);
      await fireOnce(w);
      const gone = [[withheld, [[letter, dayNow()]]], withheld, [0, [[letter, dayNow()]]], 2, excusing];
      assert.deepEqual([await read(), standing("in the copy"), standing("page 6")], [gone, 0, 0]);
      assert.deepEqual(
        calendarExpungedUnderHold(w.calendar, null, 10).expunged.map(({ over, ground, hold }) => [over, ground, hold]),
        [null, letter].map((over) => [over, "unlawful_to_hold", "in_place"]),
      );

      // Of a letter kept to one project only who may see it is told, and nobody in the whole team's sight. On a body, who
      // sees a letter but not what went from it on a confidence isn't told either.
      await givesWay(w, sealed, unlawful);
      const toldTo = async (ctx: typeof w.ctx.ann, sight: "own" | "team", body = excused) => {
        const days = { body, from: "2026-11-01", to: "2026-11-30", sight };
        return value(await act(w, expectedMeetings, days, ctx)).removed.map((one) => one.document);
      };
      const each = async () => [
        await toldTo(w.ctx.ann, "own"),
        await toldTo(w.ctx.ann, "team"),
        await toldTo(w.ctx.bo, "own"),
      ];
      assert.deepEqual(await each(), [[sealed], [], []]);
      await fireOnce(w);
      assert.deepEqual(await each(), [[sealed], [], []]);
      const ofCouncil = async () => [await toldTo(w.ctx.ann, "own", council), await toldTo(w.ctx.bo, "own", council)];
      assert.deepEqual(await ofCouncil(), [[letter], [letter]]);
      w.confided.add(letter);
      assert.deepEqual(await ofCouncil(), [[letter], []]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "what went with a document that is gone, or stood in a stage as that document, is told to whoever could see it, before it is removed and after, until it is purged":
    async (s) => {
      const w = await world(s);
      const [doc, council] = [document(w, true), await entity(w, "body", "Harbor Council")];
      const basis = { statement: "The rules on their fourth page.", cites: onPage(doc, 4) };
      await wrote(w, declareProgression, { ...MEETINGS, basis });
      const meets = { body: council, rule: "FREQ=WEEKLY;BYDAY=WE", start: "2026-01-07", zone: "America/Los_Angeles" };
      await wrote(w, holdRecurrence, { ...meets, from: { observed: onPage(doc, 6) } });
      const at = { progression: "meetings", entity: council };
      await wrote(w, placeInStage, { ...at, stage: "minutes", item: doc, reason: "It is so." });
      const told = async (ctx = w.ctx.ann) => {
        const days = { body: council, from: "2026-11-01", to: "2026-11-30", sight: "own" };
        const found = findIn(w.reader, ctx, CALENDAR_PACKAGE.name, {
          ...{ types: ["progression" as never], terms: null, entities: null, documents: null, fields: [], on: null },
          ...{ order: null, after: null, limit: 10 },
        });
        return [
          value(await act(w, readProgression, { key: "meetings", version: null }, ctx)).removed,
          value(await act(w, expectedMeetings, days, ctx)).removed,
          value(await act(w, readInstance, at, ctx)).stages[1]?.removed,
          value(await act(w, placingsIn, { ...at, after: null, limit: 9 }, ctx)).removed,
          value(found).items.length,
        ];
      };
      const nothing = [[], [], [], [], 0];
      assert.deepEqual([await told(), await told(w.ctx.bo)], [[[], [], [], [], 1], nothing]);
      await expungeDocument(w, doc, { ground: "confidential" });
      const note = [{ went: "document", document: doc, on: new Date(w.clock.now()).toISOString().slice(0, 10) }];
      const each = [[note, note, note, note, 0], nothing];
      assert.deepEqual([await told(), await told(w.ctx.bo)], each);
      await fireOnce(w);
      assert.deepEqual([await told(), await told(w.ctx.bo)], each);
      await w.purgeBundle(doc);
      assert.deepEqual([await told(), await told(w.ctx.bo)], [nothing, nothing]);
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
  "a stage timed from the older day that is left of an event, by a norm of which something went, says so, and what the scan keeps doesn't":
    async (s) => {
      const ofNorm = { went: "passage", document: "DOC-2026-9999" as Id<string>, on: "2026-12-01" } as const;
      const w = await world(s, {
        before: (calendar) =>
          value(
            registerInForceResolver(calendar, ({ caller }) => ({
              ok: true,
              value: { inForce: "in", version: null, removed: caller === "ann" ? [ofNorm] : [] },
            })),
          ),
      });
      const [council, letter, other] = [await entity(w, "body", "Harbor Council"), document(w, true), document(w)];
      await expungeDocument(w, other, { ground: "unlawful_to_hold" });
      const basis = { statement: "The open meetings act.", cites: { norm: "NORM-2026-0001" } };
      await wrote(w, declareProgression, { ...MEETINGS, basis });
      const item = (await event(w, "meeting", "2026-11-04")).id;
      const attestation = { datedFact: (await datedFact(w, letter, "2026-12-20")).id, passage: null };
      const moved = await wrote(w, attest, { event: item, attestation });
      const governs = moved.attestations.at(-1)?.id;
      await wrote(w, chooseGoverning, { event: item, attestation: governs, reason: "It was moved." });
      const at = { progression: "meetings", entity: council };
      await wrote(w, placeInStage, { ...at, stage: "meeting", item, reason: "It is so." });
      const alone = { kind: "meeting", status: "scheduled", attestation, where: null, concerns: [], within: null };
      const lone = (await wrote(w, holdEvent, alone)).id;
      const board = { progression: "meetings", entity: await entity(w, "body", "Pilot Board") };
      await wrote(w, placeInStage, { ...board, stage: "meeting", item: lone, reason: "It is too." });
      /** How many placings are listed, and what is told of the rest: there, and of a walk from the board. */
      const listed = async (ctx = w.ctx.ann) => {
        const page = value(await act(w, placingsIn, { ...board, after: null, limit: 9 }, ctx));
        const asked = { node: board.entity as Id<string>, kinds: null };
        return [page.items.length, page.removed, relationshipsRemoved(w.reader, ctx, CALENDAR_PACKAGE.name, asked)];
      };
      assert.deepEqual(
        [await listed(), await listed(w.ctx.bo)],
        [
          [1, [], []],
          [0, [], []],
        ],
      );
      const lead = { basis: "dependency", precedes: item, lead: 3, why: "The agenda." };
      const told = async (ctx = w.ctx.ann) => {
        const [, minutes] = value(await act(w, readInstance, at, ctx)).stages;
        const proposed = value(await act(w, proposeDeadline, { ask: lead }, ctx)) as { readonly removed?: unknown };
        const raised = value(overdueRaised(w.calendar, ctx, null, 10)).items.map(({ removed }) => removed);
        return [minutes?.state, minutes?.removed, proposed.removed, raised];
      };
      await fireOnce(w);
      assert.deepEqual(await told(), ["not_yet_due", [], [], []]);
      const bos = await told(w.ctx.bo);
      assert.deepEqual(bos, ["overdue", [], [], [[]]], "raised for Bo by the day Bo reads");

      w.clock.advance(1000);
      await givesWay(w, letter, other);
      w.clock.advance(DAY);
      await fireOnce(w);
      const ofEvent = { went: "passage", document: letter, on: "2026-12-21" };
      assert.deepEqual(await told(), ["overdue", [ofEvent, ofNorm], [ofEvent], [[ofEvent, ofNorm]]]);
      assert.deepEqual(
        [await listed(), await listed(w.ctx.bo)],
        [
          [0, [ofEvent], [ofEvent]],
          [0, [], []],
        ],
      );
      // What is raised is raised for everybody now, and Bo, who may not see the letter, is told nothing of it.
      assert.deepEqual(await told(w.ctx.bo), [...bos.slice(0, 3), [[]]]);
      const kept = value(read(heldApart(s), sql`SELECT * FROM ${RAISED}`));
      assert.ok(kept.length > 0 && !JSON.stringify(kept).includes("went"), "no note is kept");
    },

  // canon:dcw5xt — An id carries no count and is never issued again
  "a recurrence and a placement are named by ids that tell nothing of those made before": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "City Council");
    await wrote(w, declareProgression, MEETINGS);
    const meeting = await event(w, "meeting", "2026-11-02");
    const recurring = await wrote(w, holdRecurrence, {
      body: council,
      rule: "FREQ=WEEKLY;BYDAY=TH",
      start: "2026-01-08",
      zone: "America/Los_Angeles",
      from: { observed: onPage(document(w), 1) },
    });
    assert.match(recurring.id, /^RCR-2026-[a-z0-9]{16}$/);
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: meeting.id,
      reason: "It is so.",
    });
    const hops = value(
      neighbours(w.reader, w.ctx.ann, CALENDAR_PACKAGE.name, {
        node: council as Id<string>,
        kinds: null,
        at: null,
        after: null,
        limit: 10,
      }),
    );
    assert.deepEqual(
      hops.items.map((one) => one.id),
      [`${meeting.id}>${council}:meetings:meeting`],
    );
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an instance in which only what the call may not see is placed is as one nothing was placed in": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "City Council");
    await wrote(w, declareProgression, MEETINGS);
    const secret = await hiddenEvent(w);
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: secret.id,
      reason: "It is so.",
    });
    const page = async (ctx?: CallContext) =>
      value(await act(w, instancesFor, { over: [council], after: null, limit: 10 }, ctx));
    assert.equal((await page()).items.length, 1);
    assert.deepEqual(await page(w.ctx.bo), { items: [], next: null });
  },

  "the scheduler reads an instance and the instances of an entity, with no member behind it, as whoever sees all does":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "City Council");
      await wrote(w, declareProgression, MEETINGS);
      const { id: item } = await hiddenEvent(w);
      const at = { progression: "meetings", entity: council };
      const placed = await wrote(w, placeInStage, { ...at, stage: "meeting", item, reason: "It is so." });
      assert.deepEqual(value(await act(w, readInstance, at, w.ctx.scheduler)), placed);
      const over = { over: [council], after: null, limit: 10 };
      assert.deepEqual(value(await act(w, instancesFor, over, w.ctx.scheduler)), { items: [placed], next: null });
    },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  "the progressions that hold a document or an event are told by its id, each once, until it is taken out": async (
    s,
  ) => {
    const w = await world(s);
    const [council, board] = [await entity(w, "body", "City Council"), await entity(w, "body", "Harbor Board")];
    for (const key of ["meetings", "audits", "budgets"]) await wrote(w, declareProgression, { ...MEETINGS, key });
    const [doc, meeting] = [document(w, true), await event(w, "meeting", "2026-11-02")];
    const reason = "It is so.";
    const place = (progression: string, over: string, item: string) =>
      wrote(w, placeInStage, { progression, entity: over, stage: "minutes", item, reason });
    await place("meetings", council, doc);
    await place("meetings", board, doc);
    await place("audits", council, doc);
    await place("budgets", council, meeting.id);
    assert.deepEqual(progressionsHolding(w.calendar, w.ctx.ann, doc as Id<string>), ["audits", "meetings"]);
    assert.deepEqual(progressionsHolding(w.calendar, w.ctx.ann, meeting.id), ["budgets"]);
    const out = { progression: "audits", entity: council, stage: "minutes", item: doc, reason };
    await wrote(w, takeOutOfStage, out);
    assert.deepEqual(progressionsHolding(w.calendar, w.ctx.ann, doc as Id<string>), ["meetings"]);
  },

  // canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
  "a placement of an event merged since, and merged again, is walked and told from the event it now stands as": async (
    s,
  ) => {
    const w = await world(s);
    const council = await entity(w, "body", "City Council");
    await wrote(w, declareProgression, MEETINGS);
    const [placed, second, third] = [
      await event(w, "meeting", "2026-11-02"),
      await event(w, "meeting", "2026-11-02"),
      await event(w, "meeting", "2026-11-02"),
    ];
    const reason = "It is so.";
    const at = { progression: "meetings", entity: council, stage: "meeting" };
    await wrote(w, placeInStage, { ...at, item: placed.id, reason });
    await wrote(w, mergeEvents, { keep: second.id, absorb: placed.id, reason });
    await wrote(w, mergeEvents, { keep: third.id, absorb: second.id, reason });
    const walked = (node: string) => {
      const ask = { node: node as Id<string>, kinds: null, at: null, after: null, limit: 10 };
      return value(neighbours(w.reader, w.ctx.ann, CALENDAR_PACKAGE.name, ask)).items.map((one) => [one.from, one.to]);
    };
    for (const node of [council, third.id]) assert.deepEqual(walked(node), [[third.id, council]]);
    for (const { id } of [placed, second, third])
      assert.deepEqual(progressionsHolding(w.calendar, w.ctx.ann, id), ["meetings"]);
  },

  // canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
  "two events placed in a stage and merged since stand there as one, and are taken out of it as one": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await wrote(w, declareProgression, {
      ...MEETINGS,
      stages: MEETINGS.stages.map((one) => ({ ...one, holds: "any" })),
    });
    const [first, second] = [await event(w, "meeting", "2026-12-01"), await event(w, "meeting", "2026-12-01")];
    const at = { progression: "meetings", entity: council, stage: "meeting", reason: "It is so." };
    for (const { id } of [first, second]) await wrote(w, placeInStage, { ...at, item: id });
    await wrote(w, mergeEvents, { keep: second.id, absorb: first.id, reason: "One meeting." });
    const again = await wrote(w, placeInStage, { ...at, item: first.id });
    assert.deepEqual([again.stages[0]?.placed, again.weakest], [[second.id], second.id]);
    const stands = async () => value(await act(w, placingsOf, { item: first.id, after: null, limit: 500 })).items;
    assert.equal((await stands()).length, 1);
    const taken = await wrote(w, takeOutOfStage, { ...at, item: first.id });
    assert.deepEqual(taken.stages[0]?.placed, []);
    assert.deepEqual(await stands(), []);
    const kept = value(
      await act(w, placingsIn, { progression: "meetings", entity: council, after: null, limit: 500 }),
    ).items;
    assert.deepEqual(
      kept.map((one) => [one.item, one.takenOut !== null]),
      [
        [second.id, true],
        [second.id, true],
      ],
    );
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an instance is answered once, a page at a time, where one entity's id goes on from another's": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "City Council");
    await wrote(w, declareProgression, MEETINGS);
    const meeting = await event(w, "meeting", "2026-11-02");
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: meeting.id,
      reason: "It is so.",
    });
    const longer = `${council}0`;
    writing(s, (tx) =>
      value(
        run(
          tx,
          sql`INSERT INTO ${PLACEMENT} (progression, entity, stage, item, counted, author, made_at) SELECT progression, ${longer}, stage, item, counted, author, made_at FROM ${PLACEMENT}`,
        ),
      ),
    );
    const page = async (after: string | null, limit: number) =>
      value(await act(w, instancesFor, { over: [council, longer], after, limit }));
    const whole = (await page(null, 10)).items.map((one) => one.entity);
    assert.deepEqual(whole, [council, longer]);
    const first = await page(null, 1);
    const second = await page(first.next, 1);
    assert.deepEqual(
      [...first.items, ...second.items].map((one) => one.entity),
      whole,
    );
    assert.equal(second.next, null);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a document the call may not see is not placed to it, and its id does not reach it": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "City Council");
    await wrote(w, declareProgression, MEETINGS);
    const held = await event(w, "meeting", "2026-11-02");
    const minutes = document(w, true);
    const instance = { progression: "meetings", entity: council };
    await wrote(w, placeInStage, { ...instance, stage: "meeting", item: held.id, reason: "It is so." });
    await wrote(w, placeInStage, { ...instance, stage: "minutes", item: minutes, reason: "It is so." });
    const minutesTo = async (ctx?: CallContext) => {
      const stage = value(await act(w, readInstance, instance, ctx)).stages.find((one) => one.stage === "minutes");
      return [stage?.state, stage?.placed];
    };
    assert.deepEqual(await minutesTo(), ["present", [minutes]]);
    assert.deepEqual(await minutesTo(w.ctx.bo), ["overdue", []], "Bo reads what he would were it never placed");
  },

  // canon:y3v11t — A canonical id is assigned at creation and never changes
  "a recurrence held under an id of the earlier form is read and withdrawn by it": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "City Council");
    const recurring = await wrote(w, holdRecurrence, {
      body: council,
      rule: "FREQ=WEEKLY;BYDAY=TH",
      start: "2026-01-08",
      zone: "America/Los_Angeles",
      from: { observed: onPage(document(w), 1) },
    });
    writing(s, (tx) => {
      value(run(tx, sql`UPDATE ${RECURRENCE} SET id = ${"rec-7"} WHERE id = ${recurring.id}`));
    });
    const asked = { body: council, from: "2026-11-01", to: "2026-11-30", sight: "own" };
    const recurrences = async () => value(await act(w, expectedMeetings, asked)).recurrences;
    assert.deepEqual(await recurrences(), ["rec-7"]);
    const reason = "Held in error.";
    assert.deepEqual(await wrote(w, withdrawRecurrence, { recurrence: "rec-7", reason }), { recurrence: "rec-7" });
    assert.deepEqual(await recurrences(), []);
  },
});
