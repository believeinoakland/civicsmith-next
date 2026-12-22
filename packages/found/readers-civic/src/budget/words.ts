// What the financial readers take from the jurisdiction: titles, headings, fiscal-year forms, budget header words and
// classification code forms. A jurisdiction without a key reads as none, and the reader finds nothing for want of it.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import type { BudgetColumn } from "../../contract.ts";
import { compile, isObj, type Obj, vocabulary } from "../shared.ts";

export const KEYS = Object.freeze({
  REPORT_TITLES: "financial_report_titles",
  BOOK_TITLES: "budget_book_titles",
  HEADINGS: "financial_headings",
  FISCAL_YEARS: "fiscal_year_forms",
  HEADERS: "budget_headers",
});

export const COLUMNS: readonly BudgetColumn[] = [
  "fund",
  "org",
  "department",
  "department_code",
  "program",
  "project",
  "account",
  "amount",
  "period",
  "phase",
];

/** A key's patterns, case-insensitive as a heading is printed in any case. */
export function patterns(j: Jurisdiction, key: string): { re: RegExp; entry: Obj }[] {
  const out: { re: RegExp; entry: Obj }[] = [];
  for (const e of vocabulary(j, key)) {
    const re = compile(e.pattern, null, "i");
    if (re) out.push({ re, entry: e });
  }
  return out;
}

const UNDECODED = /[\u0000\uFFFD]/;
const UNDECODED_ALL = /[\u0000\uFFFD]/g;
const LIGATURES = ["fi", "fl", "ff", "ffi", "ffl"];

/** The first pattern of `key` matching a line, as the text it matched. A line is tried as printed, then with its
 *  spaces removed (a text layer that letter-spaces a heading still matches), then with a character the text layer
 *  could not decode tried as each Latin ligature it may stand for; the line is still given as read. */
export function matchIn(j: Jurisdiction, key: string, line: string, ligatures = true): string | null {
  const s = String(line);
  const ps = patterns(j, key);
  for (const p of ps) {
    const m = p.re.exec(s);
    if (m) return m[0].trim();
  }
  const squeezed = s.replace(/\s+/g, "");
  for (const p of ps) {
    let re: RegExp;
    try {
      re = new RegExp(p.re.source.replace(/\\s[+*]?|\s+/g, ""), p.re.flags);
    } catch {
      continue;
    }
    if (re.test(squeezed)) return s.trim();
  }
  if (ligatures && UNDECODED.test(s))
    for (const lig of LIGATURES) if (matchIn(j, key, s.replace(UNDECODED_ALL, lig), false)) return s.trim();
  return null;
}

/** The jurisdiction's budget header words, in the profile's order. */
export function headerWords(j: Jurisdiction): { column: BudgetColumn; re: RegExp }[] {
  const out: { column: BudgetColumn; re: RegExp }[] = [];
  for (const e of vocabulary(j, KEYS.HEADERS)) {
    const column = COLUMNS.find((c) => c === e.column);
    const re = column ? compile(e.pattern, null, "i") : null;
    if (column && re) out.push({ column, re });
  }
  return out;
}

// A classification's kind for each code column. A department is an organizational unit, and a profile holds its code
// forms under `organisation`.
const KIND_OF: Partial<Record<BudgetColumn, string>> = {
  fund: "fund",
  org: "organisation",
  program: "program",
  project: "project",
  account: "account",
  department_code: "organisation",
};

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The code forms of the jurisdiction's classification schemes for one column: each scheme's forms, and each code it
 *  lists as a form of exactly that code. */
export function codeForms(
  j: Jurisdiction,
  column: BudgetColumn,
): { scheme: string | null; re: RegExp; label: string }[] {
  const kind = KIND_OF[column];
  const schemes = j?.view?.classification_schemes;
  const out: { scheme: string | null; re: RegExp; label: string }[] = [];
  if (!kind || !Array.isArray(schemes)) return out;
  for (const s of schemes) {
    if (!isObj(s) || s.kind !== kind) continue;
    const scheme = typeof s.scheme === "string" ? s.scheme : null;
    for (const f of Array.isArray(s.forms) ? s.forms : []) {
      const re = compile(f, (src) => `^(?:${src})$`);
      if (re && isObj(f) && typeof f.re === "string") out.push({ scheme, re, label: f.re });
    }
    for (const c of Array.isArray(s.codes) ? s.codes : [])
      if (isObj(c) && typeof c.code === "string" && c.code)
        out.push({ scheme, re: new RegExp(`^${escape(c.code)}$`), label: `code ${c.code}` });
  }
  return out;
}
