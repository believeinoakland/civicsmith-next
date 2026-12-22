// An eCourt register of actions, read only from a member's own capture. The portal's case pages are behind an account
// and a CAPTCHA, and a name search and document images are paid, so a register is read only from a capture a member
// made in their own browser, never from a fetch. The row shape is assumed from the portal's own statement of what a
// case page holds: a "Register of Actions" heading over a table with a date and a description column and any document
// link beside them, and the case's fields as labelled pairs. Its rows carry no id, so a row is keyed by its date and
// its order within that date. Every reading is provisional until a member's capture verifies or replaces the shape.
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
import { detection, pageOf, proceedingNumber, reading, row } from "./common.ts";
import { type Element, element, elements, feeBearing, linksIn, TAG, written } from "./markup.ts";

const HEADING =
  /<(h[1-6]|caption|legend)\b[^<>]*>\s*(?:<[^<>]+>\s*)*Register\s+of\s+Actions\s*(?:<[^<>]+>\s*)*<\/\1\s*>/i;

interface Columns {
  readonly date: number;
  readonly text: number;
  readonly filer: number;
  readonly kind: number;
  readonly doc: number;
}

// The register's table: the first table after the heading, with a date and a description column.
function registerTable(html: string): { table: Element; cols: Columns } | null {
  const h = HEADING.exec(html);
  if (!h) return null;
  const from = h.index + h[0].length;
  const t = new RegExp(`<table\\b${TAG}>`, "i").exec(html.slice(from));
  const e = t ? element(html, from + t.index) : null;
  if (!e) return null;
  const head = elements(e.inner, new RegExp(`<th\\b${TAG}>`, "gi")).map((c) => (written(c.inner) ?? "").toLowerCase());
  const col = (re: RegExp): number => head.findIndex((x) => re.test(x));
  const cols = {
    date: col(/\bdate\b/),
    text: col(/\b(?:description|action|proceedings?|entry|event)\b/),
    filer: col(/\bfiled by\b|\bfiler\b|\bparty\b/),
    kind: col(/\btype\b/),
    doc: col(/\bdocuments?\b|\bimages?\b/),
  };
  return cols.date < 0 || cols.text < 0 ? null : { table: e, cols };
}

// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act with their own credential, the price shown first
export function detect(page: RegisterPage, j: Jurisdiction): RegisterDetection {
  const html = String(page?.text ?? "");
  const t = registerTable(html);
  if (t && page?.memberCapture !== true) return { match: false, code: "not_member_capture" };
  return detection(page, "ecourt_roa", j, !!t);
}

// The case's labelled fields, as `<dt>`/`<dd>` pairs or two-cell table rows.
function caseFields(html: string): Map<string, { value: string | null; at: number }> {
  const out = new Map<string, { value: string | null; at: number }>();
  const put = (l: string | undefined, v: string | undefined, pos: number) => {
    const label = (written(l) ?? "").replace(/:\s*$/, "");
    if (label && !out.has(label)) out.set(label, { value: written(v), at: pos });
  };
  // A cell's text never runs across another tag of its own name, so a pair that does not close is given up at the
  // next such tag, never by rescanning the rest of the page.
  for (const m of html.matchAll(
    /<dt\b[^<>]*>((?:(?!<\/?dt\b)[\s\S])*)<\/dt\s*>\s*<dd\b[^<>]*>((?:(?!<\/?dd\b)[\s\S])*)<\/dd\s*>/gi,
  ))
    put(m[1], m[2], m.index ?? 0);
  for (const m of html.matchAll(
    /<tr\b[^<>]*>\s*<th\b[^<>]*>((?:(?!<\/?th\b)[\s\S])*)<\/th\s*>\s*<td\b[^<>]*>((?:(?!<\/?td\b)[\s\S])*)<\/td\s*>\s*<\/tr\s*>/gi,
  ))
    put(m[1], m[2], m.index ?? 0);
  return out;
}

