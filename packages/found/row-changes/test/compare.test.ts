import assert from "node:assert/strict";
import { test } from "node:test";
import { compareRows, ROW_CHARS_MAX, type RowCounts, type RowsGiven } from "../contract.ts";
import { compared, opened, shelfOf } from "./given.ts";

const counted = (some: Partial<RowCounts>): RowCounts => ({
  added: 0,
  removed: 0,
  changed: 0,
  undetermined: 0,
  ...some,
});
const ofRows = (rows: readonly (readonly [string | null, string])[]): RowsGiven => ({
  rows: async function* () {
    for (const [key, value] of rows) yield { key, fields: [{ field: "v", value }] };
  },
});

/** A table of a page: the words before it, its two columns, and its rows by their ids from 1. */
const table = (title: string, column: string, ...cells: readonly string[]): string =>
  `<h2>${title}</h2><table><tr><th>id<th>${column}${cells.map((one, at) => `<tr><td>${at + 1}<td>${one}`).join("")}</table>`;
const PERMITS = "<table><tr><th>id<th>name<tr><td>1<td>Oak<tr><td>2<td>Elm</table>";
const CSV = "id,name,fee\n1,Oak,5\n2,Elm,6\n3,Fir,7\n";

/** Two versions, and how many of their rows are told as what. */
const PAIRS: readonly (readonly [string, string, string, Partial<RowCounts>])[] = [
  ["rows in another order", CSV, "id,name,fee\n3,Fir,7\n1,Oak,5\n2,Elm,6\n", {}],
  ["a column moved", CSV, "fee,id,name\n5,1,Oak\n6,2,Elm\n7,3,Fir\n", {}],
  ["a column renamed", CSV, CSV.replace("fee", "cost"), { changed: 3 }],
  ["the key's column renamed", CSV, CSV.replace("id", "ID"), { undetermined: 6 }],
  ["an emptied list", CSV, "id,name,fee\n", { undetermined: 3 }],
  ["a list that was empty", '{"rows":[]}', '{"rows":[{"id":1},{"id":2}]}', { undetermined: 2 }],
  ["two empty lists", '{"at":1,"rows":[]}', '{"at":2,"rows":[]}', {}],
  ["two empty lists of a named dataset", '{"id":1,"at":1,"rows":[]}', '{"id":1,"at":2,"rows":[]}', {}],
  [
    "an emptied list in a record that has the key of one of its rows",
    '{"id":1,"permits":[{"id":1},{"id":2}]}',
    '{"id":1,"permits":[]}',
    { undetermined: 3 },
  ],
  [
    "the same of XML, filled again",
    '<office id="1"><permits/></office>',
    '<office id="1"><permits><permit id="1"/><permit id="2"/></permits></office>',
    { undetermined: 3 },
  ],
  [
    "an emptied list beside another that has its keys",
    '{"permits":[{"id":1},{"id":2}],"staff":[{"id":1}]}',
    '{"permits":[],"staff":[{"id":1}]}',
    { undetermined: 3 },
  ],
  [
    "a list that another beside it outgrew",
    '{"permits":[{"id":1},{"id":2}],"staff":[{"id":1}]}',
    '{"permits":[{"id":1},{"id":2}],"staff":[{"id":1},{"id":2},{"id":3}]}',
    { undetermined: 5 },
  ],
  [
    "the same of XML",
    '<l><permit id="1"/><permit id="2"/><staff id="1"/></l>',
    '<l><permit id="1"/><permit id="2"/><staff id="1"/><staff id="2"/><staff id="3"/></l>',
    { undetermined: 5 },
  ],
  [
    "a web page's table that another outgrew",
    `${PERMITS}<table><tr><th>id<th>staff<tr><td>1<td>Ann</table>`,
    `${PERMITS}<table><tr><th>id<th>staff<tr><td>1<td>Ann<tr><td>2<td>Bo<tr><td>3<td>Cy</table>`,
    { undetermined: 5 },
  ],
  [
    "a table whose headings changed where it stands, beside another",
    `${PERMITS}<table><tr><th>id<th>staff<tr><td>1<td>Ann</table>`,
    `${PERMITS.replace("name", "street")}<table><tr><th>id<th>staff<tr><td>1<td>Bo</table>`,
    { changed: 2 },
  ],
  [
    "a table in whose place another stands, with other headings and another title",
    table("Permits", "name", "Oak", "Elm"),
    table("Staff", "person", "Ann", "Bo", "Cy"),
    { undetermined: 5 },
  ],
  [
    "a table whose headings changed under its title, beside one that keeps them and a new one",
    table("Open", "name", "Oak", "Elm") + table("Closed", "name", "Fir"),
    table("News", "item", "Fair") + table("Open", "street", "Oak", "Elm") + table("Closed", "name", "Fir"),
    { changed: 2 },
  ],
  [
    "a table taken away before another like it, which nothing else tells from it",
    table("", "name", "Oak", "Elm", "Fir") + table("", "name", "Ash", "Bay"),
    table("", "name", "Ash", "Bay") + table("", "name", "Yew"),
    { undetermined: 5 },
  ],
  ["a list under another name", '{"permits":[{"id":1},{"id":2}]}', '{"licenses":[{"id":1}]}', { removed: 1 }],
  [
    "a record that has an empty list",
    '{"id":1,"status":"open","permits":[]}',
    '{"id":1,"status":"shut","permits":[]}',
    { changed: 1 },
  ],
  [
    "a feed that lists nothing",
    "<rss><channel><id>1</id><item><id>1</id></item><item><id>2</id></item></channel></rss>",
    "<rss><channel><id>1</id></channel></rss>",
    { undetermined: 2 },
  ],
  ["an outage in the rows' place", '[{"id":1},{"id":2}]', '{"error":"down"}', { undetermined: 3 }],
  ["an outage of plain words", CSV, "Down for maintenance.\nTry again.\n", { undetermined: 5 }],
  [
    "a key on several rows",
    '[{"id":1,"a":1},{"id":2}]',
    '[{"id":1,"a":1},{"id":1,"a":2},{"id":2}]',
    { undetermined: 1 },
  ],
  ["a key on several rows of both, alike", '[{"id":1},{"id":1},{"id":2}]', '[{"id":2},{"id":1},{"id":1}]', {}],
  ["a row without a key", '[{"id":1},{"a":1}]', '[{"id":1},{"a":2}]', { undetermined: 2 }],
  [
    "a number beyond what is counted exactly",
    '[{"id":1,"a":9007199254740992}]',
    '[{"id":1,"a":9007199254740993}]',
    { changed: 1 },
  ],
  [
    "a key as long",
    '[{"id":90071992547409921},{"id":1}]',
    '[{"id":90071992547409922},{"id":1}]',
    { added: 1, removed: 1 },
  ],
  ["more names than cells", "id,a,b,c\n1,x\n2,y\n3,z,,w\n", "id,a,b,c\n1,x\n2,y,,\n3,z\n", { changed: 1 }],
];

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:v4vvtc — What is followed, and how each is read
for (const [name, before, after, some] of PAIRS)
  test(`two versions compared: ${name}`, async () => {
    const { counts, rows } = await compared(await opened(before, "id"), await opened(after, "id"));
    assert.deepEqual(counts, counted(some));
    const became = (one: string) => rows.filter((row) => row.became === one).length;
    assert.deepEqual(
      {
        added: became("added"),
        removed: became("removed"),
        changed: became("changed"),
        undetermined: became("undetermined"),
      },
      counts,
    );
  });

