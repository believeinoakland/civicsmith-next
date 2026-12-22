// A page checked alone, by the form its body is written in.
import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { type MarkersEntry, type PageEntry, readMarkers, readPage } from "../contract.ts";
import { ID, OWNER, size, value } from "./support.ts";

const AT = { scope: "corpus", owner: OWNER, table: "told", class: "exported", index: 2 };
const page = (rows: readonly JsonValue[], change: { readonly [field: string]: JsonValue } = {}): string =>
  canonicalJson({ ...AT, export: ID, rows, ...change });
const entryOf = (body: string, rows: number): PageEntry =>
  ({ entry: "page", ...AT, rows, unread: 0, size: size(body), fingerprint: sha256(body) }) as unknown as PageEntry;
const codeOf = (outcome: { readonly ok: boolean; readonly code?: string }) => (outcome.ok ? "ok" : outcome.code);

// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
test("each value of a row is read back as the value the store gave, by its type", () => {
  const row = {
    none: null,
    text: "é",
    whole: 7,
    part: 0.1,
    zero: { real: "-0" },
    far: { real: "inf" },
    near: { real: "-inf" },
    big: { integer: "-9223372036854775808" },
    bytes: { bytes: "AAH/" },
    empty: { bytes: "" },
  };
  const body = page([row]);
  const read = value(readPage(ID, entryOf(body, 1), body));
  assert.equal(read.class, "exported");
  assert.deepEqual(read.rows, [
    {
      none: null,
      text: "é",
      whole: 7,
      part: 0.1,
      zero: -0,
      far: Number.POSITIVE_INFINITY,
      near: Number.NEGATIVE_INFINITY,
      big: -9223372036854775808n,
      bytes: new Uint8Array([0, 1, 255]),
      empty: new Uint8Array(),
    },
  ]);
});

test("a body of other bytes than its entry's, or another size, is altered", () => {
  const body = page([]);
  assert.equal(codeOf(readPage(ID, entryOf(body, 0), page([], { index: 3 }))), "page_altered");
  assert.equal(codeOf(readPage(ID, { ...entryOf(body, 0), size: size(body) + 1 }, body)), "page_altered");
});

test("a body in no canonical form of a page is malformed, though its fingerprint is right", () => {
  const spelled: readonly JsonValue[] = [
    [{ v: true }],
    [{ v: ["list"] }],
    [{ v: { real: "1" } }],
    [{ v: { integer: "007" } }],
    [{ v: { bytes: "AAB=" } }],
    [{ v: { bytes: "A" } }],
    [{ v: { bytes: "AA", real: "inf" } }],
    ["row"],
    "rows",
  ];
  const bodies = [
    ...spelled.map((rows) => page(rows as never)),
    page([], { more: 1 }),
    ` ${page([])}`,
    page([]).replace('"index":2', '"index":2.0'),
    "[]",
    "not json",
  ];
  for (const body of bodies) assert.equal(codeOf(readPage(ID, entryOf(body, 1), body)), "page_malformed", body);
});

// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("a page of another export, place, class or number of rows verifies nowhere but in its own place", () => {
  for (const change of [
    { export: "EXPT-2026-zzzzzzzzzzzzzzzz" },
    { scope: "head" },
    { owner: "@civicsmith/slice-other" },
    { table: "files" },
    { class: "administrators_only" },
    { index: 1 },
  ]) {
    const body = page([], change);
    assert.equal(codeOf(readPage(ID, entryOf(body, 0), body)), "page_misplaced", JSON.stringify(change));
  }
  const body = page([{ id: 1 }]);
  assert.equal(codeOf(readPage(ID, entryOf(body, 2), body)), "page_misplaced");
});

// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
test("a page of markers gives each its key as the store gave it, and refuses one that is no marker", () => {
  const marker = {
    owner: OWNER,
    table: "told",
    key: { id: { integer: "9007199254740993" } },
    ground: { ground: "court_order", order: "A-12" },
    by: "ann",
    at: "2026-12-22T09:30:00.000Z",
    exportClass: "exported",
    project: null,
  };
  const written = (markers: readonly JsonValue[]) => canonicalJson({ export: ID, index: 0, markers, scope: "corpus" });
  const listed = (body: string, markers: number): MarkersEntry =>
    ({
      entry: "markers",
      scope: "corpus",
      index: 0,
      markers,
      size: size(body),
      fingerprint: sha256(body),
    }) as MarkersEntry;
  const body = written([marker]);
  assert.deepEqual(value(readMarkers(ID, listed(body, 1), body)), [{ ...marker, key: { id: 9007199254740993n } }]);
  assert.equal(codeOf(readMarkers(ID, listed(body, 0), body)), "page_misplaced");
  for (const wrong of [
    { ...marker, ground: { ground: "a whim" } },
    { ...marker, exportClass: "never" },
    { ...marker, content: "what was removed" },
    { ...marker, key: "id" },
    { ...marker, project: "" },
  ]) {
    const other = written([wrong]);
    assert.equal(codeOf(readMarkers(ID, listed(other, 1), other)), "page_malformed", JSON.stringify(wrong));
  }
});