// The parties table under a "Parties" heading: its name and type columns.
function partiesOf(page: RegisterPage, html: string): RegisterParty[] {
  const h = /<(h[1-6])\b[^<>]*>\s*Parties\s*<\/\1\s*>/i.exec(html);
  if (!h) return [];
  const t = new RegExp(`<table\\b${TAG}>`, "i").exec(html.slice(h.index));
  const e = t ? element(html, h.index + t.index) : null;
  if (!e) return [];
  const head = elements(e.inner, new RegExp(`<th\\b${TAG}>`, "gi")).map((c) => (written(c.inner) ?? "").toLowerCase());
  const nameAt = head.findIndex((x) => /\b(?:party|name)\b/.test(x) && !/\btype\b/.test(x));
  const roleAt = head.findIndex((x) => /\b(?:type|role)\b/.test(x));
  const out: RegisterParty[] = [];
  for (const tr of elements(e.inner, new RegExp(`<tr\\b${TAG}>`, "gi"))) {
    const tds = elements(tr.inner, new RegExp(`<td\\b${TAG}>`, "gi"));
    const name = written(tds[nameAt < 0 ? 0 : nameAt]?.inner);
    if (!name) continue;
    const role = roleAt >= 0 ? tds[roleAt] : undefined;
    out.push({
      name,
      roleAsWritten: role ? written(role.inner) : null,
      source: at(page.locate, e.innerStart + tr.start),
    });
  }
  return out;
}

// canon:xpkmpa — Register, of a proceeding
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act with their own credential, the price shown first
export function read(page: RegisterPage, j: Jurisdiction): RegisterReading {
  const html = String(page?.text ?? "");
  const member = page?.memberCapture === true;
  const fields = caseFields(html);
  const value = (...ks: string[]): string | null => {
    for (const k of ks) {
      const f = fields.get(k);
      if (f) return f.value;
    }
    return null;
  };
  const numberWritten = value("Case Number", "Case No.", "Case No");
  const n = proceedingNumber(j, numberWritten);
  const t = registerTable(html);
  const rows: RegisterRow[] = [];
  if (t && member) {
    const { table, cols } = t;
    const seq = new Map<string | null, number>();
    for (const tr of elements(table.inner, new RegExp(`<tr\\b${TAG}>`, "gi"))) {
      const tds = elements(tr.inner, new RegExp(`<td\\b${TAG}>`, "gi"));
      if (!tds.length) continue;
      const cell = (i: number): Element | null => (i >= 0 ? (tds[i] ?? null) : null);
      const text = (i: number): string | null => {
        const c = cell(i);
        return c ? written(c.inner) : null;
      };
      const date = text(cols.date);
      const entry = text(cols.text);
      if (date === null && entry === null) continue;
      const k = (seq.get(date) ?? 0) + 1;
      seq.set(date, k);
      const docCell = cell(cols.doc);
      const linkCells =
        cols.doc >= 0 ? (docCell ? [docCell] : []) : tds.filter((_, i) => i !== cols.date && i !== cols.text);
      const links: RegisterLink[] = linkCells
        .flatMap((c) => linksIn(c.inner))
        .flatMap((l) =>
          l.label
            ? [{ document: null, description: null, label: l.label, href: l.href, fee: feeBearing(l.label) }]
            : [],
        );
      rows.push(
        row({
          key: `${date ?? ""}#${k}`,
          entryId: null,
          date,
          text: entry,
          filer: text(cols.filer),
          kindAsWritten: text(cols.kind),
          links,
          source: at(page.locate, table.innerStart + tr.start),
        }),
      );
    }
  }
  const pm = /\bPage\s+([0-9]+)\s+of\s+([0-9]+)\b/i.exec(html.replace(/<[^<>]+>/g, " ").replace(/\s+/g, " "));
  const numberField = fields.get("Case Number");
  return reading({
    kind: "ecourt_roa",
    proceeding: {
      number: n.number,
      numberWhy: n.why,
      numberAsWritten: numberWritten,
      caption: value("Case Title", "Case Name", "Title"),
      forumAsWritten: value("Courthouse", "Court", "Location"),
      kindAsWritten: value("Case Type", "Case Category"),
      statusAsWritten: value("Case Status", "Status"),
      filed: value("Filing Date", "Date Filed"),
      fieldsAsWritten: Object.fromEntries([...fields].map(([k, f]) => [k, f.value])),
      source: numberField ? at(page.locate, numberField.at) : null,
    },
    parties: member ? partiesOf(page, html) : [],
    rows,
    keyBasis: "date_order",
    pagination: pm ? pageOf(Number(pm[1]), Number(pm[2])) : pageOf(null, null),
    provisional: true,
    page,
    failed: !member ? "not_member_capture" : !t ? "no_register_table" : null,
  });
}
