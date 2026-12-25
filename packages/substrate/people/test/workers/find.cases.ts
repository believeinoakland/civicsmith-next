// What people answers to a search, a count and "find in this", through the registry that judges each answer.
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
import { heldAndVisible } from "@civicsmith/kernel-record";
import { ORGANISATIONS_LOOK_MAX } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  claimIdentity,
  expungeOfPerson,
  IDENTITY_CLAIM_TYPE,
  identityOf,
  linkSourceToPerson,
  PEOPLE_FIND_FIELDS,
  PERSON_FACT_TYPE,
  recordPersonFact,
  withdrawIdentityClaim,
  withdrawPersonFact,
} from "../../contract.ts";
import {
  act,
  dated,
  days,
  document,
  entity,
  line,
  looked,
  onPage,
  pkg,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const PEOPLE = pkg("substrate-people");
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
const is = (field: string, of: string) => ({ field, is: "=", value: of }) as const;

const page = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann) =>
  value(findIn(w.reader, ctx, PEOPLE, { ...ASK, ...ask }));
const found = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann) => page(w, ask, ctx).items;
const ids = (items: readonly FindItem[]): readonly string[] => items.map((one) => one.record);
const counted = (w: World, ask: Partial<CountAsk> = {}, ctx: CallContext = w.ctx.ann) => {
  const { order: _order, after: _after, limit: _limit, ...whole } = { ...ASK, ...ask };
  return value(countIn(w.reader, ctx, PEOPLE, whole));
};

/** Pat and Kim, a claim that the two are one, and a fact of Pat's; each read from the document given and recorded a
 *  second after the one before. */
async function held(w: World, doc: string) {
  const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
  w.clock.advance(1000);
  const claim = await wrote(w, claimIdentity, {
    a: pat,
    b: kim,
    kind: "same_as",
    basis: { name: { a: onPage(doc), b: onPage(doc, 2), directory: false } },
    grade: "C",
    note: "The clerk signs both ways.",
  });
  w.clock.advance(1000);
  const { fact } = await wrote(w, recordPersonFact, {
    person: pat,
    kind: "locality",
    value: "Harbor Town",
    valid: days("2019-01-01", null),
    cites: onPage(doc, 3),
  });
  w.clock.advance(1000);
  return { pat, kim, claim: claim.id as string, fact: fact as string };
}

