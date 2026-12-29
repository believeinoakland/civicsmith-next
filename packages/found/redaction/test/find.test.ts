import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type CellBeside,
  findPlaces,
  type LookedAt,
  type PlacesFound,
  type RedactOptions,
  redactFile,
  type Stretch,
} from "../contract.ts";
import { area, changed, copied, fixture, holds, line, MARK, pages, refused, said, utf8 } from "./support.ts";

const ADDRESS = /\d+\s+Quay\s+Street/g;
/** Every stretch a pattern finds; of a table's row, only those that reach into a second cell. */
const looking =
  (pattern: RegExp) =>
  (text: string, of: LookedAt): Stretch[] =>
    [...text.matchAll(pattern)]
      .filter((m) => of === "passage" || m[0].includes("\t"))
      .map((m) => ({ from: m.index, to: m.index + m[0].length }));
async function found(b: Uint8Array, pattern = ADDRESS, options: RedactOptions = {}): Promise<PlacesFound<Stretch>> {
  const r = await findPlaces(b, looking(pattern), options);
  assert.ok(r.ok, JSON.stringify(r));
  return r;
}
/** The copy without all that was found. */
const without = async (b: Uint8Array, all: PlacesFound<Stretch>, options: RedactOptions = {}) =>
  copied(
    await redactFile(
      b,
      all.found.flatMap(({ places }) => places),
      options,
    ),
  );
const refs = ({ found: all }: PlacesFound<Stretch>) => all.map(({ at, words }) => [at.ref, words]);

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("what is found in a PDF is taken out by its places, on one line or broken over two, and nothing beside it goes", async () => {
  const file = pages([
    { content: line(100, 700, "Ann Lee, 12 Quay Street, Oakland 94607") },
    {
      content: `${line(100, 700, "She moved to 14 Quay")}\n${line(100, 688, "Street in May, he says")}\n${line(100, 676, "Last")}`,
    },
    { content: line(100, 700, "Nothing here") },
  ]);
  const all = await found(file);
  assert.deepEqual(refs(all), [
    ["page 1", "12 Quay Street"],
    ["page 2", "14 Quay Street"],
  ]);
  assert.deepEqual(
    all.found.map(({ places }) => places.length),
    [1, 2],
  );
  assert.deepEqual(all.unread, []);
  const r = await without(file, all);
  const text = holds(r.bytes);
  assert.doesNotMatch(text, /Quay/);
  assert.deepEqual(
    (await found(r.bytes, /(?:Ann Lee,|, Oakland 94607|She moved to|in May, he says|Last|Nothing here)/g)).found.map(
      ({ words }) => words,
    ),
    ["Ann Lee,", ", Oakland 94607", "She moved to", "in May, he says", "Last", "Nothing here"],
  );
});

test("a line set close under another, letters set one by one and a page turned are taken out by themselves", async () => {
  const close = `${line(100, 700, "Above it gyp")}\n${line(100, 690, "12 Quay Street")}\n${line(100, 680, "Below It")}`;
  const kerned = "BT /F1 10 Tf 100 700 Td [(To: 1) 20 (2 Qu) 60 (ay Str) -30 (eet, now)] TJ ET";
  for (const [content, extra, left] of [
    [close, "", /Above it gyp[\s\S]*Below It/],
    [kerned, "", /To:[\s\S]*, now/],
    [close, "/Rotate 90", /Above it gyp[\s\S]*Below It/],
  ] as const) {
    const file = pages([{ content, extra }]);
    const r = await without(file, await found(file));
    const [now] = (await found(r.bytes, /[\s\S]+/g)).found;
    assert.match(now?.words ?? "", left);
    assert.doesNotMatch(holds(r.bytes), /Quay|Street/);
  }
});

// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
test("a note on a page is found by its words and goes whole, and a page that shows a picture is said to be unread", async () => {
  const note = "<</Type /Annot /Subtype /Text /Rect [300 700 320 720] /Contents (She lives at 12 Quay Street)>>";
  const noted = pages([{ content: line(100, 700, "Plain"), extra: `/Annots [${note}]` }]);
  const all = await found(noted);
  assert.deepEqual(refs(all), [["page 1", "12 Quay Street"]]);
  assert.doesNotMatch(holds((await without(noted, all)).bytes), /Quay/);
  const scan = await found(fixture("scan-jpeg.pdf"));
  assert.deepEqual([scan.found, scan.unread.map(({ ref }) => ref)], [[], ["page 1"]]);
  const photo = await found(fixture("phone-turned.jpg"));
  assert.deepEqual([photo.found, photo.unread.length], [[], 1]);
});

test("in a text, a document and a table each is found where it stands, and its places take it out", async () => {
  const text = utf8("Ann Lee.\n\nShe lives at 12 Quay Street, he says.\n\nOr at 9 Quay Street.");
  const plain = await found(text);
  assert.deepEqual(
    plain.found.map(({ places }) => places.map((one) => (one.at === "extent" ? one.chars : null))),
    [[[13, 27]], [[6, 19]]],
  );
  assert.deepEqual(await said((await without(text, plain)).bytes, "text"), [
    "Ann Lee.",
    `She lives at ${MARK}, he says.`,
    `Or at ${MARK}.`,
  ]);
  const report = await found(fixture("report.docx"), /Maria\s+\p{L}+/gu);
  assert.ok(report.found.length > 0);
  assert.doesNotMatch(holds((await without(fixture("report.docx"), report)).bytes), /Maria/);

  // A cell goes whole; what stands in two cells is found by its row.
  const as = { declaredType: "text/csv" };
  const rows = utf8("name,number,street,note\nAnn,12,Quay Street,home: 12 Quay Street\nBo,3,Oak Lane,\n");
  const table = await found(rows, ADDRESS, as);
  assert.deepEqual(refs(table), [
    ["csv!D2", "12 Quay Street"],
    ["csv!B2", "12 Quay Street"],
  ]);
  const left = Buffer.from((await without(rows, table, as)).bytes).toString();
  assert.doesNotMatch(left, /Quay/);
  assert.match(left, /Bo,3,Oak Lane/);
});

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
test("a cell is given its headings and its row's words in each format that has tables, and is taken out by its places", async () => {
  const number = "612 345 678";
  const named = ["Phone"];
  const made = (name: string, part: string, ...words: readonly (readonly [string, string])[]) =>
    changed(fixture(name), { [part]: (xml) => words.reduce((now, [was, is]) => now.replace(was, is), xml) });
  // A title, then headings in two rows, one of them over two columns; and what isn't a heading further down.
  const csv = `Staff list,,,\nName,Phone,,Fee\n,Home,Cell,\nAnn,,7,5\nBo,n/a,${number},5\n`;
  // A cell over two rows and one over two columns move those after them, and a page's footer has a table too.
  const rows = `<table><tr><th rowspan="2">Unit</th><th colspan="2">Staff</th><th rowspan="2">Phone</th></tr>
<tr><th>First</th><th>Last</th></tr><tr><td>Parks</td><td>Ann</td><td>Lee</td><td>${number}</td></tr></table>`;
  const web = `<html><body><main><p>Staff</p>${rows}</main></body></html>`;
  // A cell goes past no end of its group of rows, a row that shows nothing is a row, one table goes on under another's
  // headings, and one within a cell has its own columns.
  const page = (inner: string) => utf8(`<html><body><main><p>Staff</p>${inner}</main></body></html>`);
  const wide = `<tr><th rowspan="2">Name</th><th rowspan="2">Phone</th><th rowspan="2">Fund</th></tr>`;
  const ann = (within = "") => `<tr><td>Ann${within}</td><td>${number}</td><td>700 100 200</td></tr></table>`;
  const beyond = { column: named, row: "Ann", before: "Ann", after: "700 100 200" };
  const footer = `<html><body><main><p>Staff</p></main><footer>${rows}</footer></body></html>`;
  const inCells = (tag: string, inner: (text: string) => string, ...cells: readonly string[]) =>
    cells.map((one) => `<${tag}>${inner(one)}</${tag}>`).join("");
  const grid = (tags: readonly [table: string, row: string, cell: string], inner: (text: string) => string) => {
    const [first, second] = [
      ["Name", "Phone"],
      ["Peter Marsh", number],
    ].map((cells) => `<${tags[1]}>${inCells(tags[2], inner, ...cells)}</${tags[1]}>`);
    return `<${tags[0]}>${first}${second}</${tags[0]}>`;
  };
  const ofSlide = grid(["a:tbl", "a:tr", "a:tc"], (t) => `<a:txBody><a:p><a:r><a:t>${t}</a:t></a:r></a:p></a:txBody>`);
  const inFrame = grid(["table:table", "table:table-row", "table:table-cell"], (t) => `<text:p>${t}</text:p>`);
  const inHeader = grid(["w:tbl", "w:tr", "w:tc"], (t) => `<w:p><w:r><w:t>${t}</w:t></w:r></w:p>`);
  const marsh = { column: named, row: "Peter Marsh", before: "Peter Marsh", after: "" };
  const paid = { column: named, row: "Maria Gonzalez", before: "Maria Gonzalez\t125000", after: "" };
  const cases = [
    [utf8(csv), { column: ["Phone", "Cell", "Phone Cell"], row: "Bo", before: "n/a", after: "5" }, "text/csv"],
    [utf8(web), { column: named, row: "Parks", before: "Lee", after: "" }],
    [page(`<table><thead>${wide}</thead><tbody>${ann()}`), beyond],
    [page(`<table>${wide}<tr></tr>${ann()}`), beyond],
    [page(`<table>${wide}<tr><td></td></tr>${ann()}`), beyond],
    [page(`<table>${wide}</table><table>${ann()}`), beyond],
    [page(`<table>${wide}<tr></tr>${ann("<table><tr><td>a</td><td>b</td></tr></table>")}`), beyond],
    [
      made("deck.pptx", "ppt/slides/slide1.xml", [
        "</p:spTree>",
        `<p:graphicFrame><a:graphic><a:graphicData>${ofSlide}</a:graphicData></a:graphic></p:graphicFrame></p:spTree>`,
      ]),
      marsh,
    ],
    [
      made("deck.odp", "content.xml", [
        "<presentation:notes",
        `<draw:frame>${inFrame}</draw:frame><presentation:notes`,
      ]),
      marsh,
    ],
    // A heading over several rows or columns speaks for each, here and where only blank cells say so; no tag need begin a row.
    [
      page(`<table><tr><th rowspan="2">Phone</th><td>5</td></tr><tr><td>${number}</td></tr></table>`),
      { column: [], row: "Phone", before: "Phone", after: "" },
    ],
    [
      page(`<table><tr><th colspan="2">Phone</th></tr><tr><td>1</td><td>${number}</td></tr></table>`),
      { column: named, row: null, before: "", after: "" },
    ],
    [
      utf8(`Phone,5550142,\n,${number},\nFund,5,1\n,7,1\n`),
      { column: [], row: "Phone", before: "Phone", after: "" },
      "text/csv",
    ],
    [utf8(`1,Ann,1002345,Cell\n${number},,,Cell\n`), { column: [], row: null, before: "", after: "Cell" }, "text/csv"],
    // A row with words of its own is of no row above, and nor is one after it.
    ...[
      [`Telephone,,1234567\n,Subtotal,${number}\n`, "Subtotal"],
      [`Telephone,,1234567\n,Subtotal,3580245\n,,${number}\n`, "Subtotal"],
      [`Telephone,,1234567\n,Benefits,5\n,,${number}\n`, null],
    ].map(([text, row]) => [utf8(text ?? ""), { column: [], row, before: row ?? "", after: "" }, "text/csv"] as const),
    [
      page(`<table><th>Name</th><th>Phone</th></tr><td>Ann</td><td>${number}</td></tr></table>`),
      { column: named, row: "Ann", before: "Ann", after: "" },
    ],
    [
      page(`<dl><dt>Fund<dd>7<dt>Phone</dt><dd>${number}</dd></dl>`),
      { column: [], row: "Phone", before: "Phone", after: "" },
    ],
    [
      utf8(JSON.stringify({ phone: { home: { value: number.replace(" ", "\t") } } }).replace("\\t", "\\u0020")),
      { column: ["value", "home value", "phone value"], row: null, before: "", after: "" },
      "application/json",
    ],
    [
      utf8(`<?xml version="1.0"?><staff><field name="phone">612&#32;345&#32;678</field></staff>`),
      { column: ["field", "staff field", "phone"], row: null, before: "", after: "" },
      "application/xml",
    ],
    // One table goes on over a gap and another line.
    [
      utf8(`Name,Phone\n\nBo,5\nPage 2\nAnn,${number}\nCy,n/a\n`),
      { column: named, row: "Ann", before: "Ann", after: "" },
      "text/plain",
    ],
    [
      utf8(`{"name": "Ann", "home_phone": ["1", "${number}"]}`),
      { column: ["home_phone"], row: null, before: "", after: "" },
      "application/json",
    ],
    [
      utf8(JSON.stringify({ phones: [{ kind: "home", value: number }], value: "7" }, null, 2)),
      { column: ["value", "phones value"], row: null, before: "", after: "" },
      "application/json",
    ],
    [
      utf8(
        JSON.stringify(
          [
            ["Name", "Phone"],
            ["Ann", number],
          ],
          null,
          2,
        ),
      ),
      { column: named, row: "Ann", before: "Ann", after: "" },
      "application/json",
    ],
    [
      utf8(`<?xml version="1.0"?><staff><name>Ann</name><who phone="${number}">Ann</who></staff>`),
      { column: ["phone", "who phone", "staff phone"], row: null, before: "", after: "" },
      "application/xml",
    ],
    ...[`\n  ${number}\n`, `<![CDATA[${number}]]>`].map(
      (held) =>
        [
          utf8(`<?xml version="1.0"?>\n<staff>\n<phone>${held}</phone>\n</staff>`),
          { column: ["phone", "staff phone"], row: null, before: "", after: "" },
          "application/xml",
        ] as const,
    ),
    [utf8(`Name;Phone\nAnn;${number}\n`), { column: named, row: "Ann", before: "Ann", after: "" }, "text/markdown"],
    [made("report.docx", "word/header1.xml", ["</w:hdr>", `${inHeader}</w:hdr>`]), marsh],
    [made("report.docx", "word/document.xml", ["510-555-0147", number]), marsh],
    [made("report.odt", "content.xml", ["510-555-0147", number]), marsh],
    [made("payments.xlsx", "xl/sharedStrings.xml", [">Note<", ">Phone<"], [">first<", `>${number}<`]), paid],
    [made("payments.ods", "content.xml", [">Note<", ">Phone<"], [">first<", `>${number}<`]), paid],
  ] as const;
  for (const [file, beside, declaredType = null] of cases) {
    const told: unknown[] = [];
    const look = (text: string, _: LookedAt, said: CellBeside | null): Stretch[] => {
      if (text !== number || said === null) return [];
      told.push(said);
      return [{ from: 0, to: text.length }];
    };
    const all = await findPlaces(file, look, { declaredType });
    assert.ok(all.ok);
    // A web page may be asked twice of the same cell.
    assert.deepEqual(told, Array(Math.max(1, told.length)).fill(beside));
    assert.ok(!holds((await without(file, all, { declaredType })).bytes).includes(number));
  }
  const told: unknown[] = [];
  await findPlaces(utf8(footer), (text, _, said) => (text === number && said !== null && told.push(said.column), []));
  assert.deepEqual(told, [named]);
});

