// The rows of a dataset, whatever text it is written in, and two versions of one set against each other.
import assert from "node:assert/strict";
import { test } from "node:test";
import { countDifferences, HELD_KEYS, heldShelf, pageOfDifferences } from "../src/rows/compare.ts";
import { readRows } from "../src/rows/read.ts";
import type { ReadPart } from "../src/rows/source.ts";
import { type Rows, RowTooLong, rowTextMax } from "../src/rows/values.ts";

const partsOf =
  (bytes: Uint8Array): ReadPart =>
  async (offset, length) => ({ bytes: bytes.slice(offset, offset + length), size: bytes.length });
const file = (text: string): ReadPart => partsOf(new TextEncoder().encode(text));

/** The rows of a text, read a few hundred bytes at a time so that every value is cut somewhere. */
async function rowsOf(read: ReadPart, key = "id", window = 512): Promise<readonly unknown[] | null> {
  const rows = await readRows(read, window, key);
  if (rows === null) return null;
  const all: unknown[] = [];
  await rows.each((row) => void all.push(row));
  return all;
}
const held = async (text: string, key = "id"): Promise<Rows> =>
  (await readRows(file(text), 4096, key)) ?? assert.fail("it holds no rows");

// canon:v4vvtc — What is followed, and how each is read
test("rows are read from every form a portal answers in", async () => {
  const two = [
    { id: 1, b: "q" },
    { id: 2, b: "r" },
  ];
  const texts: readonly (readonly [string, string, readonly unknown[]])[] = [
    ["a list of records", '[{"id":1,"b":"q"},{"id":2,"b":"r"}]', two],
    ["a list within an answer", '{"meta":{"n":[1,2]},"data":[{"id":1,"b":"q"},{"id":2,"b":"r"}],"x":"]"}', two],
    [
      "columns named apart from the rows",
      '{"meta":{"view":{"columns":[{"name":"ID","fieldName":"id"},{"fieldName":"b"}]}},"data":[[1,"q"],[2,"r"]]}',
      two,
    ],
    ["a list whose first row names the fields", '[["id","b"],[1,"q"],[2,"r"]]', two],
    [
      "rows fewer than the columns told beside them, as ArcGIS answers",
      '{"fields":[{"name":"id"},{"name":"b"},{"name":"c"}],"features":[{"attributes":{"id":1,"b":"q"}},{"attributes":{"id":2,"b":"r"}}]}',
      two,
    ],
    [
      "columns that have a field of the key's own name, as CKAN answers",
      '{"result":{"fields":[{"id":"_id"},{"id":"id"},{"id":"b"}],"records":[{"id":1,"b":"q"},{"id":2,"b":"r"}]}}',
      two,
    ],
    [
      "rows that stand deeper than another list",
      '{"notes":[{"n":"x"},{"n":"y"}],"result":{"data":{"rows":[{"id":1,"b":"q"},{"id":2,"b":"r"}]}}}',
      two,
    ],
    [
      "rows as lists that stand deeper than a list of records",
      '{"notes":[{"n":"x"}],"meta":{"columns":["id","b"]},"result":{"rows":[[1,"q"],[2,"r"]]}}',
      two,
    ],
    [
      "an element of XML that has the key, beside others repeated more often",
      '<r><fields><field name="id"/><field name="b"/></fields><rows><row><id>1</id><b>q</b></row></rows></r>',
      [{ id: "1", b: "q" }],
    ],
    ["a record to a line", '{"id":1,"b":"q"}\n{"id":2,"b":"r"}\n', two],
    [
      "features of a map",
      '{"type":"FeatureCollection","features":[{"type":"Feature","properties":{"id":1},"geometry":{"x":1}}]}',
      [{ id: 1, geometry: { x: 1 } }],
    ],
    [
      "elements of XML",
      '<?xml version="1.0"?><!-- c --><r><row><id>1</id><n>A &amp; B</n></row><row><id>2</id><n><![CDATA[<b>]]></n></row></r>',
      [
        { id: "1", n: "A & B" },
        { id: "2", n: "<b>" },
      ],
    ],
    [
      "a page's table",
      "<!DOCTYPE html><html><body><table><tr><th>id</th><th>n</th></tr><tr><td>1<td>a > b</tr><tr><td>2</td><td>c</td></tr></table></body></html>",
      [
        { id: "1", n: "a > b" },
        { id: "2", n: "c" },
      ],
    ],
    [
      "commas, with quotes",
      'id,n\r\n1,"a ""q"", b"\r\n2,\r\n',
      [
        { id: "1", n: 'a "q", b' },
        { id: "2", n: "" },
      ],
    ],
    [
      "tabs",
      "id\tn\n1\ta\n2\tb",
      [
        { id: "1", n: "a" },
        { id: "2", n: "b" },
      ],
    ],
    [
      "columns of a fixed width",
      "id    name\n----- -----\n1     Ann B\n2     Bo\n",
      [
        { id: "1", name: "Ann B" },
        { id: "2", name: "Bo" },
      ],
    ],
  ];
  for (const [name, text, expected] of texts) assert.deepEqual(await rowsOf(file(text)), expected, name);
  const records = await rowsOf(file("id: 1\nname: Ann\n\nid: 2\nname: Bo\n"));
  assert.deepEqual(records, [
    { id: "1", name: "Ann" },
    { id: "2", name: "Bo" },
  ]);
  const lines = await rowsOf(file("The first line\nThe second line\n"));
  assert.equal(lines?.length, 2, "any other text is a row to a line");
  const log = await rowsOf(file("[2026-12-01] The gate is open.\n[2026-12-02] The gate is shut.\n"));
  assert.equal(log?.length, 2, "a line that begins with a bracket is no JSON");
});