export const Cases = casesObject({
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "people declares its two kinds of record to a search, and each found shows what it is, cites and rests on": async (
    s,
  ) => {
    const w = await world(s);
    const entry = dimensions(w.reader).find((one) => one.owner === PEOPLE);
    assert.deepEqual(entry?.recordTypes, [IDENTITY_CLAIM_TYPE, PERSON_FACT_TYPE]);
    assert.deepEqual(entry?.find?.fields, PEOPLE_FIND_FIELDS);
    const doc = document(w);
    const h = await held(w, doc);
    const items = found(w, {});
    assert.deepEqual(
      items.map((one) => [one.record, one.type]),
      [
        [h.claim, "identity_claim"],
        [h.fact, "person_fact"],
      ],
    );
    assert.deepEqual(items[0]?.cites, [onPage(doc), onPage(doc, 2)]);
    assert.deepEqual(items[0]?.concerns, [h.pat, h.kim]);
    assert.deepEqual(items[1]?.grounds, { basis: { cites: [doc] }, grade: { scale: "capture", letter: "C" } });
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "each part of an ask finds the records it holds of, and one it cannot settle is answered marked and counted apart":
    async (s) => {
      const w = await world(s);
      const h = await held(w, document(w));
      const cases: readonly (readonly [string, Partial<FindAsk>, readonly string[], readonly string[]])[] = [
        ["a kind of claim", { fields: [is("claim_kind", "same_as")] }, [h.claim], []],
        ["a kind of fact", { fields: [is("fact_kind", "locality")] }, [h.fact], []],
        ["whom it is from", { fields: [is("from", h.pat)] }, [h.claim, h.fact], []],
        ["whom it is to", { fields: [is("to", h.kim)] }, [h.claim], []],
        ["a grade", { fields: [is("grade", "C")] }, [h.claim, h.fact], []],
        ["one type", { types: [PERSON_FACT_TYPE] }, [h.fact], []],
        ["a word in a note", { terms: term("clerk") }, [h.claim], []],
        ["an entity", { entities: [h.kim as never] }, [h.claim], []],
        ["days after a fact's start", { on: { from: "2025-12-31", to: "2026-06-01" } }, [], [h.claim, h.fact]],
        ["days before it", { on: { from: "2018-01-01", to: "2018-06-01" } }, [], [h.claim]],
      ];
      for (const [what, ask, matched, undetermined] of cases) {
        const sure = (one: FindItem) => !one.undeterminedAt && one.undetermined.length === 0;
        const items = found(w, ask);
        assert.deepEqual(ids(items.filter(sure)), matched, what);
        assert.deepEqual(ids(items.filter((one) => !sure(one))), undetermined, what);
        const { order: _order, after: _after, limit: _limit, ...count } = { ...ASK, ...ask };
        assert.deepEqual(
          counted(w, count),
          { n: matched.length, undetermined: undetermined.length, bounded: false },
          what,
        );
      }
    },

  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  // canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
  "the link from a source to a person is never found or counted, by a member it names either": async (s) => {
    const w = await world(s);
    const h = await held(w, document(w));
    const callers = [w.ctx.ann, w.ctx.bo, w.ctx.admin, w.ctx.assistant, w.ctx.scheduler];
    const seen = () => callers.map((ctx) => [page(w, { limit: 1 }, ctx), found(w, {}, ctx), counted(w, {}, ctx)]);
    const before = seen();
    w.sources.set("SRC-1", ["ann"]);
    await wrote(w, linkSourceToPerson, { source: "SRC-1", person: h.pat, evidence: "Their account.", sight: ["ann"] });
    assert.deepEqual(seen(), before);
    assert.deepEqual(found(w, { terms: term("account") }), []);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "what rests on a document the caller may not see is left out whole and uncounted, on every page": async (s) => {
    const w = await world(s);
    const open = document(w);
    const h = await held(w, open);
    const bo = () => {
      const walked: string[] = [];
      let after: FindAsk["after"] = null;
      do {
        const got = page(w, { limit: 1, after }, w.ctx.bo);
        assert.equal(got.items.length, 1);
        walked.push(...ids(got.items));
        after = got.next;
      } while (after !== null);
      return [walked, counted(w, {}, w.ctx.bo)];
    };
    const before = bo();
    assert.deepEqual(before, [[h.claim, h.fact], { n: 2, undetermined: 0, bounded: false }]);
    await held(w, document(w, true));
    assert.deepEqual(bo(), before);
    assert.equal(counted(w).n, 4);
    for (const after of ["{", '["x","y"]', "[null,7]"])
      refusedWith(findIn(w.reader, w.ctx.bo, PEOPLE, { ...ASK, after: after as never }), "position_malformed", after);
  },

  "what is withdrawn is not found, counted or named at its passage": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const h = await held(w, doc);
    await wrote(w, withdrawIdentityClaim, { claim: h.claim, reason: "Misread." });
    await wrote(w, withdrawPersonFact, { fact: h.fact, reason: "Misread." });
    assert.deepEqual([found(w, {}), counted(w).n], [[], 0]);
    const at = { document: doc as never, extents: [{ kind: "document", ref: "all" }] as never, limit: 10 };
    assert.deepEqual(value(recordedAtIn(w.reader, w.ctx.ann, PEOPLE, at)), { items: [], bounded: false });
  },

  "what is recorded at a passage names each record that cites it or a part of it, and who recorded it": async (s) => {
    const w = await world(s);
    const [doc, hidden] = [document(w), document(w, true)];
    const h = await held(w, doc);
    await held(w, hidden);
    const at = (document: string, extents: readonly unknown[], limit = 10, ctx: CallContext = w.ctx.ann) =>
      value(recordedAtIn(w.reader, ctx, PEOPLE, { document, extents, limit } as never));
    const item = (record: string, type: string, n: number) => ({
      record,
      type,
      extent: onPage(doc, n).extent,
      recordedBy: "ann",
    });
    const whole = { kind: "document", ref: "the whole document" };
    const all = [
      item(h.claim, "identity_claim", 1),
      item(h.claim, "identity_claim", 2),
      item(h.fact, "person_fact", 3),
    ];
    assert.deepEqual(at(doc, [whole]), { items: all, bounded: false });
    assert.deepEqual(at(doc, [onPage(doc, 2).extent, onPage(doc, 3).extent]), { items: all.slice(1), bounded: false });
    assert.deepEqual(at(doc, [whole], 2), { items: all.slice(0, 2), bounded: true });
    assert.equal(at(hidden, [whole]).items.length, 3);
    assert.deepEqual(at(hidden, [whole], 10, w.ctx.bo), { items: [], bounded: false });
  },

  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "an order by a field runs across the two kinds and pages without a repeat": async (s) => {
    const w = await world(s);
    const h = await held(w, document(w));
    const walk = (field: string, descending: boolean) => {
      const first = page(w, { order: { field, descending }, limit: 1 });
      const rest = page(w, { order: { field, descending }, limit: 1, after: first.next });
      assert.equal(rest.next, null);
      return [...ids(first.items), ...ids(rest.items)];
    };
    assert.deepEqual(walk("recorded", true), [h.fact, h.claim]);
    assert.deepEqual(walk("fact_kind", false), [h.fact, h.claim]);
    assert.deepEqual(walk("grade", true), [h.claim, h.fact].sort(), "one grade, so in the order of their ids");
  },

  // canon:13fwm1 — The tally is bounded and publishes its bound
  "a look stops at its bound over what the caller sees, and goes on from there": async (s) => {
    const w = await world(s);
    const h = await held(w, document(w));
    const db = s.storage.sql;
    const named =
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%people%\\_identity\\_claim' ESCAPE '\\'";
    const [table] = db.exec(named).toArray();
    const columns = db
      .exec(`SELECT name FROM pragma_table_info('${table?.name}') WHERE name NOT IN ('id', 'seq')`)
      .toArray()
      .map((one) => String(one.name))
      .join(", ");
    const copies = (prefix: string, n: number) =>
      db.exec(
        `WITH RECURSIVE k(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM k WHERE i < ${n}) INSERT INTO "${table?.name}" (id, ${columns}) SELECT '${prefix}' || printf('%05d', i), ${columns} FROM k, "${table?.name}" WHERE id = '${h.claim}'`,
      );
    copies("IDC-0000-b", ORGANISATIONS_LOOK_MAX - 2);
    assert.deepEqual(counted(w), { n: ORGANISATIONS_LOOK_MAX, undetermined: 0, bounded: false });
    copies("IDC-0000-c", 1);
    assert.deepEqual(counted(w), { n: ORGANISATIONS_LOOK_MAX, undetermined: 0, bounded: true });
    const ask = { types: [PERSON_FACT_TYPE] };
    const cut = page(w, ask);
    assert.deepEqual([cut.items, cut.scanned], [[], "bounded"]);
    const on = page(w, { ...ask, after: cut.next });
    assert.deepEqual([ids(on.items), on.next, on.scanned], [[h.fact], null, "whole"]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a claim corroborated by lines the caller may not see is not found, counted, named at its passage or read": async (
    s,
  ) => {
    const w = await world(s);
    const [early, late, hidden] = [document(w), document(w), document(w, true)];
    await dated(w, early, "2015-03-01");
    await dated(w, late, "2016-03-01");
    const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
    const office = await entity(w, "office", "Town Clerk");
    const basis = { passage: onPage(hidden) };
    const a = await line(w, pat, office, { basis, valid: days("2014-01-01", "2015-12-31") });
    const b = await line(w, kim, office, { basis, valid: days("2016-01-01", "2017-12-31") });
    const { id } = await wrote(w, claimIdentity, {
      a: pat,
      b: kim,
      kind: "same_as",
      basis: { corroborated: { a: onPage(early), b: onPage(late), fact: { a, b } } },
      grade: "B",
      note: "One clerk.",
    });
    const at = { document: early as never, extents: [{ kind: "document", ref: "all" }] as never, limit: 10 };
    const seen = async (ctx: CallContext) => [
      ids(found(w, { types: [IDENTITY_CLAIM_TYPE] }, ctx)),
      counted(w, {}, ctx).n,
      value(recordedAtIn(w.reader, ctx, PEOPLE, at)).items.length,
      (await looked(w, identityOf, { person: pat }, ctx)).claims.length,
    ];
    assert.deepEqual(await seen(w.ctx.ann), [[id], 1, 1, 1]);
    assert.deepEqual(await seen(w.ctx.bo), [[], 0, 0, 0]);
    refusedWith(await act(w, withdrawIdentityClaim, { claim: id, reason: "x" }, w.ctx.bo), "claim_unknown");
    const expunging = { item: { claim: id }, ground: { ground: "court_order", order: "x" } };
    refusedWith(await act(w, expungeOfPerson, expunging, w.ctx.bo), "claim_unknown");
    assert.equal(heldAndVisible(w.docs.hold, w.ctx.bo, id as never).ok, false);
    assert.equal(heldAndVisible(w.docs.hold, w.ctx.ann, id as never).ok, true);
  },
});
