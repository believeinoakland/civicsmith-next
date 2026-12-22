// The financial suites' documents: the measured PDF fixtures as a text reader supplies them, a made-up place's
// financial pages, and CSVs as an office reader supplies them, with their typed cells.
import type { FinancialDocument, SheetCell, SuppliedText } from "../contract.ts";
import { fixture, fixtureText, flatten } from "./support.ts";

type Page = { page: number; text: string; undetermined: { page: number; reason: string; rect?: number[] }[] };
type Supplied = SuppliedText & { pages: Page[]; document: string; ocr?: SuppliedText["ocr"] };

/** A measured PDF fixture's pages chosen, as the supplied text, and the document read from it. */
export function pdfFixture(key: string, o: { tier1?: boolean; pages?: number[] } = {}): { supplied: Supplied } {
  const f = fixture(`budget/${key}.json`);
  let list: Page[] = o.tier1 ? f.tier1.pages : f.pages;
  if (o.pages) list = list.filter((p) => o.pages?.includes(p.page + 1));
  const want = new Set(list.map((p) => p.page));
  const pages = list.map((p) => ({ ...p, undetermined: p.undetermined ?? [] }));
  return {
    supplied: {
      container: "pdf",
      pages,
      undetermined: pages.flatMap((p) => p.undetermined),
      images: (f.images ?? []).filter((im: { page: number }) => want.has(im.page)),
      document: pages
        .map((p) => p.text)
        .filter((t) => t.length)
        .join("\n"),
    },
  };
}

/** The document a reader is handed for a supplied text: its text, the locator over its pages, and the text itself. */
export function docFor(
  supplied: Supplied | { document: string; sheets: NonNullable<SuppliedText["sheets"]> },
  extra: Partial<FinancialDocument> = {},
): FinancialDocument {
  const pages = "pages" in supplied ? supplied.pages : undefined;
  const f = flatten({ text: pages ? { document: supplied.document, pages } : { document: supplied.document } });
  return { text: f.text, locate: f.locate, supplied, ...extra };
}

/** A made-up place's financial document: pages of text, a page with none marked as having no text layer. */
export function testPdf(texts: string[]): Supplied {
  const pages: Page[] = texts.map((text, page) => ({ page, text, undetermined: [] }));
  const undetermined: Page["undetermined"] = [];
  for (const p of pages)
    if (!p.text.trim()) {
      const m = { page: p.page, reason: "no_text_layer" };
      p.undetermined.push(m);
      undetermined.push(m);
    }
  return {
    container: "pdf",
    pages,
    undetermined,
    images: [],
    document: pages
      .map((p) => p.text)
      .filter((t) => t.length)
      .join("\n"),
  };
}

// One CSV record's fields, quotes read as RFC 4180 writes them.
function records(text: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") {
      row.push(cur);
      cur = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cur);
      out.push(row);
      row = [];
      cur = "";
    } else cur += ch;
  }
  if (cur.length || row.length) {
    row.push(cur);
    out.push(row);
  }
  return out;
}
const colName = (i: number): string =>
  i < 26 ? String.fromCharCode(65 + i) : colName(Math.floor(i / 26) - 1) + String.fromCharCode(65 + (i % 26));

/** A CSV as an office reader supplies it: one sheet `csv` of typed text cells, an empty cell absent, and its document
 *  its rows tab-joined; `cells: false` takes the cells away. */
export function csvSupplied(
  textOrFixture: string,
  o: { cells?: boolean } = {},
): { document: string; sheets: NonNullable<SuppliedText["sheets"]> } {
  const text = textOrFixture.includes("\n") ? textOrFixture : fixtureText(`budget/${textOrFixture}`);
  const rows = records(text);
  const cells: SheetCell[] = [];
  rows.forEach((r, ri) =>
    r.forEach((v, ci) => {
      if (v === "") return;
      const cell = `${colName(ci)}${ri + 1}`;
      cells.push({
        source: { kind: "sheet-cell", ref: `csv!${cell}`, sheet: "csv", cell },
        value: v,
        type: "text",
        declared: null,
      });
    }),
  );
  return {
    document: rows.map((r) => r.join("\t")).join("\n"),
    sheets: [o.cells === false ? { name: "csv" } : { name: "csv", cells }],
  };
}
