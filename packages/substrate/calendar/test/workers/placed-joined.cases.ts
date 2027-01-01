// An event that only some see is placed in a stage, and joined since to one that everybody sees: who didn't know it reads
// the stage as before, and may place there what they see; and each has their own again once the two are parted.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import * as kernelStore from "@civicsmith/kernel-store";
import { attest, holdEvent, mergeEvents, partEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  CALENDAR_PACKAGE,
  declareProgression,
  instancesFor,
  type LateStageAsked,
  lateStage,
  overdueRaised,
  placeInStage,
  placingsIn,
  placingsOf,
  progressionsHolding,
  readInstance,
  takeOutOfStage,
} from "../../contract.ts";
import {
  act,
  datedFact,
  document,
  entity,
  event,
  fireOnce,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const reason = "It is so.";
const page = { after: null, limit: 10 };

/** An event, a meeting of the first of December unless told otherwise, that a limited paper alone attests. */
async function hidden(w: World, kind = "meeting", day = "2026-12-01", doc = document(w, true)) {
  const attestation = { datedFact: (await datedFact(w, doc, day)).id, passage: null };
  const given = { kind, status: "scheduled", attestation, where: null, concerns: [], within: null };
  return (await wrote(w, holdEvent, given)).id;
}

/** A body's meetings, whose minutes are due ten days after. The world begins on 21 December. */
async function begun(w: World) {
  const stage = (key: string, after: readonly string[], timing: object | null = null) => ({
    ...{ key, name: key, after, holds: "any", timing, required: "always" },
  });
  const stages = [stage("meeting", []), stage("minutes", ["meeting"], { due: "after", amount: 10, unit: "days" })];
  const flow = { key: "meetings", name: "Meetings", follows: ["body"], stages, basis: null, revises: null };
  await wrote(w, declareProgression, flow);
  return async (body: string) => {
    const council = await entity(w, "body", body);
    const own = { progression: "meetings", entity: council };
    const stagesFor = async (ctx: CallContext) => value(await act(w, readInstance, own, ctx)).stages;
    const walked = (ctx: CallContext, node: string) => {
      const asked = { node: node as Id<string>, kinds: null, at: null, ...page };
      return value(neighbours(w.reader, ctx, CALENDAR_PACKAGE.name, asked)).items;
    };
    return {
      place: (ctx: CallContext, item: string, stage = "meeting") =>
        wrote(w, placeInStage, { ...own, stage, item, reason }, ctx),
      takeOut: (ctx: CallContext, item: string) =>
        wrote(w, takeOutOfStage, { ...own, stage: "meeting", item, reason }, ctx),
      placings: async (ctx: CallContext) => value(await act(w, placingsIn, { ...own, ...page }, ctx)).items,
      placed: async (ctx: CallContext) => (await stagesFor(ctx))[0]?.placed,
      minutes: async (ctx: CallContext) => (await stagesFor(ctx))[1]?.state,
      raised: (ctx: CallContext) => {
        const { items, next } = value(overdueRaised(w.calendar, ctx, null, 50));
        const from = items.filter((one) => one.entity === council).map(({ derivation }) => derivation.from);
        return { count: from.length, from, next };
      },
      /** All that a call reads of the instance and of an event. */
      reads: async (ctx: CallContext, item: string) => ({
        stages: await stagesFor(ctx),
        instances: value(await act(w, instancesFor, { over: [council], ...page }, ctx)).items.length,
        placings: value(await act(w, placingsIn, { ...own, ...page }, ctx)),
        of: value(await act(w, placingsOf, { item, ...page }, ctx)),
        walked: [walked(ctx, council), walked(ctx, item)],
        holding: progressionsHolding(w.calendar, ctx, item as Id<string>),
      }),
    };
  };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:1t7tht — An instance is assembled by following one entity
  "what was placed as a hidden event is told to who knew it, whichever id stands, and each has their own once parted":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const body = await begun(w);
      for (const isHiddenKept of [true, false]) {
        const own = await body(isHiddenKept ? "Harbor Council" : "Parks Board");
        const [limited, open] = [await hidden(w), (await event(w)).id];
        const [keep, absorb] = isHiddenKept ? [limited, open] : [open, limited];
        await own.place(ann, limited);
        const before = await own.reads(bo, open);
        assert.deepEqual([before.instances, before.placings.items, before.holding], [0, [], []]);
        w.clock.advance(60_000);
        await wrote(w, mergeEvents, { keep, absorb, reason: "One meeting." });
        w.clock.advance(60_000);
        assert.deepEqual(await own.reads(bo, open), before);
        assert.deepEqual(await own.placed(ann), [keep]);

        // Placed by whoever isn't told that it stands there, and once alone by either id.
        for (const item of [open, limited, open])
          assert.deepEqual((await own.place(bo, item)).stages[0]?.placed, [keep]);
        for (const item of [open, limited]) await own.place(ann, item);
        const count = async () => [(await own.placings(bo)).length, (await own.placings(ann)).length];
        assert.deepEqual(await count(), [1, 2]);
        assert.deepEqual(
          (await own.placings(ann)).map(({ item, by }) => [item, by]),
          [
            [keep, ann.caller],
            [keep, bo.caller],
          ],
        );
        assert.deepEqual((await own.takeOut(bo, open)).stages[0]?.placed, []);
        assert.deepEqual(await own.placed(ann), [keep], "hers stands");

        await own.place(bo, open);
        await wrote(w, partEvents, { event: absorb, theirs: [], reason: "Two meetings." });
        assert.deepEqual([await own.placed(bo), await own.placed(ann)], [[open], [limited, open]]);
      }
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "who sees only a paper added since places the event once, where it stands twice by placings they aren't told of":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const own = await (await begun(w))("Harbor Council");
      const [keep, absorb] = [await hidden(w), await hidden(w)];
      for (const item of [keep, absorb]) await own.place(ann, item);
      w.clock.advance(60_000);
      await wrote(w, mergeEvents, { keep, absorb, reason: "One meeting." });
      await wrote(w, attest, { event: keep, attestation: testimony("I was there.") });
      assert.deepEqual(await own.placed(bo), []);
      // The clock hasn't moved since the two were joined.
      for (const item of [keep, absorb]) assert.deepEqual((await own.place(bo, item)).stages[0]?.placed, [keep]);
      assert.deepEqual([(await own.placings(bo)).length, (await own.placings(ann)).length], [1, 3]);
      assert.deepEqual(await own.placed(ann), [keep]);
    },

  // canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a stage is raised as overdue for who is told what it is timed from or held by, and ends for who took that out alone":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const body = await begun(w);
      const scan = async (day: number) => {
        w.clock.set(Date.UTC(2026, 11, day, 18));
        await fireOnce(w);
      };
      const [timed, held] = [await body("Harbor Council"), await body("Parks Board")];
      const [limited, open] = [await hidden(w), (await event(w)).id];
      const [paper, seen] = [
        await hidden(w, "publication", "2026-12-05"),
        (await event(w, "publication", "2026-12-05")).id,
      ];
      await timed.place(ann, limited);
      await held.place(ann, (await event(w)).id);
      await held.place(ann, paper, "minutes");
      const counts = () => [timed, held].map(({ raised }) => [raised(ann).count, raised(bo).count]);
      const each = [
        [1, 0],
        [0, 1],
      ];
      await scan(21);
      assert.deepEqual(counts(), each);
      const first = held.raised(bo).next;
      await wrote(w, mergeEvents, { keep: open, absorb: limited, reason: "One meeting." });
      await wrote(w, mergeEvents, { keep: seen, absorb: paper, reason: "One paper." });
      assert.deepEqual(counts(), each, "what was found before tells of no joining");
      await scan(22);
      assert.deepEqual(counts(), each);
      assert.deepEqual([await held.minutes(ann), await held.minutes(bo)], ["present", "overdue"]);

      await timed.place(bo, open);
      await scan(23);
      assert.deepEqual(counts(), [
        [1, 1],
        [0, 1],
      ]);
      const { next } = timed.raised(bo);
      await timed.takeOut(bo, open);
      assert.deepEqual(counts(), each, "it ends for him, and stands for her");
      await scan(24);
      assert.deepEqual(counts(), each);
      for (const after of [first, next]) value(overdueRaised(w.calendar, bo, after, 50));
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
  "what a stage is raised as overdue by is, for each, the first of the placings that they are told of": async (s) => {
    const w = await world(s);
    const { ann, bo } = w.ctx;
    const body = await begun(w);
    /** A body's meetings, one placed first as a hidden one and last as the open one that it is joined into. */
    const between = async (name: string) => {
      const own = await body(name);
      const [limited, other, open] = [
        await hidden(w),
        (await event(w, "meeting", "2026-12-05")).id,
        (await event(w)).id,
      ];
      await own.place(ann, limited);
      for (const item of [other, open]) await own.place(bo, item);
      w.clock.advance(60_000);
      await wrote(w, mergeEvents, { keep: open, absorb: limited, reason: "One meeting." });
      return { own, other, open };
    };
    const [stands, went] = [await between("Harbor Council"), await between("Parks Board")];
    await wrote(w, withdrawEvent, { event: went.other, reason: "My mistake." }, bo);
    w.clock.set(Date.UTC(2026, 11, 22, 18));
    await fireOnce(w);
    const from = ({ own }: typeof stands) => [own.raised(ann).from, own.raised(bo).from];
    assert.deepEqual(from(stands), [[stands.open], [stands.other]]);
    assert.deepEqual(from(went), [[went.open], []]);
    assert.deepEqual([await went.own.minutes(ann), await went.own.minutes(bo)], ["overdue", "undetermined"]);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a measure of what was late doesn't move for a hidden paper that was placed and is joined since to an open one":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const own = await (await begun(w))("Harbor Council");
      const meeting = (await event(w)).id;
      const doc = document(w, true);
      const [paper, open] = [
        await hidden(w, "publication", "2026-12-05", doc),
        (await event(w, "publication", "2026-12-05", [meeting])).id,
      ];
      await own.place(ann, meeting);
      await own.place(ann, paper, "minutes");
      const asked = {
        scope: { entity: null, progression: "meetings" },
        since: null,
        asks: { stage: "minutes", days: 10 },
      };
      const count = (ctx = bo) => {
        const at = "2026-12-21T18:00:00Z" as Instant;
        const read = lateStage(w.calendar).measure(ctx, asked as unknown as LateStageAsked, at);
        return [read?.holds, read?.of, read?.undetermined];
      };
      assert.deepEqual(count(), [0, 1, 1]);
      w.clock.advance(60_000);
      await wrote(w, mergeEvents, { keep: open, absorb: paper, reason: "One paper." });
      assert.deepEqual(count(), [0, 1, 1]);
      await w.purgeBundle(doc);
      assert.deepEqual(
        [count(ann), count()],
        [
          [0, 1, 1],
          [0, 1, 1],
        ],
        "nor once it is purged, for who saw it neither",
      );
      await own.place(bo, open, "minutes");
      assert.deepEqual(count(), [0, 1, 0]);
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy made before an item could stand twice in a stage is put back with every placing": async (s) => {
    const old = await world(s);
    const own = await (await begun(old))("Harbor Council");
    for (const item of [await hidden(old), (await event(old)).id]) await own.place(old.ctx.ann, item);
    const by = CALENDAR_PACKAGE.name;
    const name = "meaning/substrate-calendar/placement";
    const taken = takeCopy(kernelStore, s, old.store, by);
    const rows = (taken.rows[name] ?? []).map(({ counted: _, ...row }) => row);
    assert.equal(rows.length, 2);
    const copy = {
      ...taken,
      tables: taken.tables.map((one) => (one.table === "placement" ? { ...one, step: 2 } : one)),
      rows: { ...taken.rows, [name]: rows },
    };
    await s.storage.deleteAll();
    const w = await world(s);
    putBack(kernelStore, w.store, by, copy);
    assert.ok(!differing(s, copy).includes(name));
  },
});
