// What organisations answers to a search, a count and "find in this", through the registry that judges each answer.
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
import { attest, chooseGoverning } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  claimIdentity,
  declareTie,
  expunge,
  IDENTITY_CLAIM_TYPE,
  identityOf,
  LINE_TYPE,
  ORGANISATIONS_FIND_FIELDS,
  ORGANISATIONS_LOOK_MAX,
  PERSON_FACT_TYPE,
  readLine,
  recordPersonFact,
  withdrawIdentityClaim,
  withdrawLine,
  withdrawPersonFact,
} from "../../contract.ts";
import {
  act,
  dated,
  days,
  document,
  entity,
  event,
  hiddenEvent,
  line,
  looked,
  onPage,
  pkg,
  refusedWith,
  value,
  type World,
  world,
  wrote,
  ZONE,
} from "./support.ts";

const ORGANISATIONS = pkg("substrate-organisations");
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
  value(findIn(w.reader, ctx, ORGANISATIONS, { ...ASK, ...ask }));
const found = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann) => page(w, ask, ctx).items;
const ids = (items: readonly FindItem[]): readonly string[] => items.map((one) => one.record);
const counted = (w: World, ask: Partial<CountAsk> = {}, ctx: CallContext = w.ctx.ann) => {
  const { order: _order, after: _after, limit: _limit, ...whole } = { ...ASK, ...ask };
  return value(countIn(w.reader, ctx, ORGANISATIONS, whole));
};

/** Pat and Kim, an office Pat held on a document's word, a claim that the two are one, and a fact of Pat's; each read
 *  from the document given and recorded a second after the one before. */
async function held(w: World, doc: string) {
  const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
  const office = await entity(w, "office", "Town Clerk");
  w.clock.advance(1000);
  const post = await line(w, pat, office, { basis: { passage: onPage(doc) }, title: "Acting Town Clerk" });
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
  return { pat, kim, office, post, claim: claim.id as string, fact: fact as string };
}