test("a text is read in the encoding its bytes show, and what is no text holds no rows", async () => {
  const written = "id,n\n1,Peña\n";
  const wide = new Uint8Array(2 + written.length * 2);
  wide.set([0xff, 0xfe]);
  [...written].forEach((letter, at) => {
    wide.set([letter.charCodeAt(0) & 0xff, letter.charCodeAt(0) >> 8], 2 + at * 2);
  });
  assert.deepEqual(await rowsOf(partsOf(wide)), [{ id: "1", n: "Peña" }]);
  const latin = Uint8Array.from(written, (letter) => letter.charCodeAt(0));
  assert.deepEqual(await rowsOf(partsOf(latin)), [{ id: "1", n: "Peña" }]);
  for (const text of ["", "  \n", "%PDF-1.7 id,n", "PK\u0003\u0004 id,n", "[]", '{"error":{"code":500}}', '{"id":1'])
    assert.equal(await rowsOf(file(text)), null);
});

// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
test("one row longer than is read stops the reading, and says so", async () => {
  const text = `id,n\n1,"${"x".repeat(rowTextMax + 10)}"\n`;
  await assert.rejects(rowsOf(file(text), "id", 1 << 20), RowTooLong);
});

const noDifference = { added: 0, removed: 0, changed: 0, undetermined: 0 };
const BEFORE = "id,n\n1,a\n2,b\n3,c\n,x\n,y\n5,q\n5,r";
const NOW = "id,n\n1,a\n2,z\n4,c\n,x\n,w\n5,q\n5,s";

const told = (...args: Parameters<typeof countDifferences>) =>
  countDifferences(...args).then((one) => (typeof one === "string" ? one : one.counts));

