import assert from "node:assert/strict";
import { test } from "node:test";
import { openRows, ROW_CHARS_MAX, type RowForm } from "../contract.ts";
import { opened, plainly, rowsIn, textOf } from "./given.ts";

const ROWS = [
  ["7", { id: "7", name: "Oak St" }],
  ["8", { id: "8", name: "Elm St" }],
];

const FORMS: readonly (readonly [string, RowForm, string])[] = [
  ["JSON", "json", '{"meta":{"n":2},"rows":[{"id":"7","name":"Oak St"},{"id":"8","name":"Elm St"}]}'],
  ["JSON, a value to a line", "json", '{"id":"7","name":"Oak St"}\n{"id":"8","name":"\\u0045lm St"}\n'],
  ["JSON, lists under a first list of names", "json", '[["id","name"],["7","Oak St"],["8","Elm St"]]'],
  [
    "XML",
    "xml",
    '<?xml version="1.0"?><list id="all"><row id="7"><name>Oak St</name></row><row id="8"><name><![CDATA[Elm St]]></name></row></list>',
  ],
  [
    "a web page",
    "table",
    '<!doctype html><title>T</title><table><tr><td>menu<td>x<tr><td>a<td>b<tr><td>c<td>d<tr><td>e<td>f</table><table class="a>b"><tr><th>id</th><th>name</th></tr><tr><td>7</td><td>Oak&nbsp;St</td></tr><tr><td>8</td><td><b>Elm</b> St</td></tr></table>',
  ],
  ["commas", "parted", 'id,name\r\n7,"Oak St"\r\n8,Elm St\r\n'],
  ["tabs, below a title", "parted", "Streets\nid\tname\n7\tOak St\n8\tElm St"],
  ["semicolons", "parted", "id;name\n7;Oak St\n8;Elm St"],
  ["bars", "parted", "id | name\n7 | Oak St\n8 | Elm St"],
  ["columns", "columns", "id   name\n---  -------\n7    Oak St\n8    Elm St\n"],
  ["records", "records", "id: 7\nname: Oak St\n\nid: 8\nname: Elm\n  St\n"],
];

// canon:v4vvtc — What is followed, and how each is read
for (const [name, form, text] of FORMS)
  test(`the rows of a text are read however it writes them: ${name}`, async () => {
    const found = await opened(text, "id");
    assert.equal(found.form, form);
    assert.deepEqual((await rowsIn(found)).map(plainly), ROWS);
    assert.equal((await rowsIn(found)).length, 2, "given afresh at each call");
  });

test("any other text has a row to each line, told by its words", async () => {
  const found = await opened("Oak Street\n\n  Elm Street \n", "id");
  assert.equal(found.form, "lines");
  assert.deepEqual(
    (await rowsIn(found)).map((row) => "key" in row && row.key),
    ["Oak Street", "Elm Street"],
  );
});

test("the rows are the list whose records have the key, not a longer one, one within them, or one of the columns", async () => {
  const keys = async (text: string) => (await rowsIn(await opened(text, "id"))).map((row) => "key" in row && row.key);
  const longer = '{"tags":[{"t":1},{"t":2},{"t":3}],"rows":[{"id":7,"items":[{"id":1},{"id":2}]},{"id":8}]}';
  assert.deepEqual(await keys(longer), ["7", "8"]);
  const columns = '{"fields":[{"id":"id"},{"id":"name"},{"id":"day"}],"records":[{"id":7,"name":"a","day":1}]}';
  assert.deepEqual(await keys(columns), ["7"]);
  const lists = '{"columns":[{"id":-1,"fieldName":"id"},{"id":2,"fieldName":"name"}],"data":[[7,"a"],[8,"b"]]}';
  assert.deepEqual(await keys(lists), ["7", "8"]);
});

test("a text whose list lost the key still has its rows, with no key", async () => {
  const rows = await rowsIn(await opened('{"rows":[{"ID":7},{"ID":8}]}', "id"));
  assert.deepEqual(
    rows.map((row) => "key" in row && row.key),
    [null, null],
  );
});

test("a number is kept as its digits stand", async () => {
  const text = '[{"id":12345678901234567890,"a":1.10,"b":12,"c":1e400}]';
  assert.deepEqual(
    (await rowsIn(await opened(text, "id"))).map((row) => "key" in row && plainly(row)),
    [["12345678901234567890", { id: "12345678901234567890", a: "1.10", b: 12, c: "1e400" }]],
  );
});

test("a text that lists nothing has rows and none of them, and one that holds none says so", async () => {
  for (const text of ['{"rows":[]}', "<rows></rows>", "id,name\n", "<table><tr><th>id<th>name</table>"])
    assert.deepEqual(await rowsIn(await opened(text, "id")), [], text);
  for (const text of ["", " \n", "<!doctype html><p>We are down for maintenance</p>", "PK\u0003\u0004\u0000\u0000"])
    assert.deepEqual(await openRows(textOf(text), "id"), { ok: false, code: "no_rows" }, text);
});

test("a text in another encoding is read by its own characters", async () => {
  const latin = Uint8Array.from("id,name\n7,Pe\u00f1a\n8,Ort\u00edz\n", (one) => one.charCodeAt(0));
  const wide = new Uint8Array(new Uint16Array(Array.from("id,name\n7,Pe\u00f1a\n", (one) => one.charCodeAt(0))).buffer);
  for (const bytes of [latin, wide]) {
    const [first] = await rowsIn(await opened(bytes, "id"));
    assert.ok(first !== undefined && "key" in first);
    assert.deepEqual(plainly(first), ["7", { id: "7", name: "Pe\u00f1a" }]);
  }
});

test("a quote that is never closed takes no rows with it", async () => {
  const rows = await rowsIn(await opened('id,name\n7,"Oak St\n8,Elm St\n', "id"));
  assert.deepEqual(
    rows.map((row) => "key" in row && row.key),
    ["7", "8"],
  );
});

// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
test("a row over the bound is told with its size, and ends the rows; a text may be longer", async () => {
  const long = "x".repeat(ROW_CHARS_MAX);
  const texts = [
    [`[{"id":1},{"id":"${long}"},{"id":3}]`, ROW_CHARS_MAX + 9],
    [`<l><r id="1"/><r id="2">${long}</r><r id="3"/></l>`, ROW_CHARS_MAX + 14],
    [`id,name\n1,a\n2,${long}\n3,b\n`, ROW_CHARS_MAX + 2],
    [`<table><tr><th>id<th>n</tr><tr><td>1<td>a</tr><tr><td>2<td>${long}</tr></table>`, ROW_CHARS_MAX + 18],
  ] as const;
  for (const [text, size] of texts) {
    const rows = await rowsIn(await opened(text, "id", 65_536));
    assert.deepEqual(rows.slice(1), [{ ok: false, code: "over_limit", size, bound: ROW_CHARS_MAX }]);
  }
  const half = "y".repeat(ROW_CHARS_MAX / 2);
  const rows = await rowsIn(await opened(`id,name\n1,${half}\n2,${half}\n3,${half}\n`, "id", 1_000_000));
  assert.equal(rows.length, 3);
});
