// What money answers to a search, a count and "find in this", through the registry that judges each answer.
import assert from "node:assert/strict";
import {
  type CountAsk,
  countIn,
  dimensions,
  type FindAsk,
  type FindItem,
  findIn,
  recordedAtIn,
} from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  factLabelsOf,
  MONEY_FACT_TYPE,
  MONEY_FIND_FIELDS,
  MONEY_LOOK_MAX,
  readFact,
  withdrawFact,
} from "../../contract.ts";
import {
  act,
  copies,
  document,
  entity,
  event,
  fact,
  hex,
  looked,
  onPage,
  party,
  pkg,
  refusedWith,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const MONEY = pkg("substrate-money");
const ASK: FindAsk = {
  types: null,
  terms: null,
  entities: null,
  documents: null,
  fields: [],
  on: null,
  order: null,
  after: null,
  limit: 50,
};
const term = (text: string) => ({ op: "term", text, prefix: false }) as const;

const page = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann) =>
  value(findIn(w.reader, ctx, MONEY, { ...ASK, ...ask }));
const found = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann) => page(w, ask, ctx).items;
const ids = (items: readonly FindItem[]): readonly string[] => items.map((one) => one.record);
const counted = (w: World, ask: Partial<CountAsk>, ctx: CallContext = w.ctx.ann) => {
  const { order: _order, after: _after, limit: _limit, ...whole } = { ...ASK, ...ask };
  return value(countIn(w.reader, ctx, MONEY, whole));
};

/** Moves the clock on and records a fact, so facts are recorded one after another. */
async function next(w: World, doc: string, fields: Record<string, unknown> = {}): Promise<string> {
  w.clock.advance(1000);
  return fact(w, doc, fields);
}

