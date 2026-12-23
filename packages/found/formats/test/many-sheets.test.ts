// Workbooks of more strings, links and notes than are held at once, read whole by pieces in the memory a Worker has.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as C from "../contract.ts";
import { readMany, times } from "./support/pieces.ts";
import { readWithin } from "./support/small-heap.ts";
import * as X from "./support/xls.ts";
import { ods, REL, rels, sheet, sst, xlsx } from "./support/zip.ts";

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a workbook of more shared strings than are held at once is read whole, each row with its own", async () => {
  const COUNT = 70_000;
  const long = "The clerk read the item into the record. ".repeat(30);
  const said = (n: number): string => `${n} ${long}`;
  const rows = times(COUNT, (n) => `<row r="${n + 1}"><c r="A${n + 1}" t="s"><v>${COUNT - 1 - n}</v></c></row>`);
  const bytes = xlsx({
    sheets: [{ name: "S", xml: sheet(rows) }],
    sharedStrings: sst(Array.from({ length: COUNT }, (_, n) => said(n))),
  });
  const came = await readWithin(128, { bytes, format: "xlsx" });
  assert.ok("units" in came, JSON.stringify(came));
  const chars = Array.from({ length: COUNT }, (_, n) => said(n).length).reduce((a, b) => a + b, 0);
  // Each row is a line, and a line break stands between two of one unit.
  assert.deepEqual([came.chars, came.row], [chars + COUNT - came.units, COUNT]);

  const doc = await C.openDocument(bytes, "xlsx");
  assert.ok(doc.ok);
  let at = 0;
  let later: C.UnitsCursor | null = null;
  for (let cursor: C.UnitsCursor | null = null; ; ) {
    const piece: C.UnitsPiece | C.DocumentRefusal = await doc.units(cursor);
    assert.ok(piece.ok);
    for (const { text } of piece.units)
      for (const line of text.split("\n")) if (line !== said(COUNT - 1 - at++)) assert.fail(`row ${at}`);
    if (piece.next === null) break;
    cursor = piece.next;
    if (at < COUNT / 2) later = cursor;
  }
  assert.equal(at, COUNT);
  // Pieces asked for at once are those asked for one after the other.
  const asked = [null, later, null] as const;
  const pieces = await Promise.all(asked.map((cursor) => doc.units(cursor)));
  for (const [k, piece] of pieces.entries()) assert.deepEqual(piece, await doc.units(asked[k] ?? null), `${k}`);
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a workbook of more links and notes than are held at once is read whole, in either format", async () => {
  const COUNT = 140_000;
  const main = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
  const link = (n: number): string => `<hyperlink ref="A${n + 1}" location="S!B${n + 1}"/>`;
  const note = (n: number): string => `<comment ref="B${n + 1}"><text><t>noted ${n}</t></text></comment>`;
  const excel = xlsx({
    sheets: [
      {
        name: "S",
        xml: sheet('<row r="1"><c r="A1"><v>1</v></c></row>', "", `<hyperlinks>${times(COUNT, link)}</hyperlinks>`),
        rels: rels([{ id: "c", type: `${REL}/comments`, target: "../comments1.xml" }]),
      },
    ],
    extra: [
      {
        name: "xl/comments1.xml",
        data: `<comments ${main}><commentList>${times(COUNT, note)}</commentList></comments>`,
      },
    ],
  });
  const opened = "<office:annotation><text:p>";
  const rows = times(
    COUNT,
    (n) =>
      `<table:table-row><table:table-cell><text:p><text:a xlink:href="#S.B${n + 1}">1</text:a></text:p>${opened}noted ${n}</text:p></office:annotation></table:table-cell></table:table-row>`,
  );
  const open = ods(`<table:table table:name="S">${rows}</table:table>`);
  for (const [format, bytes] of [
    ["xlsx", excel],
    ["ods", open],
  ] as const) {
    const { kinds, beside } = await readMany(bytes, format);
    assert.equal(kinds["cell-note"], COUNT, format);
    assert.deepEqual([beside.items.links, beside.items.envelope], [COUNT, COUNT], format);
    assert.deepEqual([...(beside.end.facts.sheets?.keys() ?? [])], ["S"]);
  }
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a workbook from before 2007 whose sheets make more links than are held at once is read whole, sheet by sheet", async () => {
  // As many as a program lets one sheet have.
  const COUNT = 65_530;
  const names = ["A", "B", "C", "D", "E"];
  const HAS_PLACE = 8;
  const to = (name: string, n: number): Uint8Array => {
    const place = `${name}!B${n + 1}\u0000`;
    const said = [X.u32(place.length), X.wide(place)];
    return X.rec(0x01b8, X.u16(n, n, 0, 0), new Uint8Array(16), X.u32(2, HAS_PLACE), ...said);
  };
  const bytes = X.xls({
    sheets: names.map((name, k) => ({
      name,
      records: [X.num(0, 0, 1), ...Array.from({ length: COUNT }, (_, n) => to(names.at(k - 1) ?? name, n))],
    })),
  });
  const { beside } = await readMany(bytes, "xls");
  assert.equal(beside.items.links, names.length * COUNT);
  assert.deepEqual([...(beside.end.facts.sheets?.keys() ?? [])], names);
});
