// A CPUC proceeding card and its documents report, read as a register. Measured on a proceeding's captured pages, both
// pages of the commission's Oracle APEX application, with no sign-in. The card heads with `<H1>number - Proceeding`
// and lays its fields out as APEX page items, a `<label for=P<page>_<NAME>>` beside a display-only element: Filed By,
// Filing Date, Category, Current Status, Description and Staff (a line per role, "ROLE: Name (Assigned …)"). The
// documents report is an interactive report: a table whose header cells are FILING_DATE, DOCUMENT_TYPE, FILED_BY and
// DESCRIPTION, a row per document, the type linking to it, and a label "first - last of total". A row has no id of its
// own, so it is keyed by the composite of its four fields and its document link. The field labels, the staff line's
// assignment word and the pagination's are the jurisdiction's `register_words` for this system; the item and column
// names are the application's own.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import type {
  RegisterDetection,
  RegisterLink,
  RegisterPage,
  RegisterParty,
  RegisterReading,
  RegisterRow,
} from "../../contract.ts";
import { at } from "../shared.ts";
import {
  detection,
  fieldBy,
  type Pagination,
  proceedingNumber,
  reading,
  row,
  sealingWords,
  wordPiece,
} from "./common.ts";

const SYSTEM = "cpuc_proceeding";

import { type Element, elements, linksIn, Markup, TAG, upToLast, written } from "./markup.ts";

