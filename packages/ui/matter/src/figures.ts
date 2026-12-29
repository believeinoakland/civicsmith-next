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

/** A figure in full, with its sign, its currency or its unit: never rounded here. */
export function figureText(held: FigureHeld): string {
  const { value, low = "", high = "", sign, unit, currency } = held;
  const digits =
    value === undefined ? `${grouped(low)} – ${grouped(high)}` : `${sign === "-" ? "−" : ""}${grouped(value)}`;
  return `${digits}${unit === "percent" ? "%" : unit === undefined ? "" : ` ${unit}`}${currency === undefined ? "" : ` ${currency}`}`;
}
