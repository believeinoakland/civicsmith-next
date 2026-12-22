// What a dimension's reads are made of: the one judge over the records it gives, and its records at a passage.
import assert from "node:assert/strict";
import { test } from "node:test";
import { keysHeld } from "@civicsmith/found-query";
import type { Actor } from "@civicsmith/kernel-store";
import {
  type FindAsk,
  type FindRecord,
  findField,
  findParts,
  type RecordedAt,
  type RecordedAtAsk,
  recordedWithin,
  searchOver,
} from "../contract.ts";
import { context, id, refusedWith, type, value } from "./support.ts";

const ASK: FindAsk = {
  types: null,
  terms: null,
  entities: null,
  documents: null,
  fields: [{ field: "kind", is: "=", value: "grant" }],
  on: null,
  order: null,
  after: null,
  limit: 1,
};

const record = (name: string, kind: string): FindRecord => ({
  place: { at: "", id: name },
  type: type("payment"),
  concerns: () => [],
  cites: () => [],
  texts: () => [],
  field: () => keysHeld(kind),
  during: () => true,
  item: () => ({
    record: id(name),
    type: type("payment"),
    shown: findParts({ kind, stage: undefined, basis: null }),
    concerns: [],
    cites: [],
    grounds: { basis: { cites: [] }, grade: null },
    valid: null,
  }),
});

// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
test("a dimension's read and count are the one judge's over its records for the call, and a foreign position is refused", async () => {
  const ctx = await context();
  const asked: unknown[] = [];
  const held = [record("PAY-1", "grant"), record("PAY-2", "loan"), record("PAY-3", "grant")];
  const fields = [findField("kind", "closed", { values: ["grant", "loan"], sortable: false })];
  assert.deepEqual(fields[0], { name: "kind", holds: "closed", values: ["grant", "loan"], sortable: false });
  const made = searchOver(
    fields,
    () => ({ zone: null, most: 10, places: /^$/ }),
    (...given) => {
      asked.push(given);
      return (after) => held.filter((one) => after === null || one.place.id > after.id);
    },
  );
  assert.equal(made.fields, fields);
  const first = value(made.find(ctx, ASK));
  assert.deepEqual(first.items, [{ ...held[0]?.item(), undeterminedAt: false, undetermined: [] }]);
  assert.deepEqual(first.items[0]?.shown, [
    { part: "kind", value: "grant" },
    { part: "basis", value: null },
  ]);
  const second = value(made.find(ctx, { ...ASK, after: first.next }));
  assert.deepEqual([second.items.map((one) => one.record), second.next], [["PAY-3"], null]);
  assert.deepEqual(value(made.count(ctx, ASK)), { n: 2, undetermined: 0, bounded: false });
  assert.deepEqual(asked[0], [ctx, ASK]);
  refusedWith(made.find(ctx, { ...ASK, after: "elsewhere" as FindAsk["after"] }), {
    code: "position_malformed" as never,
  });
});

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
test("what is recorded within a passage is each record citing it or a part of it, once there, cut at the page or the look", () => {
  const page = { kind: "pdf-page", page: 13, ref: "page 14" } as const;
  const region = { kind: "pdf-page", page: 13, rect: [0, 0, 100, 100], ref: "page 14, a region" } as const;
  const at = (name: string, extent: object = page): RecordedAt => ({
    record: id(name),
    type: type("payment"),
    extent: extent as never,
    recordedBy: "ann" as Actor,
  });
  const ask = (extra: Partial<RecordedAtAsk> = {}): RecordedAtAsk => ({
    document: id("INFO-1"),
    extents: [page as never],
    limit: 10,
    ...extra,
  });
  const given = [at("A"), at("A", { ...page, ref: "p. 14" }), at("A", region), at("B", { ...page, page: 2 }), at("C")];
  const names = (asked: RecordedAtAsk, most = 100) => {
    const read = recordedWithin(given, asked, most);
    return [read.items.map((one) => one.record).join(""), read.bounded];
  };
  assert.deepEqual(names(ask()), ["AAC", false]);
  assert.deepEqual(names(ask({ extents: [region as never] })), ["A", false]);
  assert.deepEqual(names(ask({ limit: 2 })), ["AA", true]);
  assert.deepEqual(names(ask(), 4), ["AA", true]);
});
