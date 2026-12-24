// How much a part of a consequence is, as exact decimals from least to most, and what adds up with what. No amount is
// computed here but a sum.
import { addDecimals, compareDecimals, decimalText, parseDecimal } from "@civicsmith/found-calc";
import type { Value } from "@civicsmith/substrate-analysis";
import type * as C from "../contract.ts";
import { accept, type Judged, refuse } from "./outcome.ts";

export type Amount = { readonly least: string; readonly most: string };
type Figure = Extract<Value, { readonly figure: unknown }>["figure"];

/** The longest an amount is typed, in characters. One a calculation gives, or that is added up, may be longer. */
const DIGITS_MAX = 60;

const decimal = (text: string) => {
  const read = parseDecimal(text);
  if (read === null) throw new TypeError("determinations: a figure held is no decimal");
  return read;
};
/** An assessed amount as it is given, or a refusal of one that is no exact decimal or runs backward. */
export function judgeAmount(least: string, most: string): Judged<Amount, C.AmountMalformed> {
  const [from, to] = [least, most].map((text) => (text.length > DIGITS_MAX ? null : parseDecimal(text)));
  if (from == null || to == null || compareDecimals(from, to) > 0) return refuse("amount_malformed");
  return accept({ least: decimalText(from), most: decimalText(to) });
}
export const isZero = ({ least, most }: Amount): boolean =>
  [least, most].every((text) => compareDecimals(decimal(text), decimal("0")) === 0);
export const added = (one: Amount, other: Amount): Amount => ({
  least: decimalText(addDecimals(decimal(one.least), decimal(other.least))),
  most: decimalText(addDecimals(decimal(one.most), decimal(other.most))),
});

/** Whether a figure states the measure's own unit. Money and time are always stated in one; of what is counted a
 *  figure may state none. */
// canon:34yx72 — A consequence states who or what was affected, the measure and the period
function isIn(measure: { readonly in: string } & object, each: string | null, figure: Figure): boolean {
  const { currency, unit } = figure;
  if ("currency" in measure) return currency === measure.currency && unit === undefined;
  if (currency !== undefined) return false;
  if ("unit" in measure) return unit === measure.unit;
  return unit === undefined || unit === (measure.in === "people" ? "people" : each);
}
/** The amount a computed value gives in a measure: `null` for one that is undetermined, and `"other"` for one in
 *  another unit, or that is no amount. */
export function amountIn(
  measure: { readonly in: string } & object,
  each: string | null,
  value: Value,
): Amount | null | "other" {
  if ("undetermined" in value) return null;
  if ("comparison" in value) return "other";
  if ("rows" in value)
    return "currency" in measure || "unit" in measure
      ? "other"
      : { least: String(value.rows), most: String(value.rows) };
  const { figure } = value;
  if (!isIn(measure, each, figure)) return "other";
  if ("low" in figure) return { least: figure.low, most: figure.high };
  const text = figure.sign === "-" ? `-${figure.value}` : figure.value;
  return { least: text, most: text };
}
