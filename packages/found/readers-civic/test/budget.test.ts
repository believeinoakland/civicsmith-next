// The financial-document readers through the contract, over the measured fixtures of ./fixtures/budget (provenance
// in its README) and a made-up place's pages. Jurisdictions are the held profiles combined, with nothing added.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type BudgetLinesReading,
  compareBudgetLines,
  compareFinancialTables,
  detectBudgetTable,
  detectFinancialDocument,
  type FinancialDetection,
  type FinancialDocument,
  type FinancialKind,
  type FinancialReading,
  type FinancialTable,
  type Jurisdiction,
  readBudgetLines,
  readFinancialTables,
} from "../contract.ts";
import { csvSupplied, docFor, pdfFixture, testPdf } from "./budget-support.ts";
import { fixtureText, heldJurisdiction, jurisdictionOf, untouched } from "./support.ts";

const FIRST = heldJurisdiction("oakland-alameda");
const TESTJ = heldJurisdiction("test-port-ellery");
// The test profile with some of its facts removed.
function less(j: Jurisdiction, f: (v: Record<string, unknown>) => void): Jurisdiction {
  const v = structuredClone(j.view) as unknown as Record<string, unknown>;
  f(v);
  return { view: v as unknown as Jurisdiction["view"], conflicts: j.conflicts };
}

const tables = (kind: FinancialKind, d: FinancialDocument, j = FIRST): FinancialReading => {
  const r = readFinancialTables(kind, d, j);
  assert.ok(!("ok" in r), JSON.stringify(r));
  return r as FinancialReading;
};
const lines = (d: FinancialDocument, j = FIRST): BudgetLinesReading => {
  const r = readBudgetLines(d, j);
  assert.ok(!("ok" in r), JSON.stringify(r));
  return r as BudgetLinesReading;
};
const readPdf = (key: string, kind: FinancialKind, o?: { tier1?: boolean; pages?: number[] }) =>
  tables(kind, docFor(pdfFixture(key, o).supplied));
const onPage = (r: FinancialReading, pdfPage: number) => r.tables.filter((t) => t.page === pdfPage - 1);
const allCells = (t: FinancialTable) => t.rows.flatMap((r) => r.cells.map((c) => c.asRead));
const verdict = (d: FinancialDetection) => (d.match ? d.confidence : d.code);
const csvDoc = (csv: string, o?: { cells?: boolean }) => docFor(csvSupplied(csv, o), { contentType: "text/csv" });

const COVER = "Harbour Authority of Port Ellery\nStatement of Accounts\nYear 2025/26";
const STATEMENT = [
  "Exhibit A",
  "Harbour Revenue Account",
  "Year 2025/26",
  "(in thousands)",
  "General Harbour Total",
  "Cash on hand 1,200 300 1,500",
  "Amounts receivable from the Marlow County Commission (net of",
  "doubtful accounts) 410 — 410",
  "Prepaid items (12) 5 (7)",
  "Deposits held 70 2 72",
  "Equipment 900 100 1,000",
  "Land 600 — 600",
  "Total assets 3,168 407",
  "These statements are part of the statement of accounts of the authority for the year.",
].join("\n");
const ROUGH = [
  "Exhibit B",
  "General Harbour Total",
  "Item one 1 2 3",
  "Item two 4 5",
  "Item three 6 7 8 9",
  "Item four 1 2",
  "Item five 3 4 5 6 7",
].join("\n");

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
test("each measured document is matched certain by its own title words and a figure floor, and by no other kind", () => {
  for (const key of ["a24", "a14", "a19"]) {
    const d = docFor(pdfFixture(key).supplied);
    assert.equal(verdict(detectFinancialDocument("financial_report", d, FIRST)), "certain", key);
    assert.equal(detectFinancialDocument("budget_book", d, FIRST).match, false, key);
    assert.equal(detectBudgetTable(d, FIRST).match, false, key);
  }
  const bb = docFor(pdfFixture("bb23").supplied);
  assert.deepEqual(
    [
      verdict(detectFinancialDocument("financial_report", bb, FIRST)),
      verdict(detectFinancialDocument("budget_book", bb, FIRST)),
    ],
    ["not_titled", "certain"],
  );
});

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
test("a budget line-item sheet is matched by header words naming a fund or org column and an amount column", () => {
  for (const f of ["fy2013-15-adopted.csv", "fy2019-21-adopted.csv"]) {
    const d = csvDoc(f);
    const m = detectBudgetTable(d, FIRST);
    assert.equal(verdict(m), "certain", f);
    assert.ok(m.match && m.columns.includes("amount"));
    assert.equal(detectFinancialDocument("financial_report", d, FIRST).match, false);
  }
  assert.equal(verdict(detectBudgetTable(csvDoc("fy2013-15-adopted.csv", { cells: false }), FIRST)), "certain");
  for (const csv of ["fund,description\n1010,General\n", "description,amount\nGeneral,5\n"])
    assert.equal(verdict(detectBudgetTable(csvDoc(csv), FIRST)), "no_header_row");
});

