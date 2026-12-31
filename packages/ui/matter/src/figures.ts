// A figure as the record holds it, written out: a value or a range, with its unit and its currency.

/** A figure as an answer carries it: one, or the two ends of a range. */
type FigureHeld = {
  readonly value?: string;
  readonly low?: string;
  readonly high?: string;
  readonly sign?: string;
  readonly unit?: string;
  readonly currency?: string;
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

/** A figure in full, with its sign, its currency or its unit: never rounded here. Of the currency alone the sign is the
 *  browser's: its digits stay as the record holds them. */
export function figureText(held: FigureHeld): string {
  const { value, low = "", high = "", sign, unit, currency } = held;
  const mark = currency === undefined ? "" : currencyMark(currency);
  const amount = (digits: string): string => `${mark}${grouped(digits)}`;
  const amounts =
    value === undefined ? `${amount(low)} – ${amount(high)}` : `${sign === "-" ? "−" : ""}${amount(value)}`;
  return `${amounts}${unit === "percent" ? "%" : unit === undefined ? "" : ` ${unit}`}`;
}