test("two cells beside each other among a slide's words are never read as one text, and what stands in both is their row's", async () => {
  const cell = (t: string) => `<a:tc><a:txBody><a:p><a:r><a:t>${t}</a:t></a:r></a:p></a:txBody></a:tc>`;
  const row = (...cells: readonly string[]) => `<a:tr>${cells.map(cell).join("")}</a:tr>`;
  const table = `<a:tbl>${row("Fund", "Phone")}${row("510", "555 0142")}${row("12", "Quay Street")}</a:tbl>`;
  const file = changed(fixture("deck.pptx"), {
    "ppt/slides/slide1.xml": (xml) =>
      xml.replace(
        "</p:spTree>",
        `<p:graphicFrame><a:graphic><a:graphicData>${table}</a:graphicData></a:graphic></p:graphicFrame></p:spTree>`,
      ),
  });
  const words = async (pattern: RegExp, only: LookedAt | null = null) => {
    const look = looking(pattern);
    const all = await findPlaces(file, (text, of) => (only === null || of === only ? look(text, of) : []));
    assert.ok(all.ok);
    return all.found.map((one) => one.words.trim());
  };
  assert.deepEqual(await words(/\d+(?:\s\d+)+/g, "passage"), ["555 0142"]);
  assert.deepEqual(await words(/Phone\s\d+/g, "passage"), []);
  assert.deepEqual(await words(ADDRESS), ["12\nQuay Street"]);
});