test("anything else does not match, each with the code saying which kind of no", () => {
  const plain: FinancialDocument = { text: "Cash 1 2\n".repeat(20) };
  assert.equal(verdict(detectFinancialDocument("financial_report", plain, FIRST)), "not_pdf");
  assert.equal(
    verdict(
      detectFinancialDocument(
        "financial_report",
        docFor(testPdf(["A letter to the council", "Cash 1 2\n".repeat(20)])),
        FIRST,
      ),
    ),
    "not_titled",
  );
  assert.equal(
    verdict(
      detectFinancialDocument(
        "financial_report",
        docFor(testPdf(["Statement of Accounts", "Cash 1 2\nLand 3 4"])),
        TESTJ,
      ),
    ),
    "below_floor",
  );
  assert.equal(
    verdict(
      detectFinancialDocument(
        "budget_book",
        docFor(testPdf(["Adopted Policy Budget", "Cash 1 2\n".repeat(20)])),
        jurisdictionOf({ vocabulary: {} }),
      ),
    ),
    "no_title_words",
  );
  assert.equal(verdict(detectBudgetTable(docFor(testPdf([COVER])), FIRST)), "not_sheet");
  const big = detectFinancialDocument("financial_report", { text: "x".repeat(32 * 1024 * 1024 + 1) }, FIRST);
  assert.equal(!big.match && big.code, "over_limit");
});

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
test("each table has its fields, every figure as printed and unscaled, each row placed by the caller's locator", () => {
  const r = readPdf("a24", "financial_report");
  assert.ok(r.tables.length >= 6);
  for (const t of r.tables) {
    assert.deepEqual(
      Object.keys(t)
        .filter((k) => k !== "engine")
        .sort(),
      ["columns", "method", "modalShare", "page", "periodAsWritten", "rows", "scale", "title", "usable", "why"],
    );
    for (const row of t.rows) {
      assert.deepEqual(Object.keys(row).sort(), ["cells", "label", "source", "span"]);
      for (const c of row.cells) assert.deepEqual(Object.keys(c), ["asRead"]);
      assert.equal(row.source?.kind, "pdf-page");
      assert.equal(row.source?.page, t.page);
    }
  }
  const [net] = onPage(r, 49);
  assert.equal(net?.title, "Statement of Net Position");
  assert.equal(net?.scale, "In thousands");
  assert.equal(net?.periodAsWritten, null);
  assert.ok(net?.columns.join(" ").includes("Port of"));
  assert.deepEqual(
    net?.rows.find((x) => x.label === "Cash and investments")?.cells.map((c) => c.asRead),
    ["$ 1,405,595", "$ 99,327", "$ 1,504,922", "$ 678,654"],
  );
  const [p241] = onPage(readPdf("bb23", "budget_book"), 241);
  assert.equal(p241?.scale, null);
  assert.ok(p241 && allCells(p241).includes("-$9,794,467"));
});

test("a row's position is null where the supplied text carries no page structure", () => {
  const r = tables("financial_report", { text: STATEMENT, locate: () => null }, TESTJ);
  assert.ok(r.tables.length);
  for (const t of r.tables) {
    assert.equal(t.page, null);
    for (const row of t.rows) assert.equal(row.source, null);
  }
});

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
test("wrapped labels merge, a dash is a cell, a spanning total is kept unplaced, and a table is usable at 85% with headers", () => {
  const [t] = tables("financial_report", docFor(testPdf([COVER, STATEMENT])), TESTJ).tables;
  assert.ok(t);
  assert.deepEqual(
    [t.title, t.scale, t.periodAsWritten, t.columns],
    ["Harbour Revenue Account", "in thousands", "Year 2025/26", ["General Harbour Total"]],
  );
  const wrapped = t.rows.find((x) => x.label?.startsWith("Amounts receivable"));
  assert.equal(wrapped?.label, "Amounts receivable from the Marlow County Commission (net of doubtful accounts)");
  assert.deepEqual(
    wrapped?.cells.map((c) => c.asRead),
    ["410", "—", "410"],
  );
  const total = t.rows.find((x) => x.label === "Total assets");
  assert.equal(total?.span, true);
  assert.deepEqual(
    total?.cells.map((c) => c.asRead),
    ["3,168", "407"],
  );
  assert.ok(t.rows.filter((x) => x !== total).every((x) => x.span === false));
  assert.deepEqual([t.modalShare, t.usable, t.why], [0.857, true, null]);
  const spaced = tables(
    "financial_report",
    docFor(testPdf([COVER, STATEMENT.replace(/\n(?=Prepaid|Land)/g, "\n\n")])),
    TESTJ,
  );
  assert.equal(spaced.tables.length, 1);
  assert.deepEqual(
    spaced.tables[0]?.rows.map((x) => x.label),
    t.rows.map((x) => x.label),
  );
  const rough = tables("financial_report", docFor(testPdf([COVER, ROUGH])), TESTJ).tables[0];
  assert.deepEqual([rough?.usable, rough?.modalShare, rough?.why], [false, 0.4, "cells_irregular"]);
  const bare = tables("financial_report", docFor(testPdf([COVER, "Exhibit C\nCash 1 2 3\nLand 4 5 6"])), TESTJ)
    .tables[0];
  assert.deepEqual([bare?.usable, bare?.why], [false, "no_headers"]);
});

test("measured wrapped labels merge, and a measured total row in its columns is not a span", () => {
  const r = readPdf("a14", "financial_report");
  const [net] = onPage(r, 46);
  assert.ok(
    net?.rows.some(
      (x) =>
        x.label === "Notes and loans receivable (net of allowance for uncollectibles of $130,652 for the City)" &&
        x.cells.map((c) => c.asRead).join(" ") === "343,454 - 343,454 -",
    ),
  );
  const [bal] = onPage(r, 48);
  const total = bal?.rows.find((x) => x.label === "TOTAL FUND BALANCES (DEFICITS)");
  assert.deepEqual([total?.cells.length, total?.span, bal?.usable], [7, false, true]);
});

