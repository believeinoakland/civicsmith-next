// A CourtListener docket page read as a register. Measured on a docket's captured pages: server-rendered HTML whose
// header is an `<h1 data-type="search.Docket">` naming the case and its number, then the court as an `<h2>`, then
// labelled fields (`meta-data-header` beside `meta-data-value`). Each row is `div#entry-<n>` (numbered) or
// `div#minute-entry-<id>` (an unnumbered minute entry; `<id>` is CourtListener's row id, not an entry number), holding
// the number, the date filed, the court's own text and each document with its links; pagination reads "Page n of m".
// The structure is CourtListener's own, the same for every court it publishes; the field labels and the pagination's
// words are the jurisdiction's `register_words` for this system.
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
  pageOf,
  proceedingNumber,
  reading,
  row,
  type SealingWords,
  sealingWords,
  wordPiece,
} from "./common.ts";

const SYSTEM = "courtlistener_docket";

import { type Element, elements, feeBearing, linksIn, Markup, TAG, upToLast, written } from "./markup.ts";

const HEADER = /<h1\b[^>]*\bdata-type\s*=\s*["']search\.Docket["']/i;
const ROW_START = `<div\\b(?=${TAG}\\bid\\s*=\\s*["'](?:minute-)?entry-[0-9]+["'])${TAG}>`;

interface Field {
  readonly value: string | null;
  readonly html: string;
  readonly at: number;
  /** The label and its value as the page writes them, its markup removed. */
  readonly asWritten: string | null;
}

// Each `meta-data-header` span and the span set directly after it, both balanced; every element is found through one
// balancing of the page, so unclosed spans cost one reading of it.
function headerFields(m: Markup): Map<string, Field> {
  const out = new Map<string, Field>();
  const next = new RegExp(`\\s*<span\\b${TAG}>`, "y");
  for (const h of m.elements(
    new RegExp(`<span\\b(?=${TAG}\\bclass\\s*=\\s*["'][^"']*\\bmeta-data-header\\b)${TAG}>`, "gi"),
  )) {
    const label = written(h.inner);
    if (!label) continue;
    next.lastIndex = h.end;
    const v = next.exec(m.html);
    if (!v) continue;
    const e = m.element(v.index + v[0].length - v[0].trimStart().length);
    if (!e) continue;
    const name = label.replace(/:\s*$/, "");
    if (!out.has(name))
      out.set(name, {
        value: written(e.inner),
        html: e.inner,
        at: h.start,
        asWritten: written(m.html.slice(h.start, e.end)),
      });
  }
  return out;
}

export function detect(page: RegisterPage, j: Jurisdiction): RegisterDetection {
  const html = String(page?.text ?? "");
  return detection(page, "courtlistener_docket", j, HEADER.test(html) && new RegExp(ROW_START, "i").test(html));
}

function readRow(
  page: RegisterPage,
  e: Element & { match: RegExpExecArray },
  j: Jurisdiction,
  sealing: SealingWords,
): RegisterRow | null {
  const id = /\bid\s*=\s*["']((minute-)?entry-([0-9]+))["']/i.exec(e.match[0]);
  const cells = elements(e.inner, new RegExp(`<div\\b${TAG}>`, "gi"));
  const [numberCell, dateCell, body] = cells;
  const number = numberCell ? written(numberCell.inner) : null;
  const date = dateCell ? written(dateCell.inner) : null;
  let text: string | null = null;
  const links: RegisterLink[] = [];
  const documents: { document: string | null; description: string | null }[] = [];
  if (body) {
    // The text is the body's own paragraphs, the documents' rows set aside.
    const docs = elements(
      body.inner,
      new RegExp(`<div\\b(?=${TAG}\\bclass\\s*=\\s*["'][^"']*\\brecap-documents\\b)${TAG}>`, "gi"),
    );
    let rest = body.inner;
    for (const d of [...docs].reverse()) rest = `${rest.slice(0, d.start)} ${rest.slice(d.end)}`;
    text = written(rest);
    for (const d of docs) {
      const parts = elements(d.inner, new RegExp(`<div\\b${TAG}>`, "gi"));
      // A document's own label is its first cell's link; its description the cell after. A minute entry's document
      // row holds only a description.
      const first = parts[0] ? linksIn(parts[0].inner) : [];
      const document = first[0]?.label ?? null;
      const description = parts.map((p) => (linksIn(p.inner).length ? null : written(p.inner))).find((x) => x) ?? null;
      documents.push({ document, description });
      for (const l of linksIn(d.inner))
        if (l.label)
          links.push({ document, description, label: l.label, href: l.href, fee: feeBearing(l.label, j, SYSTEM) });
    }
  }
  const numbered = number !== null && /^[0-9]+$/.test(number) && !!id && !id[2];
  if (!numbered && date === null && text === null && !documents.length) return null;
  return row(
    {
      key: numbered
        ? `entry:${number}`
        : `minute:${date ?? ""}|${text ?? documents.map((x) => x.description ?? x.document ?? "").join("; ")}`,
      entryId: numbered ? number : null,
      date,
      text,
      filer: null,
      kindAsWritten: null,
      links,
      documents,
      source: at(page.locate, e.start),
    },
    sealing,
  );
}

// canon:xpkmpa — Register, of a proceeding
export function read(page: RegisterPage, j: Jurisdiction): RegisterReading {
  const html = String(page?.text ?? "");
  const m = new Markup(html);
  const fields = headerFields(m);
  const h1m = HEADER.exec(html);
  const h1 = h1m ? m.element(h1m.index) : null;
  let caption: string | null = null;
  let numberWritten: string | null = null;
  if (h1) {
    const spans = elements(
      h1.inner,
      new RegExp(`<span\\b(?=${TAG}\\bclass\\s*=\\s*["'][^"']*\\bselect-all\\b)${TAG}>`, "gi"),
    );
    caption = spans[0] ? written(spans[0].inner) : null;
    numberWritten = spans[1] ? written(spans[1].inner) : null;
  }
  // The court is the heading set directly after the docket's own; a dialog held for later is set aside first.
  let after = h1 ? html.slice(h1.end) : "";
  for (const x of elements(
    after,
    new RegExp(`<div\\b(?=${TAG}\\bclass\\s*=\\s*["'][^"']*\\bmodal\\b)${TAG}>`, "gi"),
  ).reverse())
    after = after.slice(0, x.start) + " ".repeat(x.end - x.start) + after.slice(x.end);
  const h2 = /<h2\b[^<>]*>([\s\S]*?)<\/h2\s*>/i.exec(upToLast(after, /<\/h2\s*>/gi)[0]);
  const forum =
    h2 && !/<(?:h1|div\b[^<>]*\bid\s*=\s*["'](?:minute-)?entry-)/i.test(after.slice(0, h2.index))
      ? written(h2[1])
      : null;
  const value = (use: string): string | null => fieldBy(j, SYSTEM, fields, use)?.field.value ?? null;
  const n = proceedingNumber(j, numberWritten);

  const parties: RegisterParty[] = [];
  for (const use of ["field_assigned", "field_referred"]) {
    const hit = fieldBy(j, SYSTEM, fields, use);
    if (!hit) continue;
    const { label: role, field: f } = hit;
    const names = linksIn(f.html).flatMap((l) => (l.label ? [l.label] : []));
    for (const name of names.length ? names : f.value ? [f.value] : [])
      parties.push({ name, roleAsWritten: role, source: at(page.locate, f.at) });
  }

  const rows: RegisterRow[] = [];
  const unkeyed: number[] = [];
  const sealing = sealingWords(j, SYSTEM);
  for (const e of m.elements(new RegExp(ROW_START, "gi"))) {
    const r = readRow(page, e, j, sealing);
    if (r) rows.push(r);
    else unkeyed.push(e.start);
  }
  const pageWord = wordPiece(j, SYSTEM, "page");
  const ofWord = wordPiece(j, SYSTEM, "page_of");
  const pm =
    new RegExp(`${pageWord}\\s*<\\/span>\\s*([0-9]+)\\s+${ofWord}\\s+([0-9]+)`, "i").exec(html) ??
    new RegExp(`\\(${pageWord}\\s+([0-9]+)\\s+${ofWord}\\s+([0-9]+)\\)`, "i").exec(html.replace(/\s+/g, " "));
  return reading({
    kind: "courtlistener_docket",
    proceeding: {
      number: n.number,
      numberWhy: n.why,
      numberAsWritten: numberWritten,
      caption,
      forumAsWritten: forum,
      kindAsWritten: value("field_kind"),
      // CourtListener states no status in words: a termination date, label and value as the page writes them, is
      // its only statement of one.
      statusAsWritten: fieldBy(j, SYSTEM, fields, "field_status")?.field.asWritten ?? null,
      filed: value("field_filed"),
      fieldsAsWritten: Object.fromEntries([...fields].map(([k, v]) => [k, v.value])),
      source: h1 ? at(page.locate, h1.start) : null,
    },
    parties,
    rows,
    keyBasis: "entry_number",
    pagination: pm ? pageOf(Number(pm[1]), Number(pm[2])) : pageOf(null, null),
    provisional: false,
    page,
    failed: h1 ? null : "no_header",
    unkeyed,
  });
}