test("a web page's footer is looked through too, though no place names it, and one that shows a picture is unread", async () => {
  const page = (more: string) =>
    utf8(`<html><body><main><p>Ann Lee lives at <b>12</b> Quay Street.</p></main><footer>Office: 1 Quay Street</footer>
<script>var a = "7 Quay Street";</script>${more}</body></html>`);
  const all = await found(page(""));
  assert.deepEqual(
    all.found.map(({ words, places }) => [words, places.length]),
    [
      ["12 Quay Street", 1],
      ["1 Quay Street", 0],
    ],
  );
  assert.deepEqual(all.unread, []);
  assert.equal((await found(page(`<img src="a.png">`))).unread.length, 1);
});

test("a file it makes no copy of, or can't read, is refused as redactFile refuses it", async () => {
  for (const file of [new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), new Uint8Array(0)]) {
    const [one, other] = [await findPlaces(file, looking(ADDRESS)), await redactFile(file, [area(0, 1, 1, 2, 2)])];
    assert.ok(!one.ok && !other.ok);
    assert.deepEqual([one.code, one.detail], [other.code, other.detail]);
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a PDF that costs more to read than a reading may is said to be unread where nothing is found, and no copy of it is given as proved", async () => {
  // Each map of all codes is made anew as the page takes the fonts in turn. A letter is shown in each, or the copy would
  // not take them.
  const nums = [150, 151, 152, 153];
  const map = "1 beginbfrange <0000> <ffff> <0000> endbfrange";
  const file = pages(
    [
      {
        content: `${line(100, 700, "12 Quay Street")}${`BT ${nums.map((n) => `/F${n} 9 Tf (x) Tj `).join("")}ET\n`.repeat(400)}`,
        resources: `/Font << /F1 90 0 R ${nums.map((n) => `/F${n} ${n} 0 R`).join(" ")} >>`,
      },
    ],
    Object.fromEntries(
      nums.flatMap((n) => [
        [
          n,
          `<< /Type /Font /Subtype /TrueType /BaseFont /B /FirstChar 120 /LastChar 120 /Widths [250] /ToUnicode ${n + 10} 0 R >>`,
        ],
        [n + 10, { dict: "", data: map }],
      ]),
    ),
  );
  const all = await found(file);
  assert.deepEqual([refs(all), all.unread.map(({ ref }) => ref)], [[["page 1", "12 Quay Street"]], ["page 1"]]);
  const none = await redactFile(
    file,
    all.found.flatMap(({ places }) => places),
  );
  assert.equal(refused(none), "removal_unproven/copy_differs/null");
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a PDF of which objects could not be read, or whose drawings hold too much in one another, is said to be unread", async () => {
  const lost = pages([{ content: line(100, 700, "12 Quay Street") }], {
    150: { dict: "/Type /ObjStm /N 1 /First 4 /Filter /FlateDecode", data: "no deflate" },
  });
  const many = Object.fromEntries(
    [150, 151, 152].map((n) => [
      n,
      {
        dict: `/Type /XObject /Subtype /Form /Resources << /XObject << /X ${n + 1} 0 R >> ${Array.from({ length: 110_000 }, (_, i) => `/K${i} 0`).join(" ")} >>`,
        data: n < 152 ? "/X Do" : "",
      },
    ]),
  );
  const nested = pages(
    [{ content: `${line(100, 700, "12 Quay Street")}/X Do`, resources: "/XObject << /X 150 0 R >>" }],
    many,
  );
  for (const file of [lost, nested]) {
    const all = await found(file);
    assert.deepEqual([refs(all), all.unread.map(({ ref }) => ref)], [[["page 1", "12 Quay Street"]], ["page 1"]]);
  }
});