test("a financial report reads only its text layer and lists each page with none as unread", () => {
  const r = readPdf("a24", "financial_report");
  assert.ok(r.tables.every((t) => t.method === "text_layer"));
  assert.deepEqual(r.pagesUnread, [3]);
  assert.ok(r.tables.every((t) => t.page !== 3));
  assert.ok(r.pagesRead.includes(48));
  assert.ok(readPdf("a14", "financial_report").pagesUnread.includes(0));
  const { supplied } = pdfFixture("a24");
  supplied.ocr = [
    {
      page: 3,
      engine: "tesseract",
      regions: [
        { text: "Cash 1 2 3", source: null },
        { text: "Land 4 5 6", source: null },
      ],
    },
  ];
  const withOcr = tables("financial_report", docFor(supplied));
  assert.ok(withOcr.tables.every((t) => t.method === "text_layer"));
  assert.deepEqual(withOcr.pagesUnread, [3]);
});

test("a budget book sets its chart-label block aside, listed with its page, never read as rows", () => {
  const r = readPdf("bb23", "budget_book", { pages: [1, 148] });
  const skipped = r.skipped.filter((s) => s.page === 147);
  assert.equal(skipped.length, 9);
  assert.deepEqual(skipped[0]?.lines, ["Property Tax", "$308,925,155 (36.5%)"]);
  const [t] = onPage(r, 148);
  assert.ok(t);
  assert.deepEqual([t.usable, t.title], [true, "GENERAL PURPOSE FUND REVENUE"]);
  for (const share of ["(36.5%)", "(15.1%)", "(7.3%)", "(14.7%)"]) assert.ok(!allCells(t).includes(share), share);
  assert.equal(t.rows.find((x) => x.label === "Property Tax")?.cells.length, 4);
  assert.equal(readPdf("bb23", "financial_report", { pages: [148] }).skipped.length, 0);
});

test("an image-only table is listed unread with its page and rectangle, never as an empty table", () => {
  const r = readPdf("bb23", "budget_book");
  assert.deepEqual(
    r.unread.filter((x) => x.page === 16),
    [{ page: 16, rect: [122.85, 612.48, 488.67, 714.27] }],
  );
  assert.equal(onPage(r, 17).length, 0);
  assert.ok(r.pagesUnread.includes(10));
});

test("a table printed as an image is read from an OCR transcription the supplied text carries, marked ocr with its engine", () => {
  const { supplied } = pdfFixture("bb23");
  const regions = [
    "Type FY23-24 FY24-25",
    "General Purpose Fund $100 $200",
    "Measure Q $30 $40",
    "Measure Z $5 $6",
  ].map((text, i) => ({
    text,
    source: { kind: "pdf-page", ref: "p17", page: 16, rect: [0, i * 20, 100, i * 20 + 18], space: "image-px" },
  }));
  supplied.ocr = [
    { page: 16, engine: "tesseract 5", regions },
    { page: 10, engine: "tesseract 5", regions: regions.map((g) => ({ ...g })) },
  ];
  const r = tables("budget_book", docFor(supplied));
  const ocr = r.tables.filter((t) => t.method === "ocr");
  assert.deepEqual(ocr.map((t) => t.page).sort(), [10, 16]);
  for (const t of ocr) {
    assert.equal(t.engine, "tesseract 5");
    const q = t.rows.find((x) => x.label === "Measure Q");
    assert.deepEqual(
      q?.cells.map((c) => c.asRead),
      ["$30", "$40"],
    );
    assert.equal(q?.source?.space, "image-px");
  }
  assert.ok(!r.unread.some((x) => x.page === 16));
  assert.ok(!r.pagesUnread.includes(10));
  supplied.ocr = [{ page: 16, regions } as never];
  assert.ok(tables("budget_book", docFor(supplied)).unread.some((x) => x.page === 16));
});

// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
test("each budget line is keyed on fund and org, its codes read by the jurisdiction's forms and its amount as the cell holds it", () => {
  const r = lines(csvDoc("fy2013-15-adopted.csv"));
  assert.ok(r.rows.length > 500);
  const row = r.rows[0];
  assert.ok(row);
  assert.deepEqual(Object.keys(row).sort(), [
    "account",
    "amount",
    "department",
    "departmentCode",
    "fund",
    "key",
    "org",
    "periodAsWritten",
    "phaseAsWritten",
    "program",
    "project",
    "source",
  ]);
  assert.deepEqual(row.fund, { asWritten: "1010", form: String.raw`^\d{4}$`, scheme: "oakland_fund" });
  assert.equal(row.org.asWritten, "11");
  assert.equal(row.periodAsWritten, "FY13-14");
  assert.deepEqual(row.amount, {
    value: "84669",
    type: "text",
    declared: null,
    source: { kind: "sheet-cell", ref: "csv!P2", sheet: "csv", cell: "P2" },
  });
  assert.equal(row.key, "1010|11|IP52|0000000|51111|FY13-14|");
  const odd = r.codes.filter((c) => c.form === null);
  assert.ok(odd.length >= 1);
  for (const c of odd) assert.equal(c.form === null && c.why, "no_form_matches");
  const w = lines(csvDoc("fy2019-21-adopted.csv"));
  const first = w.rows.filter((x) => x.source?.ref === "csv!G2");
  assert.deepEqual(
    first.map((x) => x.periodAsWritten),
    [
      "fy17_18_actuals_final_year",
      "fy18_19_midcycle_adopted",
      "fy18_19_midcycle_adopted_2",
      "fy19_20_biennial_working",
      "fy19_20_biennial_working_2",
      "fy20_21_biennial_working",
      "fy20_21_biennial_working_2",
    ],
  );
  assert.deepEqual(
    first.map((x) => x.amount.value),
    ["1189208", "1223918", "1223918", "1381102", "1381102", "1404664", "1404664"],
  );
});

