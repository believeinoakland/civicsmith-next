// Figures as printed, and the kinds of line a financial page is made of. Nothing here parses a figure's value, applies
// a scale, signs it or totals it: a figure is the token exactly as the text layer gave it. What this decides is only
// where a figure is: which tokens of a line are figures, which its label, and which lines are chart labels rather
// than table rows. Every shape is a print convention of financial tables in English with the dollar (a dollar sign
// before or after, parentheses, a leading minus, a dash for nil, a percent sign, a comma between thousands), measured
// on annual financial reports from two typesetting systems and a rendered budget page.

const NUM = String.raw`(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+`;
// One figure token, after a `$`, `%` or parenthesis split off by a space has been rejoined. A dash alone, with or
// without a dollar sign, is a printed nil and counts as a cell.
const FIGURE = new RegExp(
  String.raw`^(?:-?\$?-?(?:${NUM})%?\$?%?|-?\$?\(\$?-?(?:${NUM})%?\)\$?%?|\$?[—–-]\$?|\(\s*[—–-]\s*\))$`,
);
// A bare year: a statistical schedule's row label, or a column header.
const YEAR = /^(?:19|20)\d\d$/;
// A chart label: a label paired with an amount and a parenthesized share, printed above a rendered page's table.
const CHART_LABEL = /^(.*?)\s*(-?\$\s?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*\((\d+(?:\.\d+)?\s?%)\)\s*$/;
// A date as a heading prints it: its year is no figure of a table.
const DATED = /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?$/i;

export const isFigure = (tok: string): boolean => FIGURE.test(tok);
export const isYear = (tok: string): boolean => YEAR.test(tok);

/** A line's tokens, rejoining what a text layer split off a figure, with the space it printed kept. */
export function tokens(line: string): string[] {
  const raw = String(line).trim().split(/\s+/).filter(Boolean);
  const out: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    const t = raw[i] ?? "";
    const next = raw[i + 1];
    if ((t === "$" || t === "-$") && next !== undefined && (isFigure(t + next) || /^[—–-]$/.test(next))) {
      out.push(`${t} ${next}`);
      i++;
      continue;
    }
    const prev = out[out.length - 1];
    if (t === "%" && prev !== undefined && isFigure(`${prev.replace(/ /g, "")}%`)) {
      out[out.length - 1] = `${prev} %`;
      continue;
    }
    out.push(t);
  }
  return out;
}

const figureToken = (t: string): boolean => isFigure(t.replace(/ /g, ""));

export type LineKind = "blank" | "chart" | "text" | "row" | "figures" | "years";
export interface Classified {
  readonly kind: LineKind;
  readonly label: string;
  readonly cells: readonly string[];
  readonly dated?: boolean;
}

/** One line classified: all figures, a label then figures, a chart label, years alone, or text. Only trailing figures
 *  are cells; a figure inside a label stays in the label. */
export function classify(line: string): Classified {
  const s = String(line).trim();
  if (!s) return { kind: "blank", label: "", cells: [] };
  const chart = CHART_LABEL.exec(s);
  if (chart) return { kind: "chart", label: (chart[1] ?? "").trim(), cells: [] };
  const toks = tokens(s);
  let k = toks.length;
  while (k > 0 && figureToken(toks[k - 1] ?? "")) k--;
  const cells = toks.slice(k);
  if (!cells.length) return { kind: "text", label: s, cells: [] };
  if (k === 0) {
    if (cells.length >= 3 && isYear(cells[0] ?? "") && !isYear(cells[1] ?? ""))
      return { kind: "row", label: cells[0] ?? "", cells: cells.slice(1) };
    if (cells.every(isYear)) return { kind: "years", label: "", cells };
    return { kind: "figures", label: "", cells };
  }
  const label = toks.slice(0, k).join(" ");
  if (cells.length === 1 && isYear(cells[0] ?? "") && DATED.test(label))
    return { kind: "text", label: s, cells: [], dated: true };
  return { kind: "row", label, cells };
}

const CONNECTOR = /(?:,|-|&|\b(?:of|and|or|for|the|to|in|from|by|on|with|at|net|less|plus|a|an))\s*$/i;

/** Whether `label` is the first part of a label wrapped onto `next`: unbalanced parentheses, a connecting last word,
 *  a next line opening in lower case, or a long label left without figures over a row whose own label is a word or
 *  two. */
export function wraps(label: string, next: string, nextIsRow = false): boolean {
  const open = (label.match(/\(/g) ?? []).length;
  const close = (label.match(/\)/g) ?? []).length;
  if (open > close || CONNECTOR.test(label)) return true;
  if (/^[a-z(]/.test(next.trim())) return true;
  const words = label.trim().split(/\s+/);
  return (
    nextIsRow &&
    words.length >= 4 &&
    !/:$/.test(label.trim()) &&
    label !== label.toUpperCase() &&
    next.trim().split(/\s+/).length <= 2
  );
}

/** A total or subtotal row, by its label. */
export const TOTAL = /\b(?:sub-?)?totals?\b/i;

const SCALE = /\b(in\s+(?:thousands|millions|billions)(?:\s+of\s+dollars)?|in\s+\$?\s?(?:000s|000's))\b/i;
/** The scale a heading states, as written, or null. */
export const scaleIn = (line: string): string | null => SCALE.exec(String(line))?.[1] ?? null;

/** A table caption a budget book prints ("Table 1:", "Schedule 3", "Exhibit A"). */
export const CAPTION = /^(?:table|schedule|exhibit)\s+[A-Z0-9][\w.-]*\s*[:.\-–—]?/i;

/** A sentence of eight words or more: it ends a table region. */
export function isSentence(line: string): boolean {
  const s = String(line).trim();
  return /[.!?]["”’)]?$/.test(s) && s.split(/\s+/).length >= 8;
}

/** A line of prose: a sentence, or a long line most of whose words are in lower case. */
export function isProse(line: string): boolean {
  const s = String(line).trim();
  const words = s.split(/\s+/);
  if (words.length < 8) return false;
  if (isSentence(s)) return true;
  return words.filter((w) => /^[a-z]/.test(w)).length / words.length >= 0.5;
}