export const Cases = casesObject({
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "organisations declares its three kinds of record to a search, and each found shows what it is, cites and rests on":
    async (s) => {
      const w = await world(s);
      const entry = dimensions(w.reader).find((one) => one.owner === ORGANISATIONS);
      assert.deepEqual(entry?.recordTypes, [LINE_TYPE, IDENTITY_CLAIM_TYPE, PERSON_FACT_TYPE]);
      assert.deepEqual(entry?.find?.fields, ORGANISATIONS_FIND_FIELDS);
      const doc = document(w);
      const h = await held(w, doc);
      const items = found(w, {});
      assert.deepEqual(
        items.map((one) => [one.record, one.type]),
        [
          [h.post, "line"],
          [h.claim, "identity_claim"],
          [h.fact, "person_fact"],
        ],
      );
      const read = await looked(w, readLine, { line: h.post });
      assert.deepEqual(items[0], {
        record: h.post,
        type: "line",
        shown: [
          { part: "line_kind", value: "holds" },
          { part: "from", value: h.pat },
          { part: "to", value: h.office },
          { part: "capacity", value: "employee" },
          { part: "title", value: "Acting Town Clerk" },
          { part: "machine_written", value: false },
          { part: "recorded", value: read.at },
        ],
        concerns: [h.pat, h.office],
        cites: [onPage(doc)],
        grounds: { basis: { cites: [doc] }, grade: read.assertion, ends: read.ends },
        valid: read.valid,
        undeterminedAt: false,
        undetermined: [],
      });
      assert.deepEqual(items[1]?.cites, [onPage(doc), onPage(doc, 2)]);
      assert.deepEqual(items[1]?.concerns, [h.pat, h.kim]);
      assert.deepEqual(items[2]?.grounds, { basis: { cites: [doc] }, grade: { scale: "capture", letter: "C" } });
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "each part of an ask finds the records it holds of, and one it cannot settle is answered marked and counted apart":
    async (s) => {
      const w = await world(s);
      const h = await held(w, document(w));
      const said = await line(w, h.kim, h.office, {
        capacity: "elected",
        valid: days(null, "2018-12-31"),
        basis: { testimony: { author: "ann", statement: "I saw the clerk sworn in." } },
      });
      const cases: readonly (readonly [string, Partial<FindAsk>, readonly string[], readonly string[]])[] = [
        ["a kind of line", { fields: [is("line_kind", "holds")] }, [h.post, said], []],
        ["a capacity", { fields: [is("capacity", "elected")] }, [said], []],
        ["a kind of claim", { fields: [is("claim_kind", "same_as")] }, [h.claim], []],
        ["a kind of fact", { fields: [is("fact_kind", "locality")] }, [h.fact], []],
        ["whom it is from", { fields: [is("from", h.pat)] }, [h.post, h.claim, h.fact], []],
        ["whom it is to", { fields: [is("to", h.kim)] }, [h.claim], []],
        ["a grade", { fields: [is("grade", "C")] }, [h.post, h.claim, h.fact], []],
        ["testimony's grade", { fields: [is("grade", "D")] }, [said], []],
        ["one type", { types: [PERSON_FACT_TYPE] }, [h.fact], []],
        ["a word in a title, a note and a statement", { terms: term("clerk") }, [h.post, said, h.claim], []],
        ["words of a title", { fields: [{ field: "title", is: "matching", match: term("acting") }] }, [h.post], []],
        ["an entity", { entities: [h.kim as never] }, [said, h.claim], []],
        ["days a post was held", { on: { from: "2025-12-31", to: "2026-06-01" } }, [h.post], [h.claim, h.fact]],
        ["days before any start", { on: { from: "2018-01-01", to: "2018-06-01" } }, [], [said, h.claim]],
        ["days after an unstated start", { on: { from: "2019-01-01", to: "2019-01-01" } }, [], [h.claim, h.fact]],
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

  // canon:ttfbje — A member's ties are seen by that member and by administrators
  // canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
  "a member's declared tie is never found or counted, by its member and administrators either, and moves nothing":
    async (s) => {
      const w = await world(s);
      const h = await held(w, document(w));
      const callers = [w.ctx.ann, w.ctx.bo, w.ctx.admin, w.ctx.assistant, w.ctx.scheduler];
      const seen = () => callers.map((ctx) => [page(w, { limit: 1 }, ctx), found(w, {}, ctx), counted(w, {}, ctx)]);
      const before = seen();
      await wrote(w, declareTie, {
        entity: h.office,
        kind: "holds",
        capacity: "employee",
        note: "I work there.",
        attribution: "team",
      });
      assert.deepEqual(seen(), before);
      assert.deepEqual(found(w, { terms: term("work") }), []);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "what rests on a document or an event the caller may not see is left out whole and uncounted, on every page": async (
    s,
  ) => {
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
    assert.deepEqual(before, [[h.post, h.claim, h.fact], { n: 3, undetermined: 0, bounded: false }]);
    await held(w, document(w, true));
    const appointed = await hiddenEvent(w, "appointment", "2020-01-01");
    const valid = { valid: { from: { event: appointed.id, edge: "start" }, to: null, precision: "day", zone: ZONE } };
    const bounded = await line(w, h.pat, h.office, { valid });
    assert.deepEqual(bo(), before);
    assert.equal(counted(w).n, 7);
    assert.ok(ids(found(w, {})).includes(bounded));
    for (const after of ["{", '["x","y"]', "[null,7]"])
      refusedWith(
        findIn(w.reader, w.ctx.bo, ORGANISATIONS, { ...ASK, after: after as never }),
        "position_malformed",
        after,
      );
  },

  "what is withdrawn is not found, counted or named at its passage": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const h = await held(w, doc);
    await wrote(w, withdrawLine, { line: h.post, reason: "Misread." });
    await wrote(w, withdrawIdentityClaim, { claim: h.claim, reason: "Misread." });
    await wrote(w, withdrawPersonFact, { fact: h.fact, reason: "Misread." });
    assert.deepEqual([found(w, {}), counted(w).n], [[], 0]);
    const at = { document: doc as never, extents: [{ kind: "document", ref: "all" }] as never, limit: 10 };
    assert.deepEqual(value(recordedAtIn(w.reader, w.ctx.ann, ORGANISATIONS, at)), { items: [], bounded: false });
  },

  "what is recorded at a passage names each record that cites it or a part of it, and who recorded it": async (s) => {
    const w = await world(s);
    const [doc, hidden] = [document(w), document(w, true)];
    const h = await held(w, doc);
    await held(w, hidden);
    const at = (document: string, extents: readonly unknown[], limit = 10, ctx: CallContext = w.ctx.ann) =>
      value(recordedAtIn(w.reader, ctx, ORGANISATIONS, { document, extents, limit } as never));
    const item = (record: string, type: string, n: number) => ({
      record,
      type,
      extent: onPage(doc, n).extent,
      recordedBy: "ann",
    });
    const whole = { kind: "document", ref: "the whole document" };
    const all = [
      item(h.post, "line", 1),
      item(h.claim, "identity_claim", 1),
      item(h.claim, "identity_claim", 2),
      item(h.fact, "person_fact", 3),
    ];
    assert.deepEqual(at(doc, [whole]), { items: all, bounded: false });
    assert.deepEqual(at(doc, [onPage(doc, 2).extent, onPage(doc, 3).extent]), { items: all.slice(2), bounded: false });
    assert.deepEqual(at(doc, [whole], 2), { items: all.slice(0, 2), bounded: true });
    assert.equal(at(hidden, [whole]).items.length, 4);
    assert.deepEqual(at(hidden, [whole], 10, w.ctx.bo), { items: [], bounded: false });
  },

  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "an order by a field runs across the three kinds and pages without a repeat": async (s) => {
    const w = await world(s);
    const h = await held(w, document(w));
    const walk = (field: string, descending: boolean) => {
      const first = page(w, { order: { field, descending }, limit: 2 });
      const rest = page(w, { order: { field, descending }, limit: 2, after: first.next });
      assert.equal(rest.next, null);
      return [...ids(first.items), ...ids(rest.items)];
    };
    assert.deepEqual(walk("recorded", true), [h.fact, h.claim, h.post]);
    assert.deepEqual(walk("fact_kind", false), [h.fact, ...[h.claim, h.post].sort()]);
    assert.deepEqual(walk("grade", true), [h.claim, h.post, h.fact].sort(), "one grade, so in the order of their ids");
  },

  // canon:13fwm1 — The tally is bounded and publishes its bound
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  "a look stops at its bound over what the caller sees, goes on from there, and no tie counts towards it": async (
    s,
  ) => {
    const w = await world(s);
    const h = await held(w, document(w));
    const { line: tie } = await wrote(w, declareTie, {
      entity: h.office,
      kind: "holds",
      capacity: "employee",
      note: "I work there.",
      attribution: "team",
    });
    const db = s.storage.sql;
    const [table] = db
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%organisations%\\_line' ESCAPE '\\'")
      .toArray();
    const columns = db
      .exec(`SELECT name FROM pragma_table_info('${table?.name}') WHERE name NOT IN ('id', 'seq')`)
      .toArray()
      .map((one) => String(one.name))
      .join(", ");
    const copies = (of: string, prefix: string, n: number) =>
      db.exec(
        `WITH RECURSIVE k(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM k WHERE i < ${n}) INSERT INTO "${table?.name}" (id, ${columns}) SELECT '${prefix}' || printf('%05d', i), ${columns} FROM k, "${table?.name}" WHERE id = '${of}'`,
      );
    copies(tie, "LIN-0000-a", 300);
    copies(h.post, "LIN-0000-b", ORGANISATIONS_LOOK_MAX - 3);
    assert.deepEqual(counted(w), { n: ORGANISATIONS_LOOK_MAX, undetermined: 0, bounded: false });
    copies(h.post, "LIN-0000-c", 1);
    assert.deepEqual(counted(w), { n: ORGANISATIONS_LOOK_MAX, undetermined: 0, bounded: true });
    const ask = { types: [PERSON_FACT_TYPE] };
    const cut = page(w, ask);
    assert.deepEqual([cut.items, cut.scanned], [[], "bounded"]);
    const on = page(w, { ...ask, after: cut.next });
    assert.deepEqual([ids(on.items), on.next, on.scanned], [[h.fact], null, "whole"]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a line whose event moved past its end is answered with its days undetermined, and the rest of the page with it":
    async (s) => {
      const w = await world(s);
      const [pat, office] = [await entity(w, "person", "Pat Lee"), await entity(w, "office", "Town Clerk")];
      const appointed = await event(w, "appointment", "2020-01-01");
      const valid = {
        valid: { from: { event: appointed.id, edge: "start" }, to: "2021-01-01", precision: "day", zone: ZONE },
      };
      const moved = await line(w, pat, office, { valid });
      w.clock.advance(1000);
      const beside = await line(w, pat, office);
      const later = await wrote(w, attest, {
        event: appointed.id,
        attestation: { testimony: { basis: "The minutes say so.", date: "2022-01-01" } },
      });
      const second = later.attestations.at(-1)?.id;
      await wrote(w, chooseGoverning, { event: appointed.id, attestation: second, reason: "The minutes." });
      const on = { from: "2020-06-01", to: "2020-06-01" };
      assert.deepEqual(
        found(w, { on }).map((one) => [one.record, one.undeterminedAt]),
        [
          [moved, true],
          [beside, false],
        ],
      );
      assert.deepEqual(counted(w, { on }), { n: 1, undetermined: 1, bounded: false });
      assert.deepEqual(found(w, {})[0]?.valid, { valid: { from: null, to: null, precision: "day", zone: ZONE } });
      assert.equal((await looked(w, readLine, { line: moved })).valid.valid.to, "2021-01-01");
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
      value(recordedAtIn(w.reader, ctx, ORGANISATIONS, at)).items.length,
      (await looked(w, identityOf, { person: pat }, ctx)).claims.length,
    ];
    assert.deepEqual(await seen(w.ctx.ann), [[id], 3, 1, 1]);
    assert.deepEqual(await seen(w.ctx.bo), [[], 0, 0, 0]);
    refusedWith(await act(w, withdrawIdentityClaim, { claim: id, reason: "x" }, w.ctx.bo), "claim_unknown");
    const expunging = { item: { claim: id }, ground: { ground: "court_order", order: "x" } };
    refusedWith(await act(w, expunge, expunging, w.ctx.bo), "claim_unknown");
    assert.equal(heldAndVisible(w.docs.hold, w.ctx.bo, id as never).ok, false);
    assert.equal(heldAndVisible(w.docs.hold, w.ctx.ann, id as never).ok, true);
  },
});