test("a font whose widths run over numbers past what can be told apart, or over all of them again and again, is read in an end", async () => {
  const file = (widths: string): Uint8Array =>
    pages(
      [
        {
          content: `${line(100, 700, "12 Quay Street")}BT /F2 9 Tf <0001> Tj ET`,
          resources: "/Font << /F1 90 0 R /F2 150 0 R >>",
        },
      ],
      {
        150: "<< /Type /Font /Subtype /Type0 /BaseFont /A /Encoding /Identity-H /DescendantFonts [151 0 R] >>",
        151: `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /A /W [${widths}] >>`,
      },
    );
  for (const widths of ["9007199254740992 9007199254740992 500", "0 65535 500 ".repeat(100_000)])
    assert.deepEqual(refs(await found(file(widths))), [["page 1", "12 Quay Street"]]);
});

// canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and so is the race or the like unless it is material to the case
test("each cell is told with its table, its row and its column, and what an office file hides is told of", async () => {
  const cellsOf = async (file: Uint8Array, declaredType: string) => {
    const said: string[] = [];
    const all = await findPlaces(
      file,
      (text, of, _beside, _at, cell) => {
        if (cell !== null && of === "passage") said.push(`${cell.table}.${cell.row}.${cell.column} ${text}`);
        return [];
      },
      { declaredType },
    );
    assert.ok(all.ok);
    return { said, hidden: all.hidden };
  };
  const csv = await cellsOf(utf8("Name,Race\nJane Doe,B\n,W\n"), "text/csv");
  assert.deepEqual(csv, { said: ["0.0.0 Name", "0.0.1 Race", "0.1.0 Jane Doe", "0.1.1 B", "0.2.1 W"], hidden: [] });
  const table = (...rows: readonly string[]) =>
    `<table>${rows.map((row) => `<tr>${row.replace(/[^|]+\|?/g, (one) => `<td>${one.replace("|", "")}</td>`)}</tr>`).join("")}</table>`;
  const html = utf8(
    `<!doctype html><html><body><main><p>A first paragraph that is long enough to be read as one of the page.</p>${table("Name|Race", "Jane Doe|B")}<p>Between the two tables stands another paragraph of the page's own words.</p>${table("Unit|Rent", "4|900")}</main></body></html>`,
  );
  assert.deepEqual((await cellsOf(html, "text/html")).said.slice(0, 8), [
    "0.0.0 Name",
    "0.0.1 Race",
    "0.1.0 Jane Doe",
    "0.1.1 B",
    "1.0.0 Unit",
    "1.0.1 Rent",
    "1.1.0 4",
    "1.1.1 900",
  ]);
});