test("each row is told by its key, field by field, in the order of the later version, those gone last", async () => {
  const before = '[{"id":1,"a":"x","b":[1,2]},{"id":2,"a":"y"},{"id":3,"a":"z","c":null},{"id":5},{"id":5,"a":1}]';
  const after = '[{"id":4,"a":"n"},{"id":5},{"id":3,"a":"z"},{"a":"none"},{"id":1,"b":[1,3],"d":true,"a":"x"}]';
  const { rows } = await compared(await opened(before, "id"), await opened(after, "id"));
  const alone = (was: unknown, now: unknown) => ({ was, now });
  assert.deepEqual(rows, [
    {
      key: "4",
      became: "added",
      why: null,
      fields: [
        { field: "id", ...alone(null, 4) },
        { field: "a", ...alone(null, "n") },
      ],
    },
    { key: null, became: "undetermined", why: "key_missing", fields: [{ field: "a", ...alone(null, "none") }] },
    {
      key: "1",
      became: "changed",
      why: null,
      fields: [
        { field: "b", ...alone([1, 2], [1, 3]) },
        { field: "d", ...alone(null, true) },
      ],
    },
    {
      key: "2",
      became: "removed",
      why: null,
      fields: [
        { field: "id", ...alone(2, null) },
        { field: "a", ...alone("y", null) },
      ],
    },
    {
      key: "5",
      became: "undetermined",
      why: "key_repeated",
      fields: [
        { field: "id", ...alone(5, null) },
        { field: "a", ...alone(1, null) },
      ],
    },
  ]);
});

