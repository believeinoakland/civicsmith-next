// What contracts answers to a search, a count and "find in this", through the registry that judges each answer.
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
import { transact } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  CONTRACT_RECORD,
  CONTRACTS_FIND_FIELDS,
  CONTRACTS_LOOK_MAX,
  CONTRACTS_PACKAGE,
  holdClause,
  holdTerms,
  joinSubcontract,
  readContract,
  setPeriod,
  withdrawSubcontract,
} from "../../contract.ts";
import { clauseOf, heldRecord, heldVersion, indexed, reviseRecord } from "../../src/bundle.ts";
import { ContractsState } from "../../src/state.ts";
import {
  act,
  actor,
  captured,
  contract,
  day,
  entity,
  page,
  refusedWith,
  value,
  type World,
  whole,
  world,
} from "./support.ts";

const CONTRACTS = CONTRACTS_PACKAGE.name;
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
const is = (field: string, how: string, of: unknown) => ({ field, is: how, value: of }) as never;

const pageOf = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann) =>
  value(findIn(w.reader, ctx, CONTRACTS, { ...ASK, ...ask }));
const found = (w: World, ask: Partial<FindAsk>, ctx: CallContext = w.ctx.ann) => pageOf(w, ask, ctx).items;
const ids = (items: readonly FindItem[]): readonly string[] => items.map((one) => one.record);
const counted = (w: World, ask: Partial<CountAsk> = {}, ctx: CallContext = w.ctx.ann) => {
  const { order: _order, after: _after, limit: _limit, ...asked } = { ...ASK, ...ask };
  return value(countIn(w.reader, ctx, CONTRACTS, asked));
};

/** A contract numbered as given whose text is the document, its period from the start to the end where they are given,
 *  both stated in section 1. */
async function held(
  w: World,
  kind: string,
  number: string,
  document: string,
  start: string | null = null,
  end: string | null = null,
): Promise<EntityId> {
  const made = await contract(w, kind);
  const citation = `Port Ellery Contract No. 2026-${number}`;
  value(await act(w, holdTerms, { contract: made, citation, text: [whole(document)], amendedBy: null, follows: null }));
  value(await act(w, holdClause, { contract: made, version: 1, path: "1", passage: page(document, 0), requires: [] }));
  const bound = (date: string | null) => (date === null ? null : day(date, { version: 1, path: "1" }));
  value(await act(w, setPeriod, { contract: made, start: bound(start), end: bound(end), longestExtension: null }));
  return made;
}