// canon:v4vvtc — What is followed, and how each is read
// canon:k96jgc — Following watches and captures, and never says what a change means
test("rows are matched by their key and never by place, and one with none, or one that is repeated, is not guessed", async () => {
  // However few rows are held at once, the answer is the same.
  const page = async (...[before, now, from, most]: readonly [Rows, Rows, number, number]) => {
    const read = await pageOfDifferences(before, now, "id", ["a", "b"], from, 50, heldShelf(), most);
    return typeof read === "string" ? assert.fail(read) : read;
  };
  for (const most of [HELD_KEYS, 1]) {
    const [before, now] = [await held(BEFORE), await held(NOW)];
    const told = await page(before, now, 0, most);
    assert.deepEqual(told.counts, { added: 1, removed: 1, changed: 1, undetermined: 4 }, String(most));
    assert.deepEqual(told.rows.map(({ key, became, why }) => [key, became, why].join(" ")).sort(), [
      " undetermined key_missing",
      " undetermined key_missing",
      "2 changed ",
      "3 removed ",
      "4 added ",
      "5 undetermined key_repeated",
      "5 undetermined key_repeated",
    ]);
    const changed = told.rows.find(({ became }) => became === "changed");
    assert.deepEqual(changed?.fields, [{ field: "n", was: "b", now: "z" }]);
    const second = await page(before, now, 5, most);
    assert.deepEqual([second.rows.length, second.total], [2, 7]);
    assert.deepEqual([...told.rows.slice(5)], second.rows, "a page goes on where the one before ended");
  }
});

test("lines that tell of no key are only added or gone, and those both versions hold as often are the same", async () => {
  const counts = await told(await held("a b\nc d\nc d\n"), await held("c d\nc d\ne f\n"), "id", ["a", "b"]);
  assert.deepEqual(counts, { added: 1, removed: 1, changed: 0, undetermined: 0 });
});

test("the same rows in another order, or with their fields in another order, are no difference", async () => {
  const [one, other] = [
    await held('[{"id":1,"b":{"x":1,"y":2}},{"id":2}]'),
    await held('[{"id":2},{"b":{"y":2,"x":1},"id":1}]'),
  ];
  assert.deepEqual(await told(one, other, "id", ["a", "b"]), noDifference);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an answer of no rows in place of rows is told as that, and rows that lost their key as undetermined, never as gone", async () => {
  const before = await held("id,n\n1,a\n2,b\n3,c\n");
  const against = async (text: string) => await told(before, await held(text), "id", ["a", "b"]);
  for (const text of ["Service temporarily unavailable.", "id,n\n"])
    assert.equal(await against(text), "rows_in_one", text);
  assert.equal(await told(await held("id,n\n"), await held("id,m\n"), "id", ["a", "b"]), "no_rows");
  assert.deepEqual(await against("key,n\n1,a\n2,b\n3,c\n"), { ...noDifference, undetermined: 6 });
  const of = async (n: string) => await held(`{"fields":[{"name":"a"},{"name":"b"}],"rows":[{"x":${n}}]}`, "none");
  const lost = await countDifferences(await of("1"), await of("2"), "none", ["a", "b"]);
  assert.deepEqual(lost, { counts: noDifference, isTold: false }, "no list has the key, so nothing is said of them");
});

test("a key that stands on nearly every row is counted holding no more of them than any other", async () => {
  // A row as it is read is let go of at once, so what is held is the numbers put away and what tells keys apart.
  const rows = (changed: number): Rows => ({
    keyed: true,
    each: async (take) => {
      for (let n = 0; n < 60_000; n += 1) take({ id: n % 3, n: n === changed ? -1 : n });
    },
  });
  const chunks = { most: 0, put: 0 };
  const shelf = heldShelf();
  const watched = {
    ...shelf,
    put: (...given: Parameters<typeof shelf.put>) => {
      chunks.put += 1;
      chunks.most = Math.max(chunks.most, given[3].length);
      shelf.put(...given);
    },
  };
  const counts = await countDifferences(rows(-1), rows(41_999), "id", ["a", "b"], watched, 5000);
  assert.deepEqual(counts, { counts: { ...noDifference, undetermined: 2 }, isTold: true });
  assert.ok(chunks.put > 30 && chunks.most < 10_000, JSON.stringify(chunks));
});

test("numbers longer than a number holds are read as they are written", async () => {
  const text = '[{"id":9007199254740993,"n":1.50},{"id":9007199254740992,"n":37.80436390000001}]';
  assert.deepEqual(await rowsOf(file(text)), [
    { id: "9007199254740993", n: 1.5 },
    { id: 9007199254740992, n: 37.80436390000001 },
  ]);
  const counts = await told(await held(text), await held(text.replace("740993", "740995")), "id", ["a", "b"]);
  assert.deepEqual(counts, { ...noDifference, added: 1, removed: 1 });
});