test("a place is good for the two versions that answered it, and no other", async () => {
  const one = ofRows([
    ["a", "1"],
    ["b", "1"],
  ]);
  const two = ofRows([
    ["a", "2"],
    ["b", "2"],
  ]);
  const first = await compareRows(one, two, shelfOf(), { after: null, limit: 1 });
  assert.ok(first.ok && first.next !== null);
  const refused = { ok: false, code: "row_place_malformed" };
  assert.deepEqual(await compareRows(two, one, shelfOf(), { after: first.next, limit: 1 }), refused);
  assert.deepEqual(await compareRows(one, two, shelfOf(), { after: "0", limit: 1 }), refused);
});

test("a row over the bound ends a comparison", async () => {
  const over = { ok: false, code: "over_limit", size: ROW_CHARS_MAX + 1, bound: ROW_CHARS_MAX } as const;
  const cut: RowsGiven = {
    rows: async function* () {
      yield { key: "a", fields: [] };
      yield over;
    },
  };
  assert.deepEqual(await compareRows(ofRows([["a", "1"]]), cut, shelfOf(), null), over);
});

test("a long comparison is put on the shelf and comes to the same; a short one writes nothing", async () => {
  const many = 350_000;
  const long = (later: boolean): RowsGiven => ({
    rows: async function* () {
      for (let at = later ? 2 : 0; at < many + (later ? 1 : 0); at++)
        yield { key: `k${at}`, fields: [{ field: "v", value: later && at % 100_000 === 7 ? "other" : at }] };
    },
  });
  const shelf = shelfOf();
  const page = await compareRows(long(false), long(true), shelf, { after: null, limit: 100 });
  assert.ok(page.ok);
  assert.ok(shelf.parts.size > 0);
  assert.deepEqual(page.counts, counted({ added: 1, removed: 2, changed: 4 }));
  assert.equal(page.next, null);
  assert.deepEqual(
    page.rows.map(({ key }) => key),
    [...Array.from({ length: 4 }, (_, one) => `k${one * 100_000 + 7}`), `k${many}`, "k0", "k1"],
  );
  const short = shelfOf();
  await compareRows(ofRows([["a", "1"]]), ofRows([["a", "2"]]), short, null);
  assert.equal(short.parts.size, 0);
});

test("rows that all have one key are told as they are, though they pass what is held at once", async () => {
  const many = 170_000;
  const ofOneKey = (from: number): RowsGiven => ({
    rows: async function* () {
      for (let at = 0; at < many; at++) yield { key: "k", fields: [{ field: "v", value: at + from }] };
    },
  });
  const page = await compareRows(ofOneKey(0), ofOneKey(3), shelfOf(), { after: null, limit: 10 });
  assert.ok(page.ok);
  assert.deepEqual(page.counts, counted({ undetermined: 6 }));
  assert.deepEqual(
    page.rows.map(({ fields }) => fields[0]),
    [0, 1, 2]
      .map(
        (at) =>
          ({ field: "v", was: null, now: many + at }) as { field: string; was: number | null; now: number | null },
      )
      .concat([0, 1, 2].map((at) => ({ field: "v", was: at, now: null }))),
  );
});