// canon:pww726 — A ledger stays a captured table, and becomes money facts only at a member's request
test("under the test profile: codes by its forms, a row with no org unread, a code of no form stated, a sheet without cells unread", () => {
  const csv =
    "Ledger,Cost Centre,Service,Service Code,Works Order,Nominal,Year,Stage,Sum\n" +
    '100-01,CC1001,Harbour Works,DV01,WO-1234,5100,Year 2025/26,approved,"* 5,632,522"\n' +
    "100-01,,Harbour Works,DV01,WO-1234,5100,Year 2025/26,approved,10\n" +
    "300-01,CC1002,Harbour Works,DV1,WO12,5200,Year 2025/26,approved,(12)\n";
  const r = lines(csvDoc(csv), TESTJ);
  assert.equal(r.rows.length, 2);
  const [a, b] = r.rows;
  assert.deepEqual([a?.amount.value, a?.phaseAsWritten], ["* 5,632,522", "approved"]);
  assert.deepEqual(a?.fund, { asWritten: "100-01", form: "code 100-01", scheme: "ellery_funds" });
  assert.deepEqual(a?.project, { asWritten: "WO-1234", form: String.raw`^WO-?\d{4}$`, scheme: "ellery_works" });
  assert.deepEqual(b?.fund, { asWritten: "300-01", form: null, why: "no_form_matches" });
  assert.deepEqual(b?.project, { asWritten: "WO12", form: null, why: "no_form_matches" });
  assert.deepEqual(a?.departmentCode, { asWritten: "DV01", form: null, why: "no_forms" });
  assert.deepEqual(r.unread, [
    { sheet: "csv", row: 3, source: { kind: "sheet-cell", ref: "csv!A3", sheet: "csv", cell: "A3" }, code: "no_org" },
  ]);
  const bare = lines(csvDoc(csv, { cells: false }), TESTJ);
  assert.deepEqual([bare.rows.length, bare.unread[0]?.code], [0, "no_cells"]);
  assert.deepEqual(lines({ text: "x", supplied: { sheets: [] } }).unread, [{ sheet: null, code: "no_sheet" }]);
  const headless = lines(csvDoc("a,b\n1,2\n"), TESTJ);
  assert.equal(headless.unread[0]?.code, "no_header_row");
  const noFund = lines(csvDoc("Cost Centre,Sum\nCC1001,1\n"), TESTJ);
  assert.equal(noFund.unread[0]?.code, "no_fund");
  const neither = lines(csvDoc("Ledger,Cost Centre,Sum,Year\n,,1,Year 2025/26\n"), TESTJ);
  assert.equal(neither.unread[0]?.code, "no_fund_or_org");
});

test("departments are groupings per period of the org codes placed under them, never carried or merged across periods", () => {
  const csv =
    "Ledger,Cost Centre,Service,Nominal,Year,Sum\n100-01,CC1001,Harbour Works,5100,Year 2024/25,1\n" +
    "100-01,CC1002,Harbour Works,5100,Year 2024/25,2\n100-01,CC1001,Harbour Works,5100,Year 2025/26,3\n" +
    "100-01,CC1002,Port Services,5100,Year 2025/26,4\n";
  assert.deepEqual(lines(csvDoc(csv), TESTJ).groupings, [
    { department: "Harbour Works", departmentCode: null, periodAsWritten: "Year 2024/25", orgs: ["CC1001", "CC1002"] },
    { department: "Harbour Works", departmentCode: null, periodAsWritten: "Year 2025/26", orgs: ["CC1001"] },
    { department: "Port Services", departmentCode: null, periodAsWritten: "Year 2025/26", orgs: ["CC1002"] },
  ]);
});

const ok = (r: ReturnType<typeof compareFinancialTables>) => {
  assert.ok(r.ok, JSON.stringify(r));
  return r;
};