export const Cases = casesObject({
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  // canon:rv8nb9 — A contract is identified by its entity, and its record has no identity of its own
  "contracts declares its record to a search, and one found is named by its entity and shows what it is and rests on":
    async (s) => {
      const w = await world(s);
      const entry = dimensions(w.reader).find((one) => one.owner === CONTRACTS);
      assert.deepEqual(entry?.recordTypes, [CONTRACT_RECORD]);
      assert.deepEqual(entry?.find?.fields, CONTRACTS_FIND_FIELDS);
      const doc = captured(w);
      const made = await held(w, "franchise", "001", doc, "2026-01-01");
      const [item] = found(w, {});
      assert.deepEqual(item, {
        record: made,
        type: "contract",
        shown: [
          { part: "kind", value: "franchise" },
          { part: "instrument", value: "/eli/xx-port-ellery/port-ellery/contract/2026-001" },
          { part: "versions", value: 1 },
          { part: "terms_held", value: "2026-12-21T09:30:00.250Z" },
          { part: "start", value: "2026-01-01" },
          { part: "end", value: null },
          { part: "longest_extension", value: null },
        ],
        concerns: [made],
        cites: [whole(doc), page(doc, 0)],
        grounds: { basis: { cites: [doc] }, grade: { scale: "capture", letter: "C" } },
        valid: {
          valid: { from: { value: "2026-01-01", precision: "day", zone: "America/Halifax" }, to: null },
        },
        undeterminedAt: false,
        undetermined: [],
      });
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "each part of an ask finds the records it holds of, and a bound not stated is answered undetermined and counted apart":
    async (s) => {
      const w = await world(s);
      const [doc, other] = [captured(w), captured(w)];
      const dated = await held(w, "franchise", "001", doc, "2026-01-01", "2026-06-30");
      const open = await held(w, "grant", "002", other, "2026-03-01");
      const bare = await contract(w, "grant");
      const cases: readonly (readonly [string, Partial<FindAsk>, readonly string[], readonly string[]])[] = [
        ["a kind", { fields: [is("kind", "=", "grant")] }, [open, bare], []],
        [
          "an instrument",
          { fields: [is("instrument", "=", "/eli/xx-port-ellery/port-ellery/contract/2026-002")] },
          [open],
          [],
        ],
        ["any instrument", { fields: [{ field: "instrument", is: "present" }] }, [dated, open], []],
        ["no version yet", { fields: [is("versions", "=", 0)] }, [bare], []],
        ["some version", { fields: [is("versions", ">=", 1)] }, [dated, open], []],
        ["when its text was held", { fields: [is("terms_held", "=", "2026-12-21")] }, [dated, open], []],
        ["the day it ends", { fields: [is("end", "=", "2026-06-30")] }, [dated], [open, bare]],
        ["ending before", { fields: [is("end", "<", "2026-06-30")] }, [], [open, bare]],
        ["ending by", { fields: [is("end", "<=", "2026-06-30")] }, [dated], [open, bare]],
        [
          "starting between",
          { fields: [{ field: "start", is: "between", from: "2026-02-01", to: "2026-03-01" }] },
          [open],
          [bare],
        ],
        ["a grade", { fields: [is("grade", "=", "C")] }, [dated, open], [bare]],
        ["days in the period", { on: { from: "2026-06-30", to: "2026-07-31" } }, [dated], [open, bare]],
        ["days before it", { on: { from: "2025-01-01", to: "2025-12-31" } }, [], [bare]],
        ["words of its instrument", { terms: { op: "term", text: "contract 2026-001", prefix: false } }, [dated], []],
        ["an entity", { entities: [open] }, [open], []],
        ["a document", { documents: [doc] }, [dated], []],
      ];
      for (const [what, ask, matched, undetermined] of cases) {
        const sure = (one: FindItem) => !one.undeterminedAt && one.undetermined.length === 0;
        const items = found(w, ask);
        assert.deepEqual(ids(items.filter(sure)), matched, what);
        assert.deepEqual(ids(items.filter((one) => !sure(one))), undetermined, what);
        const { order: _order, after: _after, limit: _limit, ...asked } = { ...ASK, ...ask };
        const n = { n: matched.length, undetermined: undetermined.length, bounded: false };
        assert.deepEqual(counted(w, asked), n, what);
      }
      const ordered = (descending: boolean) => ids(found(w, { order: { field: "start", descending } }));
      assert.deepEqual(
        [ordered(false), ordered(true)],
        [
          [dated, open, bare],
          [open, dated, bare],
        ],
      );
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "a record resting on anything the caller may not see is left out whole and uncounted, on every page": async (s) => {
    const w = await world(s);
    const [open, hidden] = [captured(w), captured(w, true)];
    const first = await held(w, "franchise", "001", open);
    const amended = await held(w, "franchise", "002", open);
    const last = await held(w, "franchise", "003", open);
    const bo = () => {
      const one = pageOf(w, { limit: 2 }, w.ctx.bo);
      const two = one.next === null ? null : pageOf(w, { limit: 2, after: one.next }, w.ctx.bo);
      return {
        ids: [...ids(one.items), ...ids(two?.items ?? [])],
        next: two?.next ?? null,
        n: counted(w, {}, w.ctx.bo).n,
      };
    };
    assert.deepEqual(bo(), { ids: [first, amended, last], next: null, n: 3 });
    value(
      await act(w, holdTerms, { contract: amended, citation: "", text: [whole(open)], amendedBy: hidden, follows: 1 }),
    );
    const veiled = await held(w, "franchise", "004", hidden);
    const grade = value(await act(w, readContract, { contract: veiled }, w.ctx.bo)).grade;
    assert.equal(grade.letter, null, "read as its parts in sight are, of which there are none");
    assert.deepEqual(bo(), { ids: [first, last], next: null, n: 2 });
    assert.equal(counted(w).n, 4);
    refusedWith(findIn(w.reader, w.ctx.bo, CONTRACTS, { ...ASK, after: '["x","y"]' as never }), "position_malformed");
  },

  // canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
  "what is recorded at a passage names each text, clause and join there, and whoever held it": async (s) => {
    const w = await world(s);
    const [doc, hidden] = [captured(w), captured(w, true)];
    const made = await contract(w);
    const base = { contract: made, citation: "Port Ellery Contract No. 2026-001", amendedBy: null, follows: null };
    value(await act(w, holdTerms, { ...base, text: [whole(doc)] }));
    const requires = [{ quoted: page(doc, 2) }];
    const clause = { contract: made, version: 1, path: "1", passage: page(doc, 1), requires };
    value(await act(w, holdClause, clause, w.ctx.bo));
    const sub = await contract(w);
    value(await act(w, joinSubcontract, { subcontract: sub, contract: made, cites: page(doc, 3) }, w.ctx.bo));
    value(await act(w, joinSubcontract, { subcontract: made, contract: sub, cites: whole(hidden) }));
    const at = (document: string, extents: readonly unknown[], limit = 10, ctx: CallContext = w.ctx.ann) =>
      value(recordedAtIn(w.reader, ctx, CONTRACTS, { document, extents, limit } as never));
    const item = (record: string, extent: unknown, recordedBy: string) => ({
      record,
      type: "contract",
      extent,
      recordedBy,
    });
    const all = [
      item(made, whole(doc).extent, "ann"),
      item(made, page(doc, 1).extent, "bo"),
      item(made, page(doc, 2).extent, "bo"),
      item(sub, page(doc, 3).extent, "bo"),
    ];
    assert.deepEqual(at(doc, [whole(doc).extent]), { items: all, bounded: false });
    assert.deepEqual(at(doc, [page(doc, 2).extent, page(doc, 3).extent]), { items: all.slice(2), bounded: false });
    assert.deepEqual(at(doc, [whole(doc).extent], 1), { items: all.slice(0, 1), bounded: true });
    assert.deepEqual(at(hidden, [whole(hidden).extent], 10, w.ctx.bo), { items: [], bounded: false });
    assert.deepEqual(ids(found(w, {})), [made, sub], "who held a clause is not part of what a contract reads");
    value(await act(w, withdrawSubcontract, { subcontract: sub, contract: made, reason: "Misread." }));
    assert.deepEqual(at(doc, [page(doc, 3).extent]), { items: [], bounded: false });
  },

  // canon:13fwm1 — The tally is bounded and publishes its bound
  "a look stops at its bound over the records the caller sees, says so, and a page goes on from there": async (s) => {
    const w = await world(s);
    const made = [];
    for (let n = 0; n <= CONTRACTS_LOOK_MAX; n++)
      made.push(await contract(w, n === CONTRACTS_LOOK_MAX ? "grant" : "franchise"));
    const last = [...made].sort().at(-1);
    assert.deepEqual(counted(w), { n: CONTRACTS_LOOK_MAX, undetermined: 0, bounded: true });
    const cut = pageOf(w, { entities: [last as EntityId] });
    assert.deepEqual([cut.items, cut.scanned], [[], "bounded"]);
    const on = pageOf(w, { entities: [last as EntityId], after: cut.next });
    assert.deepEqual([ids(on.items), on.next, on.scanned], [[last], null, "whole"]);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a join names its subcontract at a passage only where that contract's record is one the caller finds": async (s) => {
    const w = await world(s);
    const [doc, hidden] = [captured(w), captured(w, true)];
    const main = await contract(w);
    const bare = await entity(w);
    const unseen = await held(w, "franchise", "001", hidden);
    const seen = await contract(w);
    for (const [n, subcontract] of [bare, unseen, seen].entries())
      value(await act(w, joinSubcontract, { subcontract, contract: main, cites: page(doc, n) }));
    const at = (ctx: CallContext) =>
      value(
        recordedAtIn(w.reader, ctx, CONTRACTS, { document: doc, extents: [whole(doc).extent], limit: 10 } as never),
      ).items.map((one) => one.record);
    assert.deepEqual(at(w.ctx.bo), [seen]);
    assert.deepEqual(at(w.ctx.ann), [unseen, seen]);
  },

  // canon:twyb3n — A citation that names no part means the whole document; an extent is never empty
  "the document that amended a contract finds it, is cited whole and is named with who held the version": async (s) => {
    const w = await world(s);
    const [doc, amending] = [captured(w), captured(w)];
    const made = await held(w, "franchise", "001", doc);
    const next = { contract: made, citation: "", text: [whole(doc)], amendedBy: amending, follows: 1 };
    value(await act(w, holdTerms, next, w.ctx.bo));
    const [item] = found(w, { documents: [amending] });
    assert.deepEqual([item?.record, item?.grounds.basis.cites], [made, [doc, amending]]);
    assert.deepEqual(item?.cites, [whole(doc), page(doc, 0), whole(amending)]);
    assert.equal(counted(w, { documents: [amending] }).n, 1);
    const at = (extent: unknown) =>
      value(recordedAtIn(w.reader, w.ctx.ann, CONTRACTS, { document: amending, extents: [extent], limit: 10 } as never))
        .items;
    assert.deepEqual(at(whole(amending).extent), [
      { record: made, type: "contract", extent: whole(amending).extent, recordedBy: "bo" },
    ]);
    assert.deepEqual(at(page(amending, 0).extent), [], "no part of it is cited");
  },

  "a contract is not found by its name, which is its entity's": async (s) => {
    const w = await world(s);
    await contract(w, "franchise", "Harbor dredging");
    assert.deepEqual(found(w, { terms: { op: "term", text: "dredging", prefix: false } }), []);
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a clause held before its file said by whom is named with the member whose write added it": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const made = await held(w, "franchise", "001", doc);
    const second = { contract: made, version: 1, path: "2", passage: page(doc, 1), requires: [] };
    value(await act(w, holdClause, second, w.ctx.bo));
    const state = ContractsState.of(w.contracts);
    const bundle = indexed(state, made)?.bundle ?? assert.fail("the contract is indexed");
    const version = heldVersion(state, w.ctx.ann, bundle, 1);
    // The version's file as it was written before a clause kept its holder.
    const before = { ...version, clauses: version.clauses.map(clauseOf) };
    value(
      transact(w.own, { producedBy: { component: CONTRACTS, version: "test" }, actor: actor("ann") }, (tx) => {
        reviseRecord(state, tx, w.ctx.ann, bundle, heldRecord(state, w.ctx.ann, bundle), [before]);
        return { ok: true as const, value: null };
      }),
    );
    value(await act(w, holdClause, { ...second, path: "3", passage: page(doc, 2) }, w.ctx.bo));
    const at = { document: doc, extents: [0, 1, 2].map((n) => page(doc, n).extent), limit: 10 };
    assert.deepEqual(
      value(recordedAtIn(w.reader, w.ctx.ann, CONTRACTS, at as never)).items.map((one) => one.recordedBy),
      ["ann", "bo", "bo"],
    );
  },
});
