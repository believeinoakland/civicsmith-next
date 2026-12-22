// What the financial readers take from the jurisdiction: titles, headings, fiscal-year forms, budget header words and
// classification code forms. A jurisdiction without a key reads as none, and the reader finds nothing for want of it.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import type { BudgetCode, BudgetColumn } from "../../contract.ts";
import { compile, isObj, type Obj, vocabulary } from "../shared.ts";
import { type FigureWords, figureWords } from "./figures.ts";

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

/** The jurisdiction's words for one reading, each key's patterns and each column's code forms compiled once, when
 *  first asked for, and held only as long as the reading: nothing outlives the call that made it. */
export class Words {
  private readonly j: Jurisdiction;
  private readonly keys = new Map<string, { re: RegExp; squeezed: RegExp | null }[]>();
  private readonly forms = new Map<BudgetColumn, Forms>();
  /** The language's and the jurisdiction's words a financial page's figures and lines are read by. */
  readonly figures: FigureWords;
  constructor(j: Jurisdiction) {
    this.j = j;
    this.figures = figureWords(j);
  }

  private patternsOf(key: string): { re: RegExp; squeezed: RegExp | null }[] {
    const held = this.keys.get(key);
    if (held) return held;
    const out = patterns(this.j, key).map((p) => {
      let squeezed: RegExp | null = null;
      try {
        squeezed = new RegExp(p.re.source.replace(/\\s[+*]?|\s+/g, ""), p.re.flags);
      } catch {
        squeezed = null;
      }
      return { re: p.re, squeezed };
    });
    this.keys.set(key, out);
    return out;
  }

  /** The first pattern of `key` matching a line, as the text it matched. A line is tried as printed, then with its
   *  spaces removed (a text layer that letter-spaces a heading still matches), then with a character the text layer
   *  could not decode tried as each Latin ligature it may stand for; the line is still given as read. */
  match(key: string, line: string, ligatures = true): string | null {
    const s = String(line);
    const ps = this.patternsOf(key);
    for (const p of ps) {
      const m = p.re.exec(s);
      if (m) return m[0].trim();
    }
    const squeezed = s.replace(/\s+/g, "");
    for (const p of ps) if (p.squeezed?.test(squeezed)) return s.trim();
    if (ligatures && UNDECODED.test(s))
      for (const lig of LIGATURES) if (this.match(key, s.replace(UNDECODED_ALL, lig), false)) return s.trim();
    return null;
  }

  /** One code as written, read by the jurisdiction's forms for its column: the first form, in the profile's order,
   *  that it has. A listed code is found by its text, never by a pattern compiled for it. */
  code(column: BudgetColumn, written: string): BudgetCode {
    let f = this.forms.get(column);
    if (!f) {
      f = codeForms(this.j, column);
      this.forms.set(column, f);
    }
    const t = written.trim();
    const listed = f.codes.get(t);
    const formed = f.patterns.find((x) => (listed === undefined || x.index < listed.index) && x.re.test(t));
    const hit = formed ?? listed;
    if (hit) return { asWritten: written, form: hit.label, scheme: hit.scheme };
    return { asWritten: written, form: null, why: f.count ? "no_form_matches" : "no_forms" };
  }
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

interface Form {
  readonly scheme: string | null;
  readonly label: string;
  readonly index: number;
}
interface Forms {
  readonly patterns: readonly (Form & { readonly re: RegExp })[];
  readonly codes: ReadonlyMap<string, Form>;
  readonly count: number;
}

/** The code forms of the jurisdiction's classification schemes for one column, in the profile's order: each scheme's
 *  forms, and each code it lists as a form of exactly that code, held by its text. */
function codeForms(j: Jurisdiction, column: BudgetColumn): Forms {
  const kind = KIND_OF[column];
  const schemes = j?.view?.classification_schemes;
  const patterns: (Form & { re: RegExp })[] = [];
  const codes = new Map<string, Form>();
  let index = 0;
  if (!kind || !Array.isArray(schemes)) return { patterns, codes, count: 0 };
  for (const s of schemes) {
    if (!isObj(s) || s.kind !== kind) continue;
    const scheme = typeof s.scheme === "string" ? s.scheme : null;
    for (const f of Array.isArray(s.forms) ? s.forms : []) {
      const re = compile(f, (src) => `^(?:${src})$`);
      if (re && isObj(f) && typeof f.re === "string") patterns.push({ scheme, re, label: f.re, index: index++ });
    }
    for (const c of Array.isArray(s.codes) ? s.codes : [])
      if (isObj(c) && typeof c.code === "string" && c.code) {
        const form = { scheme, label: `code ${c.code}`, index: index++ };
        if (!codes.has(c.code)) codes.set(c.code, form);
      }
  }
  return { patterns, codes, count: index };
}
