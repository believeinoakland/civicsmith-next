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
  ["columns, below a title", "columns", "Streets kept by the city\n\nid   name\n7    Oak St\n8    Elm St\n"],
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
  const asWide = '{"people":[{"id":"1"},{"id":"2"}],"m":[[1,2],[3,4],[5,6]]}';
  assert.deepEqual(await keys(asWide), ["1", "2"]);
  const lines = '{"features":[{"id":1,"line":[[0,1],[2,3],[4,5]]},{"id":2,"line":[[0,1],[2,3]]}]}';
  assert.deepEqual(await keys(lines), ["1", "2"]);
  const feed = "<rss><channel><id>c</id><image><id>i</id></image><item><id>7</id></item></channel></rss>";
  assert.deepEqual(await keys(feed), ["7"]);
  assert.deepEqual(await keys('<r><permits id="p"><permit id="7"/></permits></r>'), ["7"]);
});

test("a list is found and named whole, however many places and columns the text has", async () => {
  const many = (rows: number, of: (at: number) => string) => `[${Array.from({ length: rows }, (_, at) => of(at))}]`;
  const nested = await opened(
    many(2500, (at) => `{"id":${at},"by":{"k${at}":[1]}}`),
    "id",
    65_536,
  );
  assert.equal((await rowsIn(nested)).length, 2500);
  const elements = Array.from({ length: 2500 }, (_, at) => `<r id="${at}"><k${at}><a/></k${at}></r>`).join("");
  assert.equal((await rowsIn(await opened(`<l>${elements}</l>`, "id", 65_536))).length, 2500);
  const map = Array.from({ length: 1500 }, (_, at) => `"k${at}":[{"id":${at}}]`);
  assert.equal((await rowsIn(await opened(`{${map}}`, "id", 65_536))).length, 1500);
  const names = ["id", ...Array.from({ length: 2500 }, (_, at) => `c${at}`), "n".repeat(1200)];
  const [first, second] = await rowsIn(await opened(JSON.stringify([names, names.map(() => "x")]), "id", 65_536));
  assert.ok(first !== undefined && "key" in first && second === undefined);
  assert.equal(first.key, "x");
  assert.deepEqual(
    first.fields.map(({ field }) => field),
    names,
  );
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
  const [lost] = await rowsIn(await opened("id,name\n7,Pe\ufffda\n", "id"));
  assert.ok(lost !== undefined && "key" in lost);
  assert.deepEqual(plainly(lost), ["7", { id: "7", name: "Pe\ufffda" }]);
  const unknown = '<?xml version="1.0" encoding="iso-8859-12"?><l><r id="7"/><r id="8"/></l>';
  assert.equal((await rowsIn(await opened(unknown, "id"))).length, 2);
});

test("a stray quote takes no rows with it, and changes how no other row reads", async () => {
  const rows = async (text: string, piece?: number) =>
    (await rowsIn(await opened(text, "id", piece))).map((row) => "key" in row && row.fields.map(({ value }) => value));
  const head = 'id,name,n\n1,"Oak, 1 St","a ""b"" c"\n';
  const read = ["1", "Oak, 1 St", 'a "b" c'];
  for (const [stray, ...cells] of [
    ['2,"Elm,x\n', "2", '"Elm', "x"],
    ['2,"Elm" St,x\n', "2", '"Elm" St', "x"],
    ['2,"the "old" Elm",x\n', "2", 'the "old" Elm', "x"],
  ] as const) {
    const more = '3,"Fir, 3 St","two\nlines"\n4,"Yew, 4 St",""\n';
    const others = [
      ["3", "Fir, 3 St", "two\nlines"],
      ["4", "Yew, 4 St", null],
    ];
    assert.deepEqual(await rows(`${head}${stray}${more}`), [read, cells, ...others]);
    assert.deepEqual(await rows(`${head}${stray}`), [read, cells]);
  }
  // One that no later quote answers, in a text longer than is held.
  const long = `${head}2,"Elm,x\n${"3,Fir,y\n".repeat(ROW_CHARS_MAX / 8 + 10)}`;
  const all = await rows(long, 65_536);
  assert.equal(all.length, ROW_CHARS_MAX / 8 + 12);
  assert.deepEqual(all.slice(0, 3), [read, ["2", '"Elm', "x"], ["3", "Fir", "y"]]);
});

test("what stands before a text's first element may be of any length, and cut anywhere", async () => {
  const comments = `${"<!-- a -->".repeat(40)}<!--${" b".repeat(3000)}-->`;
  const outage = `${comments}<html><p>We are down</p></html>`;
  assert.deepEqual(await openRows(textOf(outage), null), { ok: false, code: "no_rows" });
  const rows = '<!DOCTYPE rows [<!-- ]> --><!ENTITY a "x]>">]><rows><r id="7"/><r id="8"/></rows>';
  for (const piece of [1, 7, 20, 35, 65_536]) {
    const found = await opened(`${comments}${rows}`, "id", piece);
    assert.equal(found.form, "xml");
    assert.equal((await rowsIn(found)).length, 2);
  }
});

test("a cell reaches over as many rows and columns as its table says, and a page of nothing but spans has no rows", async () => {
  const text =
    "<table><tr><th>id<th>a<th>b<th>c<tr><td>7<td rowspan=2>x<td colspan=2>y<tr><td>8<td>z<tr><td>9<td>v</table>";
  assert.deepEqual((await rowsIn(await opened(text, "id"))).map(plainly), [
    ["7", { id: "7", a: "x", b: "y", c: null }],
    ["8", { id: "8", a: "x", b: "z" }],
    ["9", { id: "9", a: "v" }],
  ]);
  const wide = `<table><tr>${"<td colspan=1000 rowspan=65534>".repeat(10)}${"<tr>".repeat(5000)}</table>`;
  assert.deepEqual(await openRows(textOf(wide, 65_536), null), { ok: false, code: "no_rows" });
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
