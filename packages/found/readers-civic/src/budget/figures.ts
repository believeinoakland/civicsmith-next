// Figures as printed, and the kinds of line a financial page is made of. Nothing here parses a figure's value, applies
// a scale, signs it or totals it: a figure is the token exactly as the text layer gave it. What this decides is only
// where a figure is: which tokens of a line are figures, which its label, and which lines are chart labels rather
// than table rows. Every shape is a print convention of financial tables (a currency sign before or after,
// parentheses, a leading minus, a dash for nil, a percent sign, a comma between thousands), measured on annual
// financial reports from two typesetting systems and a rendered budget page; the currency signs, the month names a
// dated heading prints, the words a wrapped label ends with, a total's word and a scale's are the jurisdiction's
// language's, and a table's caption is its own `financial_words`.
import type { Jurisdiction } from "@civicsmith/found-id-spaces";
import { languagePiece, usePiece } from "../shared.ts";

const NUM = String.raw`(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+`;
// A bare year: a statistical schedule's row label, or a column header.
const YEAR = /^(?:19|20)\d\d$/;
const never = /(?!)/;

/** The words a financial page is read by, taken from the jurisdiction once per reading. */
export interface FigureWords {
  /** One figure token, after a currency sign, `%` or parenthesis split off by a space has been rejoined. A dash alone,
   *  with or without a currency sign, is a printed nil and counts as a cell. */
  readonly figure: RegExp;
  /** A currency sign alone, or after a minus. */
  readonly sign: RegExp;
  /** A chart label: a label paired with an amount and a parenthesized share, printed above a rendered page's table. */
  readonly chartLabel: RegExp;
  /** A date as a heading prints it: its year is no figure of a table. */
  readonly dated: RegExp;
  /** A label ending in a word that connects it to the next line. */
  readonly connector: RegExp;
  /** A total or subtotal row, by its label. */
  readonly total: RegExp;
  /** The scale a heading states (group 1). */
  readonly scale: RegExp;
  /** A table caption a budget book prints ("Table 1:", "Schedule 3", "Exhibit A"). */
  readonly caption: RegExp;
}

/** The financial words of the jurisdiction: its language's and its own `financial_words`. */
export function figureWords(j: Jurisdiction): FigureWords {
  const C = languagePiece(j, "currency_signs");
  const month = `(?:${languagePiece(j, "months")}|${languagePiece(j, "month_abbreviations")})`;
  const caption = usePiece(j, "financial_words", "caption");
  return {
    figure: new RegExp(
      String.raw`^(?:-?${C}?-?(?:${NUM})%?${C}?%?|-?${C}?\(${C}?-?(?:${NUM})%?\)${C}?%?|${C}?[—–-]${C}?|\(\s*[—–-]\s*\))$`,
    ),
    sign: new RegExp(`^-?${C}$`),
    chartLabel: new RegExp(
      String.raw`^(.*?)\s*(-?${C}\s?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*\((\d+(?:\.\d+)?\s?%)\)\s*$`,
    ),
    dated: new RegExp(String.raw`\b${month}[a-z]*\.?\s+\d{1,2},?$`, "i"),
    connector: new RegExp(String.raw`(?:,|-|&|\b${languagePiece(j, "connectors")})\s*$`, "i"),
    total: new RegExp(String.raw`\b${languagePiece(j, "totals")}\b`, "i"),
    scale: new RegExp(String.raw`\b(${languagePiece(j, "scales")})\b`, "i"),
    caption: caption === "(?!)" ? never : new RegExp(`^${caption}`, "i"),
  };
}

export const isFigure = (fw: FigureWords, tok: string): boolean => fw.figure.test(tok);
export const isYear = (tok: string): boolean => YEAR.test(tok);

/** A line's tokens, rejoining what a text layer split off a figure, with the space it printed kept. */
export function tokens(fw: FigureWords, line: string): string[] {
  const raw = String(line).trim().split(/\s+/).filter(Boolean);
  const out: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    const t = raw[i] ?? "";
    const next = raw[i + 1];
    if (fw.sign.test(t) && next !== undefined && (isFigure(fw, t + next) || /^[—–-]$/.test(next))) {
      out.push(`${t} ${next}`);
      i++;
      continue;
    }
    const prev = out[out.length - 1];
    if (t === "%" && prev !== undefined && isFigure(fw, `${prev.replace(/ /g, "")}%`)) {
      out[out.length - 1] = `${prev} %`;
      continue;
    }
    out.push(t);
  }
  return out;
}

const figureToken = (fw: FigureWords, t: string): boolean => isFigure(fw, t.replace(/ /g, ""));

export type LineKind = "blank" | "chart" | "text" | "row" | "figures" | "years";
export interface Classified {
  readonly kind: LineKind;
  readonly label: string;
  readonly cells: readonly string[];
  readonly dated?: boolean;
}

/** One line classified: all figures, a label then figures, a chart label, years alone, or text. Only trailing figures
 *  are cells; a figure inside a label stays in the label. */
export function classify(fw: FigureWords, line: string): Classified {
  const s = String(line).trim();
  if (!s) return { kind: "blank", label: "", cells: [] };
  const chart = fw.chartLabel.exec(s);
  if (chart) return { kind: "chart", label: (chart[1] ?? "").trim(), cells: [] };
  const toks = tokens(fw, s);
  let k = toks.length;
  while (k > 0 && figureToken(fw, toks[k - 1] ?? "")) k--;
  const cells = toks.slice(k);
  if (!cells.length) return { kind: "text", label: s, cells: [] };
  if (k === 0) {
    if (cells.length >= 3 && isYear(cells[0] ?? "") && !isYear(cells[1] ?? ""))
      return { kind: "row", label: cells[0] ?? "", cells: cells.slice(1) };
    if (cells.every(isYear)) return { kind: "years", label: "", cells };
    return { kind: "figures", label: "", cells };
  }
  const label = toks.slice(0, k).join(" ");
  if (cells.length === 1 && isYear(cells[0] ?? "") && fw.dated.test(label))
    return { kind: "text", label: s, cells: [], dated: true };
  return { kind: "row", label, cells };
}

/** Whether `label` is the first part of a label wrapped onto `next`: unbalanced parentheses, a connecting last word,
 *  a next line opening in lower case, or a long label left without figures over a row whose own label is a word or
 *  two. */
export function wraps(fw: FigureWords, label: string, next: string, nextIsRow = false): boolean {
  const open = (label.match(/\(/g) ?? []).length;
  const close = (label.match(/\)/g) ?? []).length;
  if (open > close || fw.connector.test(label)) return true;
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

/** The scale a heading states, as written, or null. */
export const scaleIn = (fw: FigureWords, line: string): string | null => fw.scale.exec(String(line))?.[1] ?? null;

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