// canon:k96jgc — Following watches and captures, and never says what a change means
test("two table readings compare by table and row: a figure printed otherwise, a row or a table added or gone", () => {
  const read = (pages: string[]) => tables("financial_report", docFor(testPdf(pages)), TESTJ);
  const before = read([COVER, STATEMENT]);
  const same = ok(compareFinancialTables(before, read([COVER, STATEMENT])));
  assert.deepEqual(same.changes, []);
  assert.ok(same.unchanged > 0);
  const changed = STATEMENT.replace("Cash on hand 1,200 300 1,500", "Cash on hand 1,250 300 1,550").replace(
    "Land 600 — 600\n",
    "",
  );
  const m = ok(compareFinancialTables(before, read([COVER, changed])));
  assert.deepEqual(
    m.changes.filter((c) => c.change === "outcome_changed").map((c) => [c.key, c.field, c.was, c.now]),
    [
      ["Harbour Revenue Account@2/Cash on hand", "1", "1,200", "1,250"],
      ["Harbour Revenue Account@2/Cash on hand", "3", "1,500", "1,550"],
    ],
  );
  assert.ok(m.changes.some((c) => c.change === "delisted" && c.key === "Harbour Revenue Account@2/Land"));
  const plus = read([COVER, STATEMENT, "Exhibit D\nGeneral Total\nBonds 1 2 3\nNotes 4 5 6"]);
  assert.deepEqual(
    ok(compareFinancialTables(before, plus)).changes.map((c) => [c.change, c.key]),
    [["item_added", "Exhibit D@3"]],
  );
  assert.deepEqual(
    ok(compareFinancialTables(plus, before)).changes.map((c) => c.change),
    ["delisted"],
  );
  const rowAdded = read([COVER, STATEMENT.replace("Land 600", "Vessels 5 — 5\nLand 600")]);
  assert.deepEqual(
    ok(compareFinancialTables(before, rowAdded)).changes.map((c) => c.change),
    ["item_added"],
  );
});

// canon:k96jgc — Following watches and captures, and never says what a change means
test("a reading in which no table was read is refused, never a document emptied", () => {
  const before = tables("financial_report", docFor(testPdf([COVER, STATEMENT])), TESTJ);
  const empty = tables("financial_report", docFor(testPdf([COVER, ""])), TESTJ);
  assert.equal(empty.tables.length, 0);
  for (const [a, b] of [
    [before, empty],
    [empty, before],
    [empty, empty],
  ] as const)
    assert.deepEqual(compareFinancialTables(a, b), { ok: false, code: "reading_empty" });
});

// canon:k96jgc — Following watches and captures, and never says what a change means
test("a table or row gone is possibly delisted, never delisted, where either reading left a page unread", () => {
  const read = (pages: string[]) => tables("financial_report", docFor(testPdf(pages)), TESTJ);
  const exhibit = "Exhibit D\nGeneral Total\nBonds 1 2 3\nNotes 4 5 6";
  const whole = read([COVER, STATEMENT, exhibit]);
  // The exhibit's page is now unread: its table may still be there.
  const unread = read([COVER, STATEMENT.replace("Land 600 — 600\n", ""), ""]);
  assert.deepEqual(unread.pagesUnread, [2]);
  const gone = ok(compareFinancialTables(whole, unread))
    .changes.filter((c) => c.change.endsWith("delisted"))
    .map((c) => [c.change, c.key]);
  assert.deepEqual(gone, [
    ["possibly_delisted", "Harbour Revenue Account@2/Land"],
    ["possibly_delisted", "Exhibit D@3"],
  ]);
  assert.ok(ok(compareFinancialTables(unread, whole)).changes.every((c) => c.change !== "delisted"));
  // An image table left unread is a part not read, as a page is.
  const imaged = { ...unread, pagesUnread: [], unread: [{ page: 2, rect: [0, 0, 1, 1] }] };
  assert.ok(ok(compareFinancialTables(whole, imaged)).changes.some((c) => c.change === "possibly_delisted"));
  // Both whole: delisted.
  assert.ok(
    ok(compareFinancialTables(whole, read([COVER, STATEMENT]))).changes.some(
      (c) => c.change === "delisted" && c.key === "Exhibit D@3",
    ),
  );
});

// canon:k96jgc — Following watches and captures, and never says what a change means
test("a line gone is possibly delisted where either reading left a row unread; an amount compares as the cell holds it", () => {
  const head = "Ledger,Cost Centre,Service,Nominal,Year,Sum\n";
  const a = `${head}100-01,CC1001,Harbour Works,5100,Year 2025/26,1\n100-01,CC1002,Harbour Works,5100,Year 2025/26,2\n`;
  const read = (csv: string) => lines(csvDoc(csv), TESTJ);
  const short = read(
    `${head}100-01,CC1001,Harbour Works,5100,Year 2025/26,1\n,CC1009,Harbour Works,5100,Year 2025/26,9\n`,
  );
  assert.deepEqual(
    short.unread.map((u) => u.code),
    ["no_fund"],
  );
  assert.deepEqual(
    ok(compareBudgetLines(read(a), short)).changes.map((c) => c.change),
    ["possibly_delisted"],
  );
  // The amount as the cell holds it: a value of another type, an object's own value, and its type and format.
  const one = read(a);
  const amountOf = (v: unknown, o: { type?: string | null; declared?: string | null } = {}): BudgetLinesReading => ({
    ...one,
    rows: one.rows.map((x) => ({ ...x, amount: { ...x.amount, value: v as never, ...o } })),
  });
  const moved = (x: BudgetLinesReading, y: BudgetLinesReading) =>
    ok(compareBudgetLines(x, y)).changes.map((c) => [c.change, c.field]);
  assert.deepEqual(moved(amountOf({ x: 1 }), amountOf({ x: 2 })), [
    ["outcome_changed", "amount"],
    ["outcome_changed", "amount"],
  ]);
  assert.deepEqual(moved(amountOf({ x: 1, y: 2 }), amountOf({ y: 2, x: 1 })), []);
  assert.deepEqual(moved(amountOf(5), amountOf("5")), [
    ["outcome_changed", "amount"],
    ["outcome_changed", "amount"],
  ]);
  assert.deepEqual(moved(amountOf("5", { type: "text" }), amountOf("5", { type: "number" })), [
    ["item_changed", "amount.type"],
    ["item_changed", "amount.type"],
  ]);
  assert.deepEqual(moved(amountOf("5", { declared: "0.00" }), amountOf("5", { declared: "#,##0" })), [
    ["item_changed", "amount.declared"],
    ["item_changed", "amount.declared"],
  ]);
});

