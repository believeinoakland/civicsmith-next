// An eCourt register of actions, read only from a member's own capture. The portal's case pages are behind an account
// and a CAPTCHA, and a name search and document images are paid, so a register is read only from a capture a member
// made in their own browser, never from a fetch. The row shape is assumed from the portal's own statement of what a
// case page holds: a "Register of Actions" heading over a table with a date and a description column and any document
// link beside them, and the case's fields as labelled pairs. Every word of the page (its heading, its columns' heads, its
// field labels, its pagination) is the jurisdiction's `register_words` for this system. Its rows carry no id, so a row is keyed by its date and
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
import { at, compile, useEntries, usePiece } from "../shared.ts";
import { detection, pageOf, proceedingNumber, reading, row, sealingWords } from "./common.ts";
import { type Element, element, elements, feeBearing, linksIn, TAG, written } from "./markup.ts";

const SYSTEM = "ecourt_roa";
const W = "register_words";
// One use of the page's words as a pattern of its own (case aside), or one that never matches.
const words = (j: Jurisdiction, use: string): RegExp => new RegExp(usePiece(j, W, use, SYSTEM), "i");
// The register's heading, inside a heading, caption or legend element.
const headingOf = (j: Jurisdiction): RegExp =>
  new RegExp(
    `<(h[1-6]|caption|legend)\\b[^<>]*>\\s*(?:<[^<>]+>\\s*)*${usePiece(j, W, "register_heading", SYSTEM)}\\s*(?:<[^<>]+>\\s*)*<\\/\\1\\s*>`,
    "i",
  );

interface Columns {
  readonly date: number;
  readonly text: number;
  readonly filer: number;
  readonly kind: number;
  readonly doc: number;
}

// The register's table: the first table after the heading, with a date and a description column.
function registerTable(html: string, j: Jurisdiction): { table: Element; cols: Columns } | null {
  const h = headingOf(j).exec(html);
  if (!h) return null;
  const from = h.index + h[0].length;
  const t = new RegExp(`<table\\b${TAG}>`, "i").exec(html.slice(from));
  const e = t ? element(html, from + t.index) : null;
  if (!e) return null;
  const head = elements(e.inner, new RegExp(`<th\\b${TAG}>`, "gi")).map((c) => (written(c.inner) ?? "").toLowerCase());
  const col = (re: RegExp): number => head.findIndex((x) => re.test(x));
  const cols = {
    date: col(words(j, "column_date")),
    text: col(words(j, "column_text")),
    filer: col(words(j, "column_filer")),
    kind: col(words(j, "column_kind")),
    doc: col(words(j, "column_document")),
  };
  return cols.date < 0 || cols.text < 0 ? null : { table: e, cols };
}

// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
export function detect(page: RegisterPage, j: Jurisdiction): RegisterDetection {
  const html = String(page?.text ?? "");
  const t = registerTable(html, j);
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

// The parties table under its heading: its name and type columns.
function partiesOf(page: RegisterPage, html: string, j: Jurisdiction): RegisterParty[] {
  const h = new RegExp(`<(h[1-6])\\b[^<>]*>\\s*${usePiece(j, W, "parties_heading", SYSTEM)}\\s*<\\/\\1\\s*>`, "i").exec(
    html,
  );
  if (!h) return [];
  const t = new RegExp(`<table\\b${TAG}>`, "i").exec(html.slice(h.index));
  const e = t ? element(html, h.index + t.index) : null;
  if (!e) return [];
  const head = elements(e.inner, new RegExp(`<th\\b${TAG}>`, "gi")).map((c) => (written(c.inner) ?? "").toLowerCase());
  const nameWords = words(j, "party_name_column");
  const kindWords = words(j, "column_kind");
  const roleWords = words(j, "party_role_column");
  const nameAt = head.findIndex((x) => nameWords.test(x) && !kindWords.test(x));
  const roleAt = head.findIndex((x) => roleWords.test(x));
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
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
export function read(page: RegisterPage, j: Jurisdiction): RegisterReading {
  const html = String(page?.text ?? "");
  const member = page?.memberCapture === true;
  const fields = caseFields(html);
  // A field by the page's labels for it, in the profile's order: the first label the page prints.
  const fieldOf = (use: string): { value: string | null; at: number } | null => {
    for (const e of useEntries(j, W, use, SYSTEM)) {
      const re = compile(e.pattern);
      if (!re) continue;
      for (const [label, f] of fields) if (re.test(label)) return f;
    }
    return null;
  };
  const value = (use: string): string | null => fieldOf(use)?.value ?? null;
  const numberField = fieldOf("field_number");
  const numberWritten = numberField?.value ?? null;
  const n = proceedingNumber(j, numberWritten);
  const t = registerTable(html, j);
  const rows: RegisterRow[] = [];
  const sealing = sealingWords(j, SYSTEM);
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
            ? [{ document: null, description: null, label: l.label, href: l.href, fee: feeBearing(l.label, j, SYSTEM) }]
            : [],
        );
      rows.push(
        row(
          {
            key: `${date ?? ""}#${k}`,
            entryId: null,
            date,
            text: entry,
            filer: text(cols.filer),
            kindAsWritten: text(cols.kind),
            links,
            source: at(page.locate, table.innerStart + tr.start),
          },
          sealing,
        ),
      );
    }
  }
  const pm = new RegExp(
    `\\b${usePiece(j, W, "page", SYSTEM)}\\s+([0-9]+)\\s+${usePiece(j, W, "page_of", SYSTEM)}\\s+([0-9]+)\\b`,
    "i",
  ).exec(html.replace(/<[^<>]+>/g, " ").replace(/\s+/g, " "));
  return reading({
    kind: "ecourt_roa",
    proceeding: {
      number: n.number,
      numberWhy: n.why,
      numberAsWritten: numberWritten,
      caption: value("field_caption"),
      forumAsWritten: value("field_forum"),
      kindAsWritten: value("field_kind"),
      statusAsWritten: value("field_status"),
      filed: value("field_filed"),
      fieldsAsWritten: Object.fromEntries([...fields].map(([k, f]) => [k, f.value])),
      source: numberField ? at(page.locate, numberField.at) : null,
    },
    parties: member ? partiesOf(page, html, j) : [],
    rows,
    keyBasis: "date_order",
    pagination: pm ? pageOf(Number(pm[1]), Number(pm[2])) : pageOf(null, null),
    provisional: true,
    page,
    failed: !member ? "not_member_capture" : !t ? "no_register_table" : null,
  });
}
