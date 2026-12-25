// What calendar's records answer to a search: the recurrences of bodies and the team's progressions, matched by words,
// entities, documents and days, under the call's sight, and counted alike; and which of them cite a passage.
import assert from "node:assert/strict";
import {
  type CountAsk,
  countIn,
  type FindAsk,
  type FindItem,
  findIn,
  recordedAtIn,
} from "@civicsmith/kernel-dimension";
import type { Id, ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareProgression, holdRecurrence, TIME_PACKAGE, withdrawRecurrence } from "../../../contract.ts";
import { document, entity, value, type World, whole, world, wrote } from "../support.ts";

const TIME = TIME_PACKAGE.name;
const NOTHING: CountAsk = { types: null, terms: null, entities: null, documents: null, fields: [], on: null };
const word = (text: string) => ({ op: "term", text, prefix: false }) as const;
const types = (...names: string[]) => names as string[] as ObjectTypeName[];
const ids = (...given: string[]) => given as Id<string>[];

const page = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann) =>
  findIn(w.reader, ctx, TIME, { ...NOTHING, order: null, after: null, limit: 50, ...ask });
const found = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann): readonly FindItem[] =>
  value(page(w, ask, ctx)).items;
const records = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann) =>
  found(w, ask, ctx).map((item) => item.record as string);
const counted = (w: World, ask: Partial<CountAsk>, ctx: CallContext = w.ctx.ann) =>
  value(countIn(w.reader, ctx, TIME, { ...NOTHING, ...ask }));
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
      value(recordedAtIn(w.reader, w.ctx.ann, TIME, ask)).items.map((item) => item.record),
      ["progression:award"],
    );
  },
});
