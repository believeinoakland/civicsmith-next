// What time answers to a search, through the dimensions' registry: its events, relations, dated facts, recurrences and
// progressions, matched by words, entities, documents, days and fields, each condition three-valued, under the call's
// sight, in pages and in an order asked for, counted alike; and which of its records cite a passage.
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
import {
  addParticipant,
  attest,
  declareProgression,
  holdEvent,
  holdRecurrence,
  mergeEvents,
  recordDatedFacts,
  relateEvents,
  setStatus,
  setWhere,
  TIME_PACKAGE,
  withdrawEventRelation,
  withdrawRecurrence,
} from "../../contract.ts";
import {
  actor,
  DAY,
  datedFact,
  document,
  entity,
  event,
  finding,
  onPage,
  refusedWith,
  testimony,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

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
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "time declares its record types and the fields a search may ask": async (s) => {
    const w = await world(s);
    const entry = dimensions(w.reader).find((one) => one.owner === TIME);
    assert.deepEqual(entry?.recordTypes, ["event", "event_relation", "dated_fact", "recurrence", "progression"]);
    assert.deepEqual(
      entry?.find?.fields.map((field) => [field.name, field.holds, field.sortable]),
      [
        ["kind", "closed", true],
        ["status", "closed", true],
        ["role", "closed", false],
        ["when", "date", true],
        ["grade", "grade", true],
        ["by", "id", true],
        ["recorded", "date", true],
      ],
    );
    assert.equal(entry?.find?.recordedAt, true);
  },

  // canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
  "every type is answered with what it shows, concerns and rests on, and a record ended is not": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const council = await entity(w, "body", "Harbor Council");
    const cal = await entity(w, "person", "Cal Reyes");
    const fact = await datedFact(w, doc, "2026-12-01");
    const vote = await wrote(w, holdEvent, {
      kind: "vote",
      status: "postponed",
      attestation: { datedFact: fact.id, passage: onPage(doc, 2) },
      where: { stated: "Room 4, Town Hall" },
      concerns: [council],
      within: null,
    });
    await wrote(w, addParticipant, {
      event: vote.id,
      entity: cal,
      role: "mover",
      attestation: vote.attestations[0]?.id,
      vote: null,
    });
    const hearing = await event(w, "hearing", null);
    const absorbed = await event(w, "hearing", null);
    await wrote(w, mergeEvents, { keep: hearing.id, absorb: absorbed.id, reason: "one hearing" });
    const relation = await wrote(w, relateEvents, {
      from: hearing.id,
      to: vote.id,
      kind: "authorizes",
      attestation: { datedFact: fact.id, passage: null },
    });
    const dropped = await wrote(w, relateEvents, {
      from: vote.id,
      to: hearing.id,
      kind: "answers",
      attestation: testimony("It was said."),
    });
    await wrote(w, withdrawEventRelation, { relation: dropped.id, reason: "misheard" });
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
        ...[vote.id, hearing.id].sort().map((id) => ["event", id]),
        ["event_relation", relation.id],
        ["dated_fact", fact.id],
        ["recurrence", recurrence.id],
        ["progression", "progression:award"],
      ],
    );
    const of = (type: string, record?: string) =>
      items.find((item) => item.type === type && (record === undefined || item.record === record));
    const held = of("event", vote.id);
    assert.deepEqual(held?.shown, [
      { part: "kind", value: "vote" },
      { part: "status", value: "postponed" },
      { part: "role", value: "mover" },
      { part: "when", value: "2026-12-01" },
      { part: "grade", value: "B" },
      { part: "by", value: "ann" },
      { part: "recorded", value: "2026-12-21T17:30:00.250Z" },
      { part: "precision", value: "day" },
      { part: "zone", value: "America/Los_Angeles" },
      { part: "place", value: "Room 4, Town Hall" },
      { part: "participant", value: "Cal Reyes" },
      { part: "concern", value: "Harbor Council" },
    ]);
    assert.deepEqual([...(held?.concerns ?? [])].sort(), [council, cal].sort());
    assert.deepEqual(held?.cites, [onPage(doc, 1), onPage(doc, 2)]);
    assert.deepEqual(held?.grounds, { basis: { cites: [doc] }, grade: { scale: "capture", letter: "B" } });
    const undated = of("event", hearing.id);
    assert.deepEqual(shown(undated, "when"), [null]);
    assert.deepEqual(undated?.grounds.grade, { scale: "capture", letter: null });
    const related = of("event_relation");
    assert.deepEqual([shown(related, "from"), shown(related, "to")], [[hearing.id], [vote.id]]);
    const [none, b] = [null, "B"].map((letter) => ({ scale: "connection", letter }));
    assert.deepEqual(related?.grounds, {
      basis: { cites: [doc] },
      grade: b,
      ends: { from: none, to: b, weaker: none },
    });
    assert.deepEqual([shown(of("recurrence"), "body"), of("recurrence")?.concerns], [["Harbor Council"], [council]]);
    const flow = of("progression");
    assert.deepEqual(
      [shown(flow, "name"), shown(flow, "stage"), flow?.cites, flow?.grounds.grade],
      [["Contract award"], ["Sealed bid", "Council vote"], [whole(doc)], null],
    );
    assert.deepEqual(counted(w, {}), { n: 6, undetermined: 0, bounded: false });
  },

  "words are matched against the words a record shows, never its codes; entities and documents against what it bears":
    async (s) => {
      const w = await world(s);
      const [doc, other] = [document(w), document(w)];
      const council = await entity(w, "body", "Harbor Council");
      const quay = await entity(w, "parcel", "Quay 9");
      const fact = await datedFact(w, doc, "2026-12-01");
      const told = await event(w, "vote", "2026-12-02", [council]);
      const cited = await wrote(w, holdEvent, {
        kind: "award",
        status: "scheduled",
        attestation: { datedFact: fact.id, passage: null },
        where: { entity: quay },
        concerns: [],
        within: null,
      });
      await wrote(w, declareProgression, FLOW);
      assert.deepEqual(records(w, { terms: word("room") }), [told.id]);
      assert.deepEqual(records(w, { terms: word("HARBOR") }), [told.id]);
      assert.deepEqual(records(w, { terms: word("quay") }), [cited.id]);
      assert.deepEqual(records(w, { terms: word("sealed") }), ["progression:award"]);
      assert.deepEqual(records(w, { terms: word("scheduled") }), []);
      assert.deepEqual(records(w, { entities: ids(council) }), [told.id]);
      assert.deepEqual(records(w, { entities: ids(council, quay) }), [told.id, cited.id].sort());
      assert.deepEqual(records(w, { documents: ids(doc) }), [cited.id, fact.id]);
      assert.deepEqual(records(w, { documents: ids(other) }), []);
      assert.deepEqual(records(w, { documents: ids(doc), types: types("dated_fact") }), [fact.id]);
      assert.deepEqual(records(w, { entities: ids(council), terms: { op: "not", of: word("room") } }), []);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:25jh66 — Comparison is three-valued: before, after or undetermined
  "a when is compared as the band it is: matched, left out, or answered as undetermined and counted apart": async (
    s,
  ) => {
    const w = await world(s);
    const zone = "America/Los_Angeles";
    const day = await event(w, "meeting", "2026-02-10");
    const late = await event(w, "meeting", "2026-02-11T07:59:59Z");
    const month = await event(w, "meeting", { value: "2026-02", precision: "edtf", zone });
    const none = await event(w, "meeting", null);
    const read = (ask: Partial<CountAsk>) => {
      const items = found(w, { types: types("event"), ...ask });
      const open = (item: FindItem) => item.undeterminedAt || item.undetermined.length > 0;
      const got = {
        yes: items.filter((item) => !open(item)).map((item) => item.record as string),
        open: items.filter(open).map((item) => item.record as string),
      };
      const count = counted(w, { types: types("event"), ...ask });
      assert.deepEqual([count.n, count.undetermined], [got.yes.length, got.open.length]);
      return got;
    };
    const when = (condition: object) => read({ fields: [{ field: "when", ...condition } as never] });
    const sorted = (...events: { readonly id: string }[]) => events.map((one) => one.id).sort();
    assert.deepEqual(when({ is: "=", value: "2026-02-10" }), { yes: sorted(day, late), open: sorted(month, none) });
    assert.deepEqual(when({ is: ">", value: "2026-02-10" }), { yes: [], open: sorted(month, none) });
    assert.deepEqual(when({ is: ">=", value: "2026-02-01" }), { yes: sorted(day, late, month), open: [none.id] });
    assert.deepEqual(when({ is: "<", value: "2026-02-10" }), { yes: [], open: sorted(month, none) });
    assert.deepEqual(when({ is: "<=", value: "2026-02-10" }), { yes: sorted(day, late), open: sorted(month, none) });
    assert.deepEqual(when({ is: "=", value: "2026-02-11T07:59:59Z" }), {
      yes: [late.id],
      open: sorted(day, month, none),
    });
    assert.deepEqual(when({ is: "between", from: "2026-02-01", to: "2026-02-28" }), {
      yes: sorted(day, late, month),
      open: [none.id],
    });
    assert.deepEqual(when({ is: "present" }), { yes: sorted(day, late, month), open: [none.id] });
    assert.deepEqual(read({ on: { from: "2026-02-11", to: "2026-03-31" } }), { yes: [], open: sorted(month, none) });
    assert.deepEqual(read({ on: { from: "2026-01-01", to: "2026-02-28" } }), {
      yes: sorted(day, late, month),
      open: [none.id],
    });
    const [marked] = found(w, {
      fields: [{ field: "when", is: "present" }],
      on: { from: "2026-01-01", to: "2026-12-31" },
      entities: null,
      types: types("event"),
      order: { field: "when", descending: true },
      after: null,
    }).filter((item) => item.record === none.id);
    assert.deepEqual([marked?.undeterminedAt, marked?.undetermined], [true, ["when"]]);
  },

  "the other fields match a word whole, a role any participant has, and a grade by its letter, undetermined by name":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const cal = await entity(w, "person", "Cal Reyes");
      const [b, c, none] = [
        await datedFact(w, doc, "2026-01-01", "signed", "B", 1),
        await datedFact(w, doc, "2026-01-02", "signed", "C", 2),
        await datedFact(w, doc, "2026-01-03", "issued", null, 3),
      ];
      const held = await event(w, "vote", "2026-12-02");
      for (const role of ["mover", "speaker"])
        await wrote(w, addParticipant, {
          event: held.id,
          entity: cal,
          role,
          attestation: held.attestations[0]?.id,
          vote: null,
        });
      const facts = types("dated_fact");
      const by = (condition: object, asked: readonly ObjectTypeName[] | null = null) =>
        found(w, { types: asked, fields: [condition as never] }).map((item) => [
          item.record as string,
          item.undetermined.length > 0,
        ]);
      const settled = (...items: { readonly id: string }[]) =>
        items
          .map((one) => one.id as string)
          .sort()
          .map((id) => [id, false]);
      assert.deepEqual(by({ field: "kind", is: "=", value: "signed" }), settled(b, c));
      assert.deepEqual(by({ field: "role", is: "=", value: "speaker" }), settled(held));
      assert.deepEqual(by({ field: "status", is: "=", value: "canceled" }), []);
      assert.deepEqual(by({ field: "by", is: "=", value: "ann" }), [...settled(held), ...settled(b, c, none)]);
      assert.deepEqual(by({ field: "by", is: "=", value: "an" }), []);
      assert.deepEqual(by({ field: "grade", is: "=", value: "undetermined" }, facts), settled(none));
      const letters = (condition: object) =>
        new Map(by({ field: "grade", ...condition }, facts) as [string, boolean][]);
      assert.deepEqual(
        [...letters({ is: "<=", value: "B" })].sort(),
        [[b.id, false] as const, [none.id, true] as const].sort(),
      );
      assert.equal(letters({ is: "<=", value: "B" }).has(c.id), false);
      assert.deepEqual(
        [letters({ is: ">", value: "B" }).get(c.id), letters({ is: "=", value: "B" }).get(b.id)],
        [false, false],
      );
      assert.deepEqual(by({ field: "recorded", is: "=", value: "2026-12-21" }, facts), settled(b, c, none));
      assert.deepEqual(by({ field: "recorded", is: "<", value: "2026-12-21" }, facts), []);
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
  "what rests on a document the call may not see is left out whole and never counted; an event tells only what it sees":
    async (s) => {
      const w = await world(s);
      const [open, hidden] = [document(w), document(w, true)];
      const council = await entity(w, "body", "Harbor Council");
      const cal = await entity(w, "person", "Cal Reyes");
      const secret = await datedFact(w, hidden, "2026-12-01");
      const attestation = { datedFact: secret.id, passage: null };
      const veiled = await wrote(w, holdEvent, {
        kind: "vote",
        status: "scheduled",
        attestation,
        where: null,
        concerns: [council],
        within: null,
      });
      w.clock.advance(DAY);
      const both = await wrote(
        w,
        holdEvent,
        { kind: "vote", status: "scheduled", attestation, where: null, concerns: [council], within: null },
        w.ctx.admin,
      );
      w.clock.advance(DAY);
      const seen = await datedFact(w, open, "2026-12-02");
      const more = await wrote(w, attest, { event: both.id, attestation: { datedFact: seen.id, passage: null } });
      await wrote(w, addParticipant, {
        event: both.id,
        entity: cal,
        role: "mover",
        attestation: more.attestations[1]?.id,
        vote: null,
      });
      for (const other of [veiled.id, (await event(w)).id])
        await wrote(w, relateEvents, { from: both.id, to: other, kind: "authorizes", attestation });
      const visible = await event(w);
      await wrote(w, relateEvents, {
        from: visible.id,
        to: veiled.id,
        kind: "answers",
        attestation: testimony("Said."),
      });
      await wrote(w, holdRecurrence, {
        body: council,
        rule: "FREQ=WEEKLY;BYDAY=MO",
        start: "2026-01-05",
        zone: "America/Los_Angeles",
        from: { observed: whole(hidden) },
      });
      await wrote(w, declareProgression, { ...FLOW, basis: { statement: "x", cites: whole(hidden) } });
      const bo = w.ctx.bo;
      const items = found(w, {}, bo);
      assert.deepEqual(
        items.map((item) => item.type),
        ["event", "event", "event", "dated_fact"],
      );
      assert.ok(!items.some((item) => item.record === veiled.id));
      assert.equal(JSON.stringify(items).includes(hidden), false);
      assert.deepEqual(counted(w, {}, bo), { n: 4, undetermined: 0, bounded: false });
      assert.equal(counted(w, {}).n, 11);
      const told = items.find((item) => item.record === both.id);
      // Its first attestation, which governs its when, is hidden: neither who held it nor its date is told by it.
      assert.deepEqual(
        [shown(told, "by"), shown(told, "recorded"), shown(told, "when"), told?.concerns, told?.cites],
        [["ann"], ["2026-12-23T17:30:00.250Z"], [null], [cal], [onPage(open, 1)]],
      );
      assert.deepEqual(records(w, { entities: ids(council) }, bo), []);
      assert.deepEqual(counted(w, { entities: ids(council) }, bo), { n: 0, undetermined: 0, bounded: false });
      assert.deepEqual(records(w, { documents: ids(hidden) }, bo), []);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:m3nb22 — A count is a disclosure
  "a place and a status stated only by a document the call may not see are neither shown, matched nor counted": async (
    s,
  ) => {
    const w = await world(s);
    const quay = await entity(w, "parcel", "Quay 9");
    const secret = await datedFact(w, document(w, true), "2026-12-01");
    const attestation = { datedFact: secret.id, passage: null };
    const held = await event(w, "meeting", "2026-12-01");
    const bo = w.ctx.bo;
    const before = found(w, {}, bo);
    await wrote(w, setWhere, { event: held.id, where: { entity: quay }, attestation });
    await wrote(w, setStatus, { event: held.id, status: "canceled", attestation });
    assert.deepEqual(found(w, {}, bo), before);
    const canceled = { fields: [{ field: "status", is: "=", value: "canceled" } as const] };
    const none = { n: 0, undetermined: 0, bounded: false };
    for (const ask of [{ entities: ids(quay) }, canceled]) assert.deepEqual(counted(w, ask, bo), none);
    for (const ask of [{ entities: ids(quay) }, canceled]) assert.equal(counted(w, ask).n, 1);
    await wrote(w, setWhere, { event: held.id, where: { stated: "Pier shed" }, attestation });
    assert.deepEqual([records(w, { terms: word("shed") }, bo), records(w, { terms: word("shed") })], [[], [held.id]]);
    // An event whose status only a hidden document states has none Bo may see, which settles no condition on it.
    const veiled = await wrote(w, holdEvent, {
      kind: "vote",
      status: "canceled",
      attestation,
      where: null,
      concerns: [],
      within: null,
    });
    await wrote(w, attest, { event: veiled.id, attestation: testimony("I was there.") });
    assert.deepEqual(counted(w, canceled, bo), { ...none, undetermined: 1 });
    assert.deepEqual(
      found(w, canceled, bo).map((item) => [shown(item, "status"), item.undetermined]),
      [[[null], ["status"]]],
    );
  },

  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "pages take up where the last stopped, in time's own order and in one asked for, undetermined last either way":
    async (s) => {
      const w = await world(s);
      const held: string[] = [];
      for (const date of ["2026-03-01", null, "2026-01-01", "2026-03-01", "2026-02-01"])
        held.push((await event(w, "meeting", date)).id);
      await wrote(w, declareProgression, FLOW);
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
      const flow = "progression:award";
      const [first, none, january, second, february] = held as [string, string, string, string, string];
      const march = [first, second].sort();
      assert.deepEqual(walked(null), [...held].sort().concat(flow));
      const last = [none, flow];
      assert.deepEqual(walked({ field: "when", descending: false }), [january, february, ...march, ...last]);
      assert.deepEqual(walked({ field: "when", descending: true }), [...march, february, january, ...last]);
      assert.deepEqual(walked({ field: "kind", descending: false }), [...held].sort().concat(flow));
      for (const [order, after] of [
        [null, "nowhere"],
        [{ field: "when", descending: false }, "0:x"],
      ] as const)
        refusedWith(page(w, { order, after: after as FindCursor }), "position_malformed");
    },

  // canon:13fwm1 — The tally is bounded and publishes its bound
  // canon:m3nb22 — A count is a disclosure
  "one look stops at its bound and says so, the next page takes up there, and records out of sight are none of it":
    async (s) => {
      const w = await world(s);
      const [open, hidden] = [document(w), document(w, true)];
      for (let from = 10; from < 2010; from += 500) await drawn(w, hidden, 500, from);
      const ask = { types: types("dated_fact") };
      const bo = w.ctx.bo;
      for (let from = 10; from < 2010; from += 500) await drawn(w, open, 500, from);
      assert.deepEqual(counted(w, ask, bo), { n: 2000, undetermined: 0, bounded: false });
      await drawn(w, open, 1, 2010);
      assert.deepEqual(counted(w, ask, bo), { n: 2000, undetermined: 0, bounded: true });
      const none = { ...ask, fields: [{ field: "kind", is: "=", value: "hearing" } as const] };
      const cut = value(page(w, none, bo));
      assert.deepEqual([cut.items.length, cut.scanned, cut.next === null], [0, "bounded", false]);
      const rest = value(page(w, { ...none, after: cut.next }, bo));
      assert.deepEqual([rest.items.length, rest.scanned, rest.next], [0, "whole", null]);
      assert.equal(value(page(w, { ...ask, order: { field: "when", descending: false } }, bo)).scanned, "bounded");
    },

  "find in this names each record that cites a passage or a part of it, once, with who recorded it": async (s) => {
    const w = await world(s);
    const [doc, hidden] = [document(w), document(w, true)];
    const fact = await datedFact(w, doc, "2026-12-01", "meeting", "B", 4);
    const held = await wrote(
      w,
      holdEvent,
      {
        kind: "vote",
        status: "scheduled",
        attestation: { datedFact: fact.id, passage: onPage(doc, 5) },
        where: null,
        concerns: [],
        within: null,
      },
      w.ctx.admin,
    );
    const other = await event(w);
    const relation = await wrote(w, relateEvents, {
      from: other.id,
      to: held.id,
      kind: "authorizes",
      attestation: { datedFact: fact.id, passage: null },
    });
    await wrote(w, declareProgression, { ...FLOW, basis: { statement: "x", cites: whole(doc) } });
    const secret = await datedFact(w, hidden, "2026-12-01", "meeting", "B", 4);
    const at = (document: string, extents: readonly unknown[], limit = 10, ctx = w.ctx.ann) =>
      value(recordedAtIn(w.reader, ctx, TIME, { document: document as Id<string>, extents: extents as never, limit }));
    const four = onPage(doc, 4).extent;
    assert.deepEqual(at(doc, [four]), {
      items: [
        { record: fact.id, type: "dated_fact", extent: four, recordedBy: actor("ann") },
        { record: held.id, type: "event", extent: four, recordedBy: actor("ada") },
        { record: relation.id, type: "event_relation", extent: four, recordedBy: actor("ann") },
      ],
      bounded: false,
    });
    const all = at(doc, [whole(doc).extent]);
    assert.deepEqual(
      all.items.map((item) => item.record),
      [fact.id, held.id, held.id, relation.id, "progression:award"],
    );
    const cut = at(doc, [whole(doc).extent], 2);
    assert.deepEqual([cut.items.length, cut.bounded], [2, true]);
    assert.deepEqual(at(doc, [onPage(doc, 9).extent]), { items: [], bounded: false });
    assert.deepEqual(
      at(hidden, [four]).items.map((item) => item.record),
      [secret.id],
    );
    assert.deepEqual(at(hidden, [four], 10, w.ctx.bo), { items: [], bounded: false });
  },
});

/** Draws a number of dated facts from a document for a finding citing it, each at a page of its own. */
async function drawn(w: World, doc: string, count: number, from: number): Promise<void> {
  const facts = Array.from({ length: count }, (_, i) => ({
    passage: onPage(doc, from + i),
    kind: "signed",
    value: "2026-01-01",
    method: "read",
  }));
  await wrote(w, recordDatedFacts, { document: doc, requestedBy: finding(w, [doc]), facts });
}
