// A figure as the record holds it, written out: a value or a range, with its unit and its currency.

/** A figure as an answer carries it: one, or the two ends of a range. */
type FigureHeld = {
  readonly value?: string;
  readonly low?: string;
  readonly high?: string;
  readonly sign?: string;
  readonly unit?: string;
  readonly currency?: string;
  readonly precision?: string;
  readonly lowPrecision?: string;
  readonly highPrecision?: string;
  readonly approximate?: boolean;
  readonly asRead?: string;
};

/** Digits with their thousands apart. They stay text, since a figure is exact and a number of the browser's isn't. */
const grouped = (digits: string): string => {
  const [whole = "", part] = digits.split(".");
  const apart = whole.replace(/\B(?=(\d{3})+$)/g, ",");
  return part === undefined ? apart : `${apart}.${part}`;
};

/** What stands before an amount in a currency: its own sign, as "£" or "CA$", and its letters where it has none. */
function currencyMark(currency: string): string {
  try {
    const parts = new Intl.NumberFormat("en", { style: "currency", currency }).formatToParts(0);
    const mark = parts.find(({ type }) => type === "currency")?.value ?? currency;
    return /\p{L}$/u.test(mark) ? `${mark} ` : mark;
  } catch {
    return `${currency} `;
  }
}

/** A figure in full, with its sign, its currency or its unit: never rounded here. One that its source rounded, or gave as
 *  about so much, has "≈" before it. Of the currency alone the sign is the browser's: its digits stay as the record holds
 *  them. A range's two ends carry their own signs, and each was rounded or not by itself. */
// canon:y0t5qf — Every amount states its precision: exact, rounded, approximate or a range
export function figureText(held: FigureHeld): string {
  const {
    value,
    low = "",
    high = "",
    sign,
    unit,
    currency,
    precision,
    lowPrecision,
    highPrecision,
    approximate,
  } = held;
  const mark = currency === undefined ? "" : currencyMark(currency);
  const amount = (digits: string): string =>
    digits.startsWith("-") ? `−${mark}${grouped(digits.slice(1))}` : `${mark}${grouped(digits)}`;
  const about = (isAbout: boolean): string => (isAbout ? "≈ " : "");
  const end = (digits: string, known: string | undefined): string =>
    `${about(known === "rounded" && approximate !== true)}${amount(digits)}`;
  const amounts =
    value === undefined
      ? `${end(low, lowPrecision)} – ${end(high, highPrecision)}`
      : `${sign === "-" ? "−" : ""}${amount(value)}`;
  const isAbout = approximate === true || precision === "approximate" || precision === "rounded";
  return `${about(isAbout)}${amounts}${unit === "percent" ? "%" : unit === undefined ? "" : ` ${unit}`}`;
}