export const Cases = casesObject({
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "money declares its facts and their fields to a search, and a fact found shows what it is, cites and rests on":
    async (s) => {
      const w = await world(s);
      const entry = dimensions(w.reader).find((one) => one.owner === MONEY);
      assert.deepEqual(entry?.recordTypes, [MONEY_FACT_TYPE]);
      assert.deepEqual(entry?.find?.fields, MONEY_FIND_FIELDS);
      const doc = document(w);
      const [city, acme] = [await entity(w, "institution", "Harbor"), await entity(w, "institution", "Acme")];
      const id = await fact(w, doc, {
        payer: party(city),
        payee: party(acme, { asWritten: "Acme Paving Inc." }),
        buys: { what: "road salt", quantity: null },
      });
      const [item] = found(w, {});
      const { fact: held } = await looked(w, readFact, { fact: id });
      assert.deepEqual(item, {
        record: id,
        type: "money_fact",
        shown: [
          { part: "amount", value: "1000.00" },
          { part: "as_printed", value: "$1,000.00" },
          { part: "currency", value: "USD" },
          { part: "kind", value: "payment" },
          { part: "phase", value: "actual" },
          { part: "stage", value: "paid" },
          { part: "basis", value: "cash" },
          { part: "standing", value: null },
          { part: "payee_as_written", value: "Acme Paving Inc." },
          { part: "buys", value: "road salt" },
          { part: "method", value: "typed" },
          { part: "recorded", value: held.at },
        ],
        concerns: [city, acme],
        cites: [onPage(doc)],
        grounds: { basis: { cites: [doc] }, grade: held.grade.reading, ends: held.grade.parties },
        valid: { valid: { from: "2026-03-01", to: "2026-03-01", precision: "day", zone: "America/Los_Angeles" } },
        undeterminedAt: false,
        undetermined: [],
      });

      // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
      const other = await next(w, doc, { figure: "$20.00", payee: { stated: true, asWritten: "Bay Salt Co." } });
      w.keptPlaces.set(doc, () => true);
      const assistant = w.ctx.assistant;
      for (const word of ["Paving", "Bay", "1,000.00", "road"]) {
        assert.deepEqual(found(w, { terms: term(word) }, assistant), [], word);
        assert.equal(found(w, { terms: term(word) }).length, 1, word);
      }
      const quoted = ["as_printed", "payee_as_written", "buys"];
      const [kept] = found(w, {}, assistant);
      // Whether the kept text names them isn't told: no mention is left to go by.
      const unnamed = { scale: "connection", letter: null };
      const ends = { from: unnamed, to: unnamed, weaker: unnamed };
      assert.deepEqual(kept, {
        ...item,
        grounds: { ...item?.grounds, ends },
        shown: [
          ...(item?.shown ?? []).filter((one) => !quoted.includes(one.part)),
          { part: "members_only", value: true },
        ],
      });
      const told = await looked(w, readFact, { fact: id }, assistant);
      const { asRead, ...figure } = held.figure;
      assert.equal(asRead, "$1,000.00");
      const grade = { ...held.grade, parties: ends };
      const without = { figure, payee: { ...held.payee, asWritten: null }, buys: null, grade, membersOnly: true };
      assert.deepEqual(told.fact, { ...held, ...without });
      assert.deepEqual([told.states.states[0]?.figure, told.states.states[0]?.membersOnly], [figure, true]);
      const [{ label } = { label: null }] = await looked(w, factLabelsOf, { ids: [other] }, assistant);
      assert.deepEqual(
        [label?.figure, label?.payee, label?.membersOnly],
        ["20.00", { stated: true, asWritten: null }, true],
      );
      assert.deepEqual((await looked(w, readFact, { fact: id })).fact, held);
    },

  // canon:qfmd7w — An amount is an exact decimal with a currency; no floating-point arithmetic on money
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "a condition on a field finds the facts it holds of, and one it cannot settle is answered marked and counted apart":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const acme = await entity(w, "institution", "Acme");
      const award = await event(w, "award", "2026-02-01");
      const exact = await next(w, doc, { figure: "$1,000.10", payee: party(acme), concerns: [award.id] });
      const rounded = await next(w, doc, { figure: "$4.2 million", basis: "undetermined" });
      const range = await next(w, doc, { figure: "$2-3 million", phase: "adopted", stage: null, kind: "revenue" });
      const all = [exact, rounded, range];
      const is = (field: string, how: string, of: unknown) => ({ field, is: how, value: of }) as never;
      const cases: readonly (readonly [string, unknown, readonly string[], readonly string[]])[] = [
        ["an exact amount", is("amount", "=", 1000.1), [exact], []],
        ["past an amount", is("amount", ">", 1000.1), [rounded, range], []],
        ["an amount a rounded figure may be", is("amount", "=", 4200000), [], [rounded]],
        ["an amount inside a range", is("amount", ">=", 2500000), [rounded], [range]],
        ["between two", { field: "amount", is: "between", from: 1000, to: 2000 }, [exact], []],
        ["a kind", is("kind", "=", "revenue"), [range], []],
        ["a stage, which a plan has none of", is("stage", "=", "paid"), [exact, rounded], []],
        ["any stage", { field: "stage", is: "present" }, [exact, rounded], []],
        ["a basis one does not state", is("basis", "=", "cash"), [exact, range], [rounded]],
        ["the undetermined basis by name", is("basis", "=", "undetermined"), [rounded], []],
        ["a payee", is("payee", "=", acme), [exact], []],
        ["an event", is("event", "=", award.id), [exact], []],
        ["a grade or better", is("grade", ">=", "C"), all, []],
        ["better than the grade", is("grade", ">", "C"), [], []],
        ["the day recorded, in the team's zone", is("recorded", "=", "2026-12-21"), all, []],
        ["after the day recorded", is("recorded", ">", "2026-12-21"), [], []],
        ["no debt part", { field: "debt_part", is: "present" }, [], []],
      ];
      for (const [what, condition, matched, undetermined] of cases) {
        const items = found(w, { fields: [condition as never] });
        assert.deepEqual(ids(items.filter((one) => one.undetermined.length === 0)), matched, what);
        const marked = items.filter((one) => one.undetermined.length > 0);
        assert.deepEqual(ids(marked), undetermined, what);
        const n = { n: matched.length, undetermined: undetermined.length, bounded: false };
        assert.deepEqual(counted(w, { fields: [condition as never] }), n, what);
      }
      const both = [is("basis", "=", "cash"), is("amount", "=", 4200000)];
      assert.deepEqual(found(w, { fields: both })[0]?.undetermined, ["basis", "amount"]);
      assert.deepEqual(
        found(w, { fields: [is("currency", "=", "USD"), is("kind", "=", "revenue")] })[0]?.shown.slice(0, 2),
        [
          { part: "amount_low", value: "2000000" },
          { part: "amount_high", value: "3000000" },
        ],
      );
    },

  // canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
  // canon:8ghvb1 — Undetermined is a first-class answer
  "the days asked are set against the accounting period, and a fact whose period is undetermined says so": async (
    s,
  ) => {
    const w = await world(s, { profile: (town) => ({ ...town, fiscal_year: [] }) });
    const doc = document(w);
    const march = await next(w, doc);
    const year = await next(w, doc, {
      period: { period: { value: "2025-07-01/2026-06-30", precision: "edtf", zone: "America/Los_Angeles" } },
    });
    const unread = await next(w, doc, { period: { fiscal: { label: "FY2026", body: null } } });
    const on = (from: string, to: string) =>
      found(w, { on: { from, to } }).map((one) => [one.record, one.undeterminedAt] as const);
    assert.deepEqual(on("2026-02-01", "2026-03-31"), [
      [march, false],
      [year, false],
      [unread, true],
    ]);
    assert.deepEqual(on("2026-03-02", "2026-03-02"), [
      [year, false],
      [unread, true],
    ]);
    assert.deepEqual(on("2026-07-01", "2026-07-31"), [[unread, true]]);
    assert.deepEqual(counted(w, { on: { from: "2026-02-01", to: "2026-03-31" } }), {
      n: 2,
      undetermined: 1,
      bounded: false,
    });
    w.reprofile((town) => town);
    assert.deepEqual(on("2026-07-01", "2026-07-31"), [], "placed once its body's year is read");
  },

  // canon:m6svhy — A money fact follows its source's visibility
  "words, entities and documents find the facts that show, concern and rest on them, through the facts they cite":
    async (s) => {
      const w = await world(s);
      const [doc, other] = [document(w), document(w)];
      const [acme, clinic] = [await entity(w, "institution", "Acme"), await entity(w, "office", "Clinic")];
      const paid = await next(w, doc, {
        payee: { stated: true, entity: acme, asWritten: "Ácme Paving", identifier: { space: "vendor", value: "V-77" } },
        concerns: [clinic],
      });
      const resting = await next(w, other, { source: { fact: paid } });
      const elsewhere = await next(w, other, { buys: { what: "acme road salt", quantity: null } });
      assert.deepEqual(ids(found(w, { terms: term("acme") })), [paid, elsewhere]);
      assert.deepEqual(ids(found(w, { terms: { op: "and", of: [term("acme"), { op: "not", of: term("salt") }] } })), [
        paid,
      ]);
      assert.deepEqual(ids(found(w, { terms: term("V-77") })), [paid]);
      assert.deepEqual(ids(found(w, { entities: [clinic] })), [paid]);
      assert.deepEqual(ids(found(w, { entities: [acme, clinic] })), [paid]);
      assert.deepEqual(
        ids(found(w, { documents: [doc as never] })),
        [paid, resting],
        "a fact on a fact rests on its passage",
      );
      const [table, binding] = [hex("a"), hex("b")];
      w.bindings.set(`${table}:${binding}`, { by: "ann", seenBy: "all", passage: whole(other) });
      const row = await next(w, doc, { source: { tableRow: { table, row: "1", binding } }, method: "table_binding" });
      assert.deepEqual(
        ids(found(w, { documents: [other as never] })),
        [elsewhere, row],
        "by the document its table was read from",
      );
      // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
      const members = [hex("c"), hex("d")] as const;
      w.bindings.set(members.join(":"), { by: "ann", seenBy: "all", passage: whole(other), membersOnly: true });
      const source = { tableRow: { table: members[0], row: "1", binding: members[1] } };
      const ofKept = await next(w, doc, { source, method: "table_binding" });
      const asked = async (fact: string) => (await looked(w, readFact, { fact }, w.ctx.assistant)).fact;
      const [open, kept] = [await asked(row), await asked(ofKept)];
      assert.deepEqual([open.membersOnly, open.figure.asRead], [undefined, "$1,000.00"]);
      assert.deepEqual([kept.membersOnly, kept.figure.asRead], [true, undefined], "the table's own rule holds");
    },

  // canon:m6svhy — A money fact follows its source's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "a fact the caller may not see is neither answered nor counted, and moves no page, cursor or count": async (s) => {
    const w = await world(s);
    const [open, hidden] = [document(w), document(w, true)];
    const held: string[] = [];
    for (let n = 0; n < 3; n++) held.push(await next(w, open));
    const seen = () => {
      const first = page(w, { limit: 2 }, w.ctx.bo);
      return { first, rest: page(w, { limit: 2, after: first.next }, w.ctx.bo), n: counted(w, {}, w.ctx.bo) };
    };
    const before = seen();
    assert.deepEqual(
      [ids(before.first.items), ids(before.rest.items), before.rest.next],
      [held.slice(0, 2), [held[2]], null],
    );
    const outOfSight = await next(w, hidden);
    assert.deepEqual(seen(), before);
    assert.deepEqual(ids(found(w, {})), [...held, outOfSight]);
    refusedWith(findIn(w.reader, w.ctx.bo, MONEY, { ...ASK, after: "[7]" as never }), "position_malformed");
    refusedWith(findIn(w.reader, w.ctx.bo, MONEY, { ...ASK, after: '["x","y"]' as never }), "position_malformed");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a line a fact concerns that the caller may not see is neither shown nor found by": async (s) => {
    const w = await world(s);
    const line = "LIN-2026-0001";
    w.lines.add(line);
    w.lineSight.set(line, ["ann"]);
    const id = await fact(w, document(w), { concerns: [line] });
    const ask = { fields: [{ field: "line", is: "=", value: line } as const] };
    assert.deepEqual(ids(found(w, ask)), [id]);
    assert.deepEqual(ids(found(w, ask, w.ctx.bo)), []);
    assert.deepEqual(ids(found(w, {}, w.ctx.bo)), [id]);
    assert.equal(JSON.stringify(found(w, {}, w.ctx.bo)).includes(line), false);
  },

  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "an order by a field ends in the id, pages without a repeat, and puts what holds nothing there last either way":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const made: Record<string, string> = {};
      for (const figure of ["$30", "$4", "$100"]) made[figure] = await next(w, doc, { figure });
      const plan = { phase: "adopted", stage: null };
      const twins = [await next(w, doc, { figure: "$30", ...plan }), await next(w, doc, { figure: "$30", ...plan })];
      const walk = (field: string, descending: boolean) => {
        const out: string[] = [];
        for (let after: FindAsk["after"] = null; ; ) {
          const got = page(w, { order: { field, descending }, after, limit: 2 });
          out.push(...ids(got.items));
          if (got.next === null) return out;
          after = got.next;
        }
      };
      const thirty = [made["$30"] ?? "", ...twins].sort();
      assert.deepEqual(walk("amount", false), [made["$4"], ...thirty, made["$100"]]);
      assert.deepEqual(walk("amount", true), [made["$100"], ...thirty, made["$4"]]);
      for (const descending of [false, true])
        assert.deepEqual(walk("stage", descending).slice(3), [...twins].sort(), "a plan has no stage");
    },

  // canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
  "a withdrawn fact is not found, counted or named at its passage": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const id = await fact(w, doc);
    await wrote(w, withdrawFact, { fact: id, reason: "Misread." });
    assert.deepEqual([found(w, {}), counted(w, {}).n], [[], 0]);
    const at = { document: doc as never, extents: [whole(doc).extent as never], limit: 10 };
    assert.deepEqual(value(recordedAtIn(w.reader, w.ctx.ann, MONEY, at)), { items: [], bounded: false });
  },

  "what is recorded at a passage names each fact read there or inside it, and who recorded it": async (s) => {
    const w = await world(s);
    const [doc, hidden] = [document(w), document(w, true)];
    const one = await next(w, doc);
    w.clock.advance(1000);
    const two = await fact(w, doc, { source: { passage: onPage(doc, 2) } }, w.ctx.bo);
    await fact(w, hidden);
    const at = (document: string, extent: unknown, limit = 10, ctx: CallContext = w.ctx.ann) =>
      value(recordedAtIn(w.reader, ctx, MONEY, { document, extents: [extent], limit } as never));
    const item = (record: string, extent: unknown, recordedBy: string) => ({
      record,
      type: "money_fact",
      extent,
      recordedBy,
    });
    const first = item(one, onPage(doc).extent, "ann");
    assert.deepEqual(at(doc, whole(doc).extent), {
      items: [first, item(two, onPage(doc, 2).extent, "bo")],
      bounded: false,
    });
    assert.deepEqual(at(doc, onPage(doc).extent), { items: [first], bounded: false });
    assert.deepEqual(at(doc, whole(doc).extent, 1), { items: [first], bounded: true });
    assert.equal(at(hidden, whole(hidden).extent).items.length, 1);
    assert.deepEqual(at(hidden, whole(hidden).extent, 10, w.ctx.bo), { items: [], bounded: false });
    w.heldFor.set(doc, "threat_found");
    assert.equal(at(doc, whole(doc).extent).items.length, 2, "a fact already held is still named");
  },

  // canon:13fwm1 — The tally is bounded and publishes its bound
  // canon:m3nb22 — A count is a disclosure
  "a look stops at its bound over what the caller sees and says so, a page goes on from there, and hidden facts never count towards it":
    async (s) => {
      const w = await world(s);
      const [open, hidden] = [document(w), document(w, true)];
      const visible = await fact(w, open);
      const unseen = await fact(w, hidden);
      // Hidden facts stand before and among the visible ones, which are one short of the bound.
      copies(s, unseen, "MNY-0000-a", 300);
      copies(s, visible, "MNY-0000-b", MONEY_LOOK_MAX - 1);
      assert.deepEqual(counted(w, {}, w.ctx.bo), { n: MONEY_LOOK_MAX, undetermined: 0, bounded: false });
      const none = { fields: [{ field: "kind", is: "=", value: "gift" } as const] };
      assert.deepEqual(page(w, none, w.ctx.bo), { items: [], next: null, scanned: "whole" });
      w.clock.advance(1000);
      const last = await fact(w, open, { kind: "gift" });
      assert.deepEqual(counted(w, {}, w.ctx.bo), { n: MONEY_LOOK_MAX, undetermined: 0, bounded: true });
      const cut = page(w, none, w.ctx.bo);
      assert.deepEqual([cut.items, cut.scanned], [[], "bounded"]);
      const on = page(w, { ...none, after: cut.next }, w.ctx.bo);
      assert.deepEqual([ids(on.items), on.next, on.scanned], [[last], null, "whole"]);
      const sorted = page(w, { ...none, order: { field: "amount", descending: false } }, w.ctx.bo);
      assert.deepEqual([sorted.items, sorted.next, sorted.scanned], [[], null, "bounded"]);
    },

  "with no time zone held, a day asked is undetermined for every fact, never a guess": async (s) => {
    const w = await world(s, { zone: false });
    const id = await fact(w, document(w));
    const [item] = found(w, {
      on: { from: "2026-03-01", to: "2026-03-01" },
      fields: [{ field: "recorded", is: "=", value: "2026-12-21" }],
    });
    assert.deepEqual([item?.record, item?.undeterminedAt, item?.undetermined], [id, true, ["recorded"]]);
  },

  // canon:vhcgef — Every amount has an explicit sign
  // canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
  "a negative amount is shown, ordered and asked for as one": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const five = await next(w, doc, { figure: "$500" });
    const back = await next(w, doc, { figure: "($500)" });
    const one = await next(w, doc, { figure: "$100" });
    const order = (descending: boolean) => ids(found(w, { order: { field: "amount", descending } }));
    assert.deepEqual(
      [order(false), order(true)],
      [
        [back, one, five],
        [five, one, back],
      ],
    );
    assert.deepEqual(found(w, {})[1]?.shown.slice(0, 2), [
      { part: "amount", value: "-500" },
      { part: "as_printed", value: "($500)" },
    ]);
    const asked = (is: string, value: number) => {
      const items = found(w, { fields: [{ field: "amount", is, value } as never] });
      assert.ok(items.every((item) => item.undetermined.length === 0));
      return ids(items);
    };
    assert.deepEqual(asked("=", -500), [back]);
    assert.deepEqual(asked("=", 500), [five]);
    assert.deepEqual(asked("<", -100), [back]);
    assert.deepEqual(asked(">", -500), [five, one]);
    assert.deepEqual(asked("<=", -0.5), [back]);
  },

  // canon:m6svhy — A money fact follows its source's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a fact from a table read from a document the caller may not see is not theirs to read, find or count": async (s) => {
    const w = await world(s);
    const hidden = document(w, true);
    const [table, binding] = [hex("a"), hex("b")];
    w.bindings.set(`${table}:${binding}`, { by: "ann", seenBy: "all", passage: whole(hidden) });
    const source = { tableRow: { table, row: "1", binding } };
    const id = await fact(w, "", { source, method: "table_binding" });
    const resting = await next(w, "", { source: { fact: id } });
    assert.deepEqual(ids(found(w, {})), [id, resting]);
    assert.deepEqual([found(w, {}, w.ctx.bo), counted(w, {}, w.ctx.bo).n], [[], 0]);
    refusedWith(await act(w, readFact, { fact: id }, w.ctx.bo), "fact_unknown");
  },

  // canon:gcc1fk — Each money fact cites exactly one source
  "a fact resting on another or on a table is found by the document, and is not named as recorded at its passage":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const own = await next(w, doc);
      const resting = await next(w, doc, { source: { fact: own } });
      const [table, binding] = [hex("a"), hex("b")];
      w.bindings.set(`${table}:${binding}`, { by: "ann", seenBy: "all", passage: whole(doc) });
      const row = await next(w, doc, { source: { tableRow: { table, row: "1", binding } }, method: "table_binding" });
      assert.deepEqual(ids(found(w, { documents: [doc as never] })), [own, resting, row]);
      const at = { document: doc as never, extents: [whole(doc).extent as never], limit: 10 };
      assert.deepEqual(
        value(recordedAtIn(w.reader, w.ctx.ann, MONEY, at)).items.map((one) => one.record),
        [own],
      );
    },

  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "a position made in another order, or of another form, is refused in every order": async (s) => {
    const w = await world(s);
    const doc = document(w);
    for (const figure of ["$1", "$2"]) await next(w, doc, { figure });
    const by = (field: string, descending = false) => ({ field, descending });
    const cursor = (order: FindAsk["order"]) => page(w, { order, limit: 1 }).next ?? assert.fail("a page follows");
    const orders = [null, by("amount"), by("amount", true), by("kind"), by("recorded")];
    for (const made of orders)
      for (const asked of orders) {
        const answer = findIn(w.reader, w.ctx.ann, MONEY, { ...ASK, order: asked, after: cursor(made) });
        const what = JSON.stringify([made, asked]);
        if (made === asked) assert.equal(value(answer).items.length, 1, what);
        else refusedWith(answer, "position_malformed", what);
      }
    for (const [order, after] of [
      [by("amount"), '["zz","q"]'],
      [by("amount"), '["zz","q","amount",false]'],
      [by("kind"), '[7,"q","kind",false]'],
      [by("amount"), '[1,"q","amount",false,1]'],
    ] as const)
      refusedWith(
        findIn(w.reader, w.ctx.ann, MONEY, { ...ASK, order, after: after as never }),
        "position_malformed",
        after,
      );
  },
});