test("a line's key keeps fields apart that hold the separator, so no two lines share one", () => {
  const head = "Ledger,Cost Centre,Service,Nominal,Year,Sum\n";
  const r = lines(csvDoc(`${head}100-01,A|B,W,5100,Y,1\n100-01|A,B,W,5100,Y,2\n100-01,A\\|B,W,5100,Y,3\n`), TESTJ);
  assert.equal(r.rows.length, 3);
  assert.equal(new Set(r.rows.map((x) => x.key)).size, 3);
  assert.ok(r.rows.every((x) => !x.key.includes("#")));
});

// canon:k96jgc — Following watches and captures, and never says what a change means
test("two line-item readings compare by line key: an amount changed, a line added or gone, an org moved within a period", () => {
  const head = "Ledger,Cost Centre,Service,Nominal,Year,Sum\n";
  const a = `${head}100-01,CC1001,Harbour Works,5100,Year 2025/26,1\n100-01,CC1002,Harbour Works,5100,Year 2025/26,2\n100-01,CC1003,Harbour Works,5100,Year 2025/26,3\n`;
  const b = `${head}100-01,CC1001,Harbour Works,5100,Year 2025/26,1\n100-01,CC1002,Port Services,5100,Year 2025/26,20\n100-01,CC1004,Harbour Works,5100,Year 2025/26,4\n`;
  const read = (csv: string) => lines(csvDoc(csv), TESTJ);
  const m = ok(compareBudgetLines(read(a), read(b)));
  assert.deepEqual(m.changes.map((c) => c.change).sort(), [
    "delisted",
    "item_added",
    "item_changed",
    "outcome_changed",
  ]);
  const oc = m.changes.find((c) => c.change === "outcome_changed");
  assert.deepEqual([oc?.key, oc?.field, oc?.was, oc?.now], ["100-01|CC1002|||5100|Year 2025/26|", "amount", "2", "20"]);
  const ic = m.changes.find((c) => c.change === "item_changed");
  assert.deepEqual([ic?.key, ic?.was, ic?.now], ['["Year 2025/26","CC1002"]', "Harbour Works", "Port Services"]);
  assert.equal(m.unchanged, 1);
  const c = `${head}100-01,CC1001,Harbour Works,5100,Year 2026/27,1\n`;
  assert.ok(
    !ok(compareBudgetLines(read(a), read(a + c.slice(head.length)))).changes.some((x) => x.change === "item_changed"),
  );
  assert.deepEqual(compareBudgetLines(read(a), read(head)), { ok: false, code: "reading_empty" });
});

// canon:qh1ezg — Reading a financial document is not extraction, and writes nothing to the record
test("reading writes nothing into its inputs, gives the same reading twice, and computes nothing", () => {
  const { supplied } = pdfFixture("bb23");
  const d = docFor(supplied);
  const snapshot = JSON.stringify(supplied);
  const one = tables("budget_book", d);
  assert.deepEqual(one, tables("budget_book", d));
  assert.equal(JSON.stringify(supplied), snapshot);
  const sheet = csvDoc("fy2013-15-adopted.csv");
  const s0 = JSON.stringify(sheet.supplied);
  lines(sheet);
  assert.equal(JSON.stringify(sheet.supplied), s0);
  for (const t of one.tables)
    for (const r of t.rows) for (const c of r.cells) assert.deepEqual(Object.keys(c), ["asRead"]);
});

test("every figure given is as printed: each cell is a token of the text it was read from", () => {
  for (const [key, kind] of [
    ["a24", "financial_report"],
    ["a14", "financial_report"],
    ["a19", "financial_report"],
    ["bb23", "budget_book"],
  ] as const) {
    const { supplied } = pdfFixture(key);
    const r = tables(kind, docFor(supplied));
    const text = supplied.document.replace(/[ \t]+/g, " ");
    for (const t of r.tables)
      for (const row of t.rows)
        for (const c of row.cells) assert.ok(text.includes(c.asRead), `${key} p${(t.page ?? 0) + 1}: ${c.asRead}`);
    assert.ok(r.tables.every((t) => t.method === "text_layer"));
  }
});