const CARD_FIELD = /\bid\s*=\s*["']P[0-9]+_(FILED_BY|FILING_DATE|CATEGORY|STATUS|DESCRIPTION|STAFF|INDUSTRY)["']/gi;
const REPORT_COLUMNS = ["FILING_DATE", "DOCUMENT_TYPE", "FILED_BY", "DESCRIPTION"] as const;

const hasReport = (html: string): boolean =>
  REPORT_COLUMNS.every((c) => new RegExp(`<th\\b${TAG}\\bid\\s*=\\s*["']${c}["']`, "i").test(html));
const cardFieldCount = (html: string): number =>
  new Set([...html.matchAll(CARD_FIELD)].map((m) => (m[1] ?? "").toUpperCase())).size;

export function detect(page: RegisterPage, j: Jurisdiction): RegisterDetection {
  const html = String(page?.text ?? "");
  return detection(page, "cpuc_proceeding", j, cardFieldCount(html) >= 3 || hasReport(html));
}

interface Field {
  readonly value: string | null;
  readonly html: string;
  readonly at: number;
}

// The card's labelled fields, the application's own page items only, never a report control's label. Each label's
// item is the first element after it carrying the id it names, found through one index of the page's ids.
function cardFields(m: Markup): Map<string, Field> {
  const html = m.html;
  const out = new Map<string, Field>();
  const ids = new Map<string, number[]>();
  for (const x of html.matchAll(/id="([Pp][0-9]+_[A-Za-z0-9_]+)"/g)) {
    const id = x[1] ?? "";
    const list = ids.get(id) ?? [];
    list.push(x.index ?? 0);
    ids.set(id, list);
  }
  const after = (list: readonly number[], from: number): number => {
    let lo = 0;
    let hi = list.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if ((list[mid] ?? 0) < from) lo = mid + 1;
      else hi = mid;
    }
    return list[lo] ?? -1;
  };
  const labels = upToLast(html, /<\/label\s*>/gi)[0];
  for (const x of labels.matchAll(new RegExp(`<label\\b(${TAG})>([\\s\\S]*?)<\\/label\\s*>`, "gi"))) {
    const id = /\bfor\s*=\s*["'](P[0-9]+_[A-Z0-9_]+)["']/i.exec(x[1] ?? "");
    const label = written(x[2]);
    if (!id?.[1] || !label) continue;
    const pos = after(ids.get(id[1]) ?? [], (x.index ?? 0) + x[0].length);
    if (pos < 0) continue;
    const open = html.lastIndexOf("<", pos);
    const e = m.element(open);
    if (e) out.set(label.replace(/:\s*$/, ""), { value: written(e.inner), html: e.inner, at: open });
  }
  return out;
}

// canon:xpkmpa — Register, of a proceeding
export function read(page: RegisterPage, j: Jurisdiction): RegisterReading {
  const html = String(page?.text ?? "");
  const markup = new Markup(html);
  const h1 = /<h1\b[^<>]*>([\s\S]*?)<\/h1\s*>/i.exec(upToLast(html, /<\/h1\s*>/gi)[0]);
  const heading = h1 ? written(h1[1]) : null;
  const numberWritten = (heading ? /^(\S+)\s+-\s+\S/.exec(heading)?.[1] : null) ?? null;
  const fields = cardFields(markup);
  const value = (use: string): string | null => fieldBy(j, SYSTEM, fields, use)?.field.value ?? null;
  const n = proceedingNumber(j, numberWritten);
  const card = cardFieldCount(html) >= 3;

  const parties: RegisterParty[] = [];
  const filedBy = fieldBy(j, SYSTEM, fields, "field_filed_by");
  if (filedBy?.field.value)
    parties.push({
      name: filedBy.field.value,
      roleAsWritten: filedBy.label,
      source: at(page.locate, filedBy.field.at),
    });
  const staff = fieldBy(j, SYSTEM, fields, "field_staff")?.field;
  const staffLine = new RegExp(`^([^:]+):\\s*(.+?)(?:\\s*\\(${wordPiece(j, SYSTEM, "assigned")}\\s+([^)]+)\\))?$`);
  if (staff)
    for (const line of staff.html.split(/<br\s*\/?>/i).map(written)) {
      if (!line) continue;
      const m = staffLine.exec(line);
      parties.push(
        m?.[1] && m[2]
          ? { name: m[2], roleAsWritten: m[1], assignedAsWritten: m[3] ?? null, source: at(page.locate, staff.at) }
          : { name: line, roleAsWritten: null, source: at(page.locate, staff.at) },
      );
    }

  const report = hasReport(html);
  const rows: RegisterRow[] = [];
  const sealing = sealingWords(j, SYSTEM);
  let pagination: Pagination = {
    page: { n: null, of: null, mayContinue: false },
    complete: false,
    incomplete: "no_report",
  };
  if (report) {
    const table = new RegExp(`<table\\b(?=${TAG}\\bclass\\s*=\\s*["'][^"']*\\ba-IRR-table\\b)${TAG}>`, "i").exec(html);
    const t = table ? markup.element(table.index) : null;
    const scope = t ? t.inner : "";
    const base = t ? t.innerStart : 0;
    for (const tr of elements(scope, new RegExp(`<tr\\b${TAG}>`, "gi"))) {
      const cells: Partial<Record<string, Element>> = {};
      for (const td of elements(tr.inner, new RegExp(`<td\\b${TAG}>`, "gi"))) {
        const h = /\bheaders\s*=\s*["']([A-Z_]+)["']/i.exec(td.match[0]);
        if (h?.[1]) cells[h[1].toUpperCase()] = td;
      }
      if (!REPORT_COLUMNS.some((c) => cells[c])) continue;
      const v = (c: string): string | null => {
        const e = cells[c];
        return e ? written(e.inner) : null;
      };
      const typeCell = cells.DOCUMENT_TYPE;
      const links: RegisterLink[] = typeCell
        ? linksIn(typeCell.inner).flatMap((l) =>
            l.label ? [{ document: null, description: null, label: l.label, href: l.href, fee: false }] : [],
          )
        : [];
      const date = v("FILING_DATE");
      const kind = v("DOCUMENT_TYPE");
      const filer = v("FILED_BY");
      const text = v("DESCRIPTION");
      rows.push(
        row(
          {
            key: [date, kind, filer, text, links.length ? links.map((l) => l.href).join(" ") : "-"]
              .map((x) => x ?? "")
              .join("|"),
            entryId: null,
            date,
            text,
            filer,
            kindAsWritten: kind,
            links,
            source: at(page.locate, base + tr.start),
          },
          sealing,
        ),
      );
    }
    const pl = new RegExp(
      `a-IRR-pagination-label[^<>]*>\\s*([0-9,]+)\\s*-\\s*([0-9,]+)\\s+${wordPiece(j, SYSTEM, "page_of")}\\s+([0-9,]+)`,
      "i",
    ).exec(html);
    if (pl) {
      const [first, last, total] = pl.slice(1).map((x) => Number((x ?? "").replace(/,/g, ""))) as [
        number,
        number,
        number,
      ];
      const size = last - first + 1;
      const complete = first === 1 && rows.length === total;
      pagination = {
        page: { n: Math.floor((first - 1) / size) + 1, of: Math.ceil(total / size), mayContinue: last < total },
        complete,
        incomplete: complete ? null : "rows_short",
      };
    } else
      pagination = { page: { n: null, of: null, mayContinue: false }, complete: false, incomplete: "no_pagination" };
  }
  return reading({
    kind: "cpuc_proceeding",
    proceeding: {
      number: n.number,
      numberWhy: n.why,
      numberAsWritten: numberWritten,
      caption: value("field_caption"),
      // The page names its forum only in its banner image, so none is read.
      forumAsWritten: null,
      kindAsWritten: value("field_kind"),
      statusAsWritten: value("field_status"),
      filed: value("field_filed"),
      fieldsAsWritten: Object.fromEntries([...fields].map(([k, f]) => [k, f.value])),
      source: h1 ? at(page.locate, h1.index) : null,
    },
    parties,
    rows,
    keyBasis: "composite",
    pagination,
    provisional: false,
    register: report,
    page,
    failed: !card && !report ? "no_card_or_report" : null,
  });
}
