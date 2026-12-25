// What calendar's records answer to a search: the recurrences of bodies and the team's progressions, matched by words,
// entities, documents and days, under the call's sight, and counted alike; and which of them cite a passage.
import assert from "node:assert/strict";
import {
  type CountAsk,
  countIn,
  dimensions,
  type FindAsk,
  type FindCursor,
  type FindItem,
  type FindPage,
  findIn,
  recordedAtIn,
} from "@civicsmith/kernel-dimension";
import type { Id, ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { CALENDAR_PACKAGE, declareProgression, holdRecurrence, withdrawRecurrence } from "../../contract.ts";
import { document, entity, refusedWith, value, type World, whole, world, wrote } from "./support.ts";

const CALENDAR = CALENDAR_PACKAGE.name;
const NOTHING: CountAsk = { types: null, terms: null, entities: null, documents: null, fields: [], on: null };
const word = (text: string) => ({ op: "term", text, prefix: false }) as const;
const types = (...names: string[]) => names as string[] as ObjectTypeName[];
const ids = (...given: string[]) => given as Id<string>[];

const page = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann) =>
  findIn(w.reader, ctx, CALENDAR, { ...NOTHING, order: null, after: null, limit: 50, ...ask });
const found = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann): readonly FindItem[] =>
  value(page(w, ask, ctx)).items;
const records = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann) =>
  found(w, ask, ctx).map((item) => item.record as string);
const counted = (w: World, ask: Partial<CountAsk>, ctx: CallContext = w.ctx.ann) =>
  value(countIn(w.reader, ctx, CALENDAR, { ...NOTHING, ...ask }));
const shown = (item: FindItem | undefined, part: string) =>
  item?.shown.filter((one) => one.part === part).map((one) => one.value);

const FLOW = {
  key: "award",
  name: "Contract award",
  follows: [],
  stages: [
    { key: "bid", name: "Sealed bid", after: [], holds: "any", timing: null, required: "always" },
    { key: "vote", name: "Council vote", after: ["bid"], holds: "one", timing: null, required: "always" },
  ],
  basis: null,
  revises: null,
};