// canon:6dcx6m — Foundations: pure packages with no storage, no clock and no words
// canon:ytteas — Every local fact the judgment needs comes from a jurisdiction profile, never from code
test("pure, and every title, heading, header word and code form is the jurisdiction's", () => {
  untouched(() => {
    const d = docFor(pdfFixture("a24").supplied);
    detectFinancialDocument("financial_report", d, FIRST);
    tables("financial_report", d);
    const s = csvDoc("fy2013-15-adopted.csv");
    detectBudgetTable(s, FIRST);
    lines(s);
  });
  const t = docFor(testPdf([COVER, `${STATEMENT}\n${"Spare 1 2 3\n".repeat(10)}`]));
  assert.equal(detectFinancialDocument("financial_report", t, TESTJ).match, true);
  assert.equal(detectFinancialDocument("financial_report", t, FIRST).match, false);
  assert.equal(detectFinancialDocument("financial_report", docFor(pdfFixture("a24").supplied), TESTJ).match, false);
  const u = docFor(testPdf([COVER, STATEMENT.replace("Exhibit A\n", "")]));
  assert.equal(tables("financial_report", u, TESTJ).tables[0]?.title, "Harbour Revenue Account");
  const noHeadings = less(TESTJ, (v) => {
    (v.vocabulary as Record<string, unknown>).financial_headings = [];
  });
  assert.equal(tables("financial_report", u, noHeadings).tables[0]?.title, null);
  const sheet = csvDoc("Ledger,Cost Centre,Nominal,Year,Sum\n100-01,CC1001,5100,Year 2025/26,1\n");
  assert.equal(lines(sheet, TESTJ).rows.length, 1);
  const bare = less(TESTJ, (v) => {
    (v.vocabulary as Record<string, unknown>).budget_headers = [];
    v.classification_schemes = [];
  });
  assert.equal(verdict(detectBudgetTable(sheet, bare)), "no_header_row");
  const noForms = less(TESTJ, (v) => {
    v.classification_schemes = [];
  });
  assert.deepEqual(lines(sheet, noForms).rows[0]?.fund, { asWritten: "100-01", form: null, why: "no_forms" });
});

test("the ACFR FY2014 and FY2024 tables are usable at the measured shares, in both text layouts", () => {
  const want = { a14: [46, 48, 148, 167, 169], a24: [49, 51, 179, 204, 212] };
  for (const [key, pages] of Object.entries(want)) {
    const r = readPdf(key, "financial_report");
    for (const p of pages) {
      const ts = onPage(r, p);
      assert.ok(ts.length >= 1, `${key} p${p}`);
      for (const t of ts) {
        assert.equal(t.usable, true, `${key} p${p}: ${t.why}`);
        assert.ok(t.modalShare >= 0.85);
      }
    }
  }
  const t1 = readPdf("a24", "financial_report", { tier1: true });
  for (const p of [49, 204, 212]) for (const t of onPage(t1, p)) assert.equal(t.usable, true, `tier 1 p${p}: ${t.why}`);
});

test("a statistical schedule's subtotal rows read their figures in their columns, in both text layouts", () => {
  for (const tier1 of [false, true]) {
    const [s1] = onPage(readPdf("a24", "financial_report", { tier1 }), 204);
    assert.deepEqual([s1?.title, s1?.scale], ["SCHEDULE 1", "in thousands"]);
    const totals = s1?.rows.filter((x) => x.label && /^Total net position/.test(x.label)) ?? [];
    assert.equal(totals.length, 3);
    for (const t of totals) assert.deepEqual([t.cells.length, t.span], [10, false]);
    assert.equal(totals[0]?.cells[0]?.asRead, "$ (268,759)");
  }
});

test("the budget book's measured pages are usable, one read with its chart labels set aside, one unread, and an undecoded ligature still titles", () => {
  const r = readPdf("bb23", "budget_book");
  for (const p of [196, 241, 283, 148]) {
    const ts = onPage(r, p);
    assert.equal(ts.length, 1, `p${p}`);
    assert.equal(ts[0]?.usable, true, `p${p}: ${ts[0]?.why}`);
  }
  assert.equal(r.skipped.filter((s) => s.page === 147).length, 9);
  assert.deepEqual(
    r.unread.map((u) => u.page),
    [16],
  );
  assert.equal(onPage(r, 196)[0]?.title, "Citywide Classi\u0000cation Summary");
});

test("on the 200-figure fixture, every figure as printed appears exactly in its table's cell", () => {
  const rows = fixtureText("budget/m-m1-figures.csv").trim().split("\n").slice(1);
  const field = (l: string) => {
    const f: string[] = [];
    let cur = "";
    let q = false;
    for (const ch of l) {
      if (ch === '"') q = !q;
      else if (ch === "," && !q) {
        f.push(cur);
        cur = "";
      } else cur += ch;
    }
    f.push(cur);
    return f;
  };
  const docs: Record<string, [string, FinancialKind]> = {
    A24: ["a24", "financial_report"],
    A19: ["a19", "financial_report"],
    BB23: ["bb23", "budget_book"],
  };
  const readings: Record<string, FinancialReading> = {};
  let n = 0;
  for (const l of rows) {
    const [id, doc, page, label, column, asRead] = field(l) as [string, string, string, string, string, string];
    const [key, kind] = docs[doc] as [string, FinancialKind];
    readings[key] ??= readPdf(key, kind);
    const r = readings[key];
    const ts = onPage(r, Number(page));
    const found = column.startsWith("(figure inside row label)")
      ? ts.some((t) => t.rows.some((x) => x.label?.includes(asRead)))
      : ts.some((t) => t.rows.some((x) => x.cells.some((c) => c.asRead === asRead))) ||
        (r.skipped.some((s) => s.page === Number(page) - 1 && s.lines.some((s2) => s2.includes(asRead))) &&
          /chart label/.test(column));
    assert.ok(found, `${id} ${doc} p${page} ${label}: ${asRead}`);
    n++;
  }
  assert.equal(n, 200);
});

