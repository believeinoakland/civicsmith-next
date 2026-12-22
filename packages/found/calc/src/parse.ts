// Reading a figure as printed. A figure is held exactly, as digits: `$4.2 million` is `4200000`, never a float of it.
import type { Figure, FigureFault, FigureInvalid, RangeFigure, SingleFigure } from "../contract.ts";
import { compareDecimals, decimalText, negDecimal, parseDecimal } from "./decimal.ts";

const figureInvalid = (fault: FigureFault): FigureInvalid => ({ ok: false, code: "figure_invalid", fault });

const SCALES: { readonly [word: string]: number } = {
  thousand: 3,
  thousands: 3,
  k: 3,
  million: 6,
  millions: 6,
  m: 6,
  mm: 6,
  mn: 6,
  billion: 9,
  billions: 9,
  bn: 9,
  b: 9,
  trillion: 12,
  trillions: 12,
  tn: 12,
};
const SIGNS: { readonly [mark: string]: string } = { $: "USD", "€": "EUR", "£": "GBP", "¥": "JPY" };
const QUALIFIER = /^(?:(?:about|approximately|approx\.|nearly|over)\s+|~\s*)/i;
const FIGURE =
  /^(-|\()?\s*(?:([$€£¥])|([A-Z]{3})\s)?\s*(-|\()?\s*([1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)\s*([A-Za-z]+)?\s*(%)?\s*(?:([$€£¥])|([A-Z]{3}))?\s*(\))?$/;
const CODE = /^[A-Z]{3}$/;
// The codes of ISO 4217 a figure's currency may be (its list of current codes, the funds and metals with them; the
// test code XTS and "no currency" XXX left out): three capital letters that are none of these are a word, not a
// currency.
const ISO_4217: ReadonlySet<string> = new Set(
  [
    "AED AFN ALL AMD ANG AOA ARS AUD AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BOB BOV BRL BSD BTN BWP BYN BZD CAD CDF CHE",
    "CHF CHW CLF CLP CNY COP COU CRC CUC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GNF GTQ",
    "GYD HKD HNL HTG HUF IDR ILS INR IQD IRR ISK JMD JOD JPY KES KGS KHR KMF KPW KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD",
    "MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MXV MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG",
    "QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SLL SOS SRD SSP STN SVC SYP SZL THB TJS TMT TND TOP TRY TTD TWD",
    "TZS UAH UGX USD USN UYI UYU UYW UZS VED VES VND VUV WST XAF XAG XAU XBA XBB XBC XBD XCD XCG XDR XOF XPD XPF XPT XSU",
    "XUA YER ZAR ZMW ZWG ZWL",
  ]
    .join(" ")
    .split(/\s+/),
);
const isCurrency = (w: string | undefined): boolean => w !== undefined && ISO_4217.has(w);

// Every kind of space as one space, and every dash as a minus.
const fold = (s: string) =>
  s
    .replace(/[\u00a0\u2007\u202f\s]+/g, " ")
    .replace(/[\u2212\u2013\u2014]/g, "-")
    .trim();

const hasScale = (w: string) => Object.hasOwn(SCALES, w.toLowerCase());

interface Part {
  neg: boolean;
  digits: string;
  word: string | undefined;
  exp: number;
  currency: string | undefined;
  percent: boolean;
}

// One figure, with no qualifier and no range.
function single(t: string): Part | FigureFault {
  const m = FIGURE.exec(t);
  if (!m) return "not_a_figure";
  const [, lead, signBefore, codeBefore, minus, digits = "", word0, pct, signAfter, codeAfter0, close] = m;
  if ((lead === "(" || minus === "(") !== (close === ")")) return "parenthesis_unbalanced";
  if (lead && minus) return "two_signs";
  let word = word0;
  let codeAfter = codeAfter0;
  // A three-letter code after the digits is a currency, unless it is a scale word or no currency's code.
  if (word && CODE.test(word) && isCurrency(word) && !hasScale(word) && !codeAfter && !pct) {
    codeAfter = word;
    word = undefined;
  }
  // A code before the digits, or after a scale word, names a currency or the text is not a figure.
  if ((codeBefore && !isCurrency(codeBefore)) || (codeAfter && !isCurrency(codeAfter))) return "not_a_figure";
  let exp = 0;
  if (word) {
    if (!hasScale(word)) return "scale_word_unknown";
    exp = SCALES[word.toLowerCase()] as number;
  }
  const marks = [signBefore && SIGNS[signBefore], codeBefore, signAfter && SIGNS[signAfter], codeAfter].filter(
    (x): x is string => Boolean(x),
  );
  if (marks.length > 1) return "two_currencies";
  if (marks.length && pct) return "currency_and_percent";
  return {
    neg: Boolean(lead || minus),
    digits: digits.replace(/,/g, ""),
    word,
    exp,
    currency: marks[0],
    percent: Boolean(pct),
  };
}

// Digits scaled by ten to `exp`, exactly, as an unsigned decimal string; and whether the scale outran the printed
// places, which makes the figure rounded.
function scaled(digits: string, exp: number): { value: string; rounded: boolean } {
  const [i0 = "", f = ""] = digits.split(".");
  const i = i0 || "0";
  const out = exp >= f.length ? i + f + "0".repeat(exp - f.length) : `${i}${f.slice(0, exp)}.${f.slice(exp)}`;
  return { value: out.replace(/^0+(?=\d)/, ""), rounded: exp > 0 && f.length < exp };
}

function figureOf(p: Part, asRead: string, approximate: boolean): SingleFigure {
  const { value, rounded } = scaled(p.digits, p.exp);
  const zero = /^[0.]+$/.test(value);
  return {
    value,
    sign: p.neg && !zero ? "-" : "+",
    precision: approximate ? "approximate" : rounded ? "rounded" : "exact",
    ...(p.percent && { unit: "percent" }),
    ...(p.currency !== undefined && { currency: p.currency }),
    asRead,
  };
}

// A figure as read, with the printed unit of each of its parts (one, or a range's two bounds) as a power of ten.
interface Read {
  readonly figure: Figure;
  readonly units: readonly number[];
}

// A part's printed unit as a power of ten: "4.2 million" is printed to 10^5, "20 million" to 10^6, "1.50" to 10^-2.
const unitOf = (p: Part) => p.exp - (p.digits.split(".")[1] ?? "").length;

// Whether a part's whole digits as printed already reach ten to `exp`: "3,250,000" reaches a million.
const reaches = (p: Part, exp: number) => (p.digits.split(".")[0] as string).replace(/^0+/, "").length > exp;

// Two figures joined by a dash or "to": a scale word, currency or percent stated on one side only is read on both,
// and each bound is then read by itself. A bound whose digits already reach the other's scale states its own
// magnitude ("2 million to 3,250,000") and is read as printed, never scaled twice.
function rangeOf(left: Part, right: Part, asRead: string, approximate: boolean): Read | FigureFault {
  const l = { ...left };
  const r = { ...right };
  if (!l.word && r.word && !reaches(l, r.exp)) {
    l.word = r.word;
    l.exp = r.exp;
  }
  if (!r.word && l.word && !reaches(r, l.exp)) {
    r.word = l.word;
    r.exp = l.exp;
  }
  if (l.currency && r.currency && l.currency !== r.currency) return "range_currencies_differ";
  const currency = l.currency || r.currency;
  if (l.percent !== r.percent && currency) return "range_mixes_percent";
  const percent = l.percent || r.percent;
  const signed = (p: Part) => {
    const d = parseDecimal(scaled(p.digits, p.exp).value);
    if (!d) return null;
    return p.neg ? negDecimal(d) : d;
  };
  const lo = signed(l);
  const hi = signed(r);
  if (!lo || !hi) return "not_a_figure";
  if (compareDecimals(lo, hi) > 0) return "range_inverted";
  // Each bound keeps its own precision: one whose scale word outran its printed places is rounded.
  const rounded = (p: Part) => scaled(p.digits, p.exp).rounded;
  const figure: RangeFigure = {
    low: decimalText(lo),
    high: decimalText(hi),
    sign: lo.n < 0n ? "-" : "+",
    precision: "range",
    ...(rounded(l) && { lowPrecision: "rounded" as const }),
    ...(rounded(r) && { highPrecision: "rounded" as const }),
    ...(approximate && { approximate: true }),
    ...(percent && { unit: "percent" }),
    ...(currency && { currency }),
    asRead,
  };
  return { figure, units: [unitOf(l), unitOf(r)] };
}

function splitRange(t: string): [Part, Part] | null {
  const to = t.split(/\s+to\s+/i);
  const tries: [string, string][] = [];
  if (to.length === 2) tries.push(to as [string, string]);
  for (let i = 1; i < t.length - 1; i++) if (t[i] === "-") tries.push([t.slice(0, i), t.slice(i + 1)]);
  for (const [a, b] of tries) {
    const l = single(a.trim());
    const r = single(b.trim());
    if (typeof l !== "string" && typeof r !== "string") return [l, r];
  }
  return null;
}

function read(text: string): Read | FigureFault {
  let t = fold(text);
  if (!t) return "empty";
  const q = QUALIFIER.exec(t);
  if (q) t = t.slice(q[0].length).trim();
  const one = single(t);
  if (typeof one !== "string") return { figure: figureOf(one, text, q !== null), units: [unitOf(one)] };
  const pair = splitRange(t);
  if (!pair) return one;
  return rangeOf(pair[0], pair[1], text, q !== null);
}

// canon:tgmwsy — A figure is kept as read, with an explicit sign, its unit, its currency and its precision
export function parseFigure(text: string): ({ readonly ok: true } & Figure) | FigureInvalid {
  if (typeof text !== "string") return figureInvalid("not_a_figure");
  const r = read(text);
  return typeof r === "string" ? figureInvalid(r) : { ok: true, ...r.figure };
}

/** The printed unit, as a power of ten, of a figure's value or of each of a range's bounds, read again from the text
 *  it was read from: `null` when it carries none, or the text does not read as the same figure (one made or changed
 *  by hand). */
export function printedUnits(f: Figure): readonly number[] | null {
  if (typeof f.asRead !== "string") return null;
  const r = read(f.asRead);
  if (typeof r === "string") return null;
  const g = r.figure;
  const same =
    g.precision === "range" && f.precision === "range"
      ? g.low === f.low && g.high === f.high && g.lowPrecision === f.lowPrecision && g.highPrecision === f.highPrecision
      : g.precision !== "range" &&
        f.precision !== "range" &&
        g.value === f.value &&
        g.sign === f.sign &&
        g.precision === f.precision;
  return same ? r.units : null;
}