export const Cases = casesObject({
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "calendar declares its record types and the fields a search may ask": async (s) => {
    const w = await world(s);
    const entry = dimensions(w.reader).find((one) => one.owner === CALENDAR);
    assert.deepEqual(entry?.recordTypes, ["recurrence", "progression"]);
    assert.deepEqual(
      entry?.find?.fields.map((field) => [field.name, field.holds, field.sortable]),
      [
        ["by", "id", true],
        ["recorded", "date", true],
      ],
    );
    assert.equal(entry?.find?.recordedAt, true);
  },

  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "pages take up where the last stopped, in calendar's own order and in one asked for": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const held: string[] = [];
    for (const key of ["purchase", "award"]) await wrote(w, declareProgression, { ...FLOW, key });
    for (const day of ["MO", "TU", "WE"]) {
      w.clock.advance(1000);
      const rule = `FREQ=WEEKLY;BYDAY=${day}`;
      const from = { observed: whole(document(w)) };
      const zone = "America/Los_Angeles";
      held.push((await wrote(w, holdRecurrence, { body: council, rule, start: "2026-01-05", zone, from })).id);
    }
    const walked = (order: FindAsk["order"]) => {
      const out: string[] = [];
      let after: FindCursor | null = null;
      for (let turn = 0; turn < 10; turn += 1) {
        const read: FindPage = value(page(w, { order, after, limit: 2 }));
        out.push(...read.items.map((item) => item.record));
        assert.equal(read.scanned, "whole");
        after = read.next;
        if (after === null) return out;
      }
      return assert.fail("the pages never ended");
    };
    const flows = ["progression:award", "progression:purchase"];
    assert.deepEqual(walked(null), [...[...held].sort(), ...flows]);
    assert.deepEqual(walked({ field: "recorded", descending: false }), [...flows, ...held]);
    assert.deepEqual(walked({ field: "recorded", descending: true }), [...[...held].reverse(), ...flows]);
    for (const [order, after] of [
      [null, "nowhere"],
      [{ field: "recorded", descending: false }, "0:x"],
    ] as const)
      refusedWith(page(w, { order, after: after as FindCursor }), "position_malformed");
  },

  // canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
  "a recurrence and a progression are answered with what each shows, concerns and rests on, and one ended is not":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const council = await entity(w, "body", "Harbor Council");
      const meets = {
        body: council,
        rule: "FREQ=WEEKLY;BYDAY=MO;UNTIL=20260201",
        start: "2026-01-05",
        zone: "America/Los_Angeles",
        from: { observed: whole(doc) },
      };
      const recurrence = await wrote(w, holdRecurrence, meets);
      const ended = await wrote(w, holdRecurrence, meets);
      await wrote(w, withdrawRecurrence, { recurrence: ended.id, reason: "held twice" });
      await wrote(w, declareProgression, { ...FLOW, name: "Award" });
      await wrote(w, declareProgression, {
        ...FLOW,
        revises: 1,
        basis: { statement: "The purchasing rules.", cites: whole(doc) },
      });
      const items = found(w, {});
      assert.deepEqual(
        items.map((item) => [item.type, item.record]),
        [
          ["recurrence", recurrence.id],
          ["progression", "progression:award"],
        ],
      );
      const of = (type: string) => items.find((item) => item.type === type);
      assert.deepEqual([shown(of("recurrence"), "body"), of("recurrence")?.concerns], [["Harbor Council"], [council]]);
      const flow = of("progression");
      assert.deepEqual(
        [shown(flow, "name"), shown(flow, "stage"), flow?.cites, flow?.grounds.grade],
        [["Contract award"], ["Sealed bid", "Council vote"], [whole(doc)], null],
      );
      assert.deepEqual(records(w, { terms: word("sealed") }), ["progression:award"]);
      assert.deepEqual(counted(w, {}), { n: 2, undetermined: 0, bounded: false });
    },

  "over days a recurrence is matched where its rule gives an instance, and what states no date is undetermined": async (
    s,
  ) => {
    const w = await world(s);
    const held = await wrote(w, holdRecurrence, {
      body: await entity(w, "body", "Harbor Council"),
      rule: "FREQ=MONTHLY;BYDAY=2TU;UNTIL=20260601",
      start: "2026-01-13T19:00",
      zone: "America/Los_Angeles",
      from: { profile: "test-harbor/recurrences/body=Harbor%20Council,dtstart=2026-01-13T19%3A00" },
    });
    await wrote(w, declareProgression, FLOW);
    const on = (from: string, to: string) =>
      found(w, { on: { from, to } }).map((item) => [item.record as string, item.undeterminedAt]);
    const flow = ["progression:award", true];
    assert.deepEqual(on("2026-02-10", "2026-02-10"), [[held.id, false], flow]);
    for (const [from, to] of [
      ["2026-02-11", "2026-03-09"],
      ["2025-01-01", "2026-01-12"],
      ["2026-07-01", "2026-12-31"],
    ] as const)
      assert.deepEqual(on(from, to), [flow]);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:m3nb22 — A count is a disclosure
  "a recurrence or a progression resting on a document the call may not see is left out whole and never counted":
    async (s) => {
      const w = await world(s);
      const hidden = document(w, true);
      const council = await entity(w, "body", "Harbor Council");
      await wrote(w, holdRecurrence, {
        body: council,
        rule: "FREQ=WEEKLY;BYDAY=MO",
        start: "2026-01-05",
        zone: "America/Los_Angeles",
        from: { observed: whole(hidden) },
      });
      await wrote(w, declareProgression, { ...FLOW, basis: { statement: "x", cites: whole(hidden) } });
      const bo = w.ctx.bo;
      assert.deepEqual([found(w, {}, bo), counted(w, {}).n], [[], 2]);
      assert.deepEqual(counted(w, { entities: ids(council) }, bo), { n: 0, undetermined: 0, bounded: false });
      assert.deepEqual(records(w, { documents: ids(hidden) }, bo), []);
    },

  "find in this names a progression whose basis cites a passage": async (s) => {
    const w = await world(s);
    const doc = document(w);
    await wrote(w, declareProgression, { ...FLOW, basis: { statement: "x", cites: whole(doc) } });
    const ask = { document: doc as Id<string>, extents: [whole(doc).extent] as never, limit: 10 };
    assert.deepEqual(
      value(recordedAtIn(w.reader, w.ctx.ann, CALENDAR, ask)).items.map((item) => item.record),
      ["progression:award"],
    );
  },
});