test("a line-item table of each of two cycles gives its departments' groupings per period", () => {
  const r13 = lines(csvDoc("fy2013-15-adopted.csv"));
  assert.deepEqual([...new Set(r13.groupings.map((g) => g.periodAsWritten))].sort(), ["FY13-14", "FY14-15"]);
  const council = r13.groupings.filter((g) => g.department === "City Council");
  assert.equal(council.length, 2);
  assert.ok(council.every((g) => g.orgs.includes("11")));
  const r19 = lines(csvDoc("fy2019-21-adopted.csv"));
  const mayor = r19.groupings.filter((g) => g.department === "DP010 - Mayor");
  assert.ok(mayor.length >= 5);
  assert.ok(mayor.every((g) => g.orgs.every((o) => /^OR_\d{5}$/.test(o))));
  const keys = r19.groupings.map((g) => JSON.stringify([g.department, g.periodAsWritten]));
  assert.equal(new Set(keys).size, keys.length);
});

test("a document over the held-text limit, or sheets over the table cell limit, is refused with the limit's code", () => {
  const r = readFinancialTables("budget_book", { text: "x".repeat(32 * 1024 * 1024 + 1) }, FIRST);
  assert.equal("key" in r && r.key, "limit.content.held_text_chars");
  const cells = new Array(1_000_001).fill({ source: null, value: "1" });
  const l = readBudgetLines({ text: "", supplied: { sheets: [{ name: "s", cells }] } }, FIRST);
  assert.equal("key" in l && l.key, "limit.table.cells");
});

test("every part a text reader supplies is bounded, and each over its limit is refused with the limit's code", () => {
  const base = docFor(testPdf([COVER, STATEMENT]));
  const refused = (d: FinancialDocument) => {
    const r = readFinancialTables("financial_report", d, TESTJ);
    assert.ok("ok" in r && r.ok === false);
    return [r.key, r.size > r.limit];
  };
  const supplied = base.supplied as NonNullable<FinancialDocument["supplied"]>;
  const pages = Array.from({ length: 5001 }, (_, page) => ({ page }));
  assert.deepEqual(refused({ ...base, supplied: { ...supplied, pages } }), ["limit.document.pages", true]);
  const marks = Array.from({ length: 1048577 }, () => ({ page: 0, rect: [0, 0, 1, 1] }));
  assert.deepEqual(refused({ ...base, supplied: { ...supplied, images: marks } }), ["limit.text.rows", true]);
  const big = "x".repeat(17 * 1024 * 1024);
  const ocr = [
    {
      page: 1,
      engine: "e",
      regions: [
        { text: big, source: null },
        { text: big, source: null },
      ],
    },
  ];
  assert.deepEqual(refused({ ...base, supplied: { ...supplied, ocr } }), ["limit.content.held_text_chars", true]);
  const sheet = csvDoc("Ledger,Cost Centre,Sum\n100-01,CC1,1\n");
  const cells = [...(sheet.supplied?.sheets?.[0]?.cells ?? []), { source: { cell: "D2" }, value: "y".repeat(32768) }];
  const long = readBudgetLines({ ...sheet, supplied: { sheets: [{ name: "csv", cells }] } }, TESTJ);
  assert.deepEqual("ok" in long && [long.key, long.size], ["limit.sheet.cell_chars", 32768]);
});

test("a missing document is read as nothing found, never an exception", () => {
  for (const d of [null, undefined, "text"] as unknown as FinancialDocument[]) {
    assert.deepEqual(tables("budget_book", d, TESTJ).tables, []);
    assert.deepEqual(lines(d, TESTJ).unread, [{ sheet: null, code: "no_sheet" }]);
    assert.deepEqual(detectFinancialDocument("financial_report", d, TESTJ), { match: false, code: "not_pdf" });
    assert.deepEqual(detectBudgetTable(d, TESTJ), { match: false, code: "not_sheet" });
  }
});

// Each listed code is found by its text, and each key's patterns are compiled once a reading: the patterns a reading
// compiles do not grow with its rows. Counted as constructions of RegExp, never as time.
test("a reading compiles the jurisdiction's patterns once, however many rows and listed codes it reads", () => {
  const codes = Array.from({ length: 500 }, (_, i) => ({ code: `9${String(i).padStart(2, "0")}-01` }));
  const j = less(TESTJ, (v) => {
    (v.classification_schemes as unknown[]).push({ scheme: "many", label: "many", kind: "fund", codes, basis: "TEST" });
  });
  const head = "Ledger,Cost Centre,Service,Nominal,Year,Sum\n";
  const csv = (n: number) =>
    head + Array.from({ length: n }, (_, i) => `100-01,CC${i},Harbour Works,5100,Year 2025/26,${i}`).join("\n");
  const g = globalThis as { RegExp: RegExpConstructor };
  const counted = (f: () => unknown): number => {
    const Real = g.RegExp;
    let n = 0;
    g.RegExp = new Proxy(Real, {
      construct(t, args) {
        n++;
        return Reflect.construct(t, args);
      },
      apply(t, self, args) {
        n++;
        return Reflect.apply(t, self, args);
      },
    });
    try {
      f();
    } finally {
      g.RegExp = Real;
    }
    return n;
  };
  const small = csvDoc(csv(10));
  const large = csvDoc(csv(2000));
  const r = lines(large, j);
  assert.equal(r.rows.length, 2000);
  assert.ok(r.rows.every((x) => "form" in x.fund && x.fund.form === "code 100-01"));
  assert.equal(
    counted(() => lines(large, j)),
    counted(() => lines(small, j)),
  );
  const doc = (n: number) => docFor(testPdf([COVER, Array.from({ length: n }, () => STATEMENT).join("\n")]));
  assert.equal(
    counted(() => tables("financial_report", doc(200), TESTJ)),
    counted(() => tables("financial_report", doc(2), TESTJ)),
  );
});
