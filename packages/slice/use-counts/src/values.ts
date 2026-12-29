// The values of a column: their order, and the keys by which two of them are one.
import type { SharedValue } from "../contract.ts";

const keyOf = (is: SharedValue): string => ("value" in is ? `=${is.value}` : is.none);
/** Whether a document states the value of this key. */
const isStated = (key: string): boolean => key.startsWith("=");
/** By their text, by its code units and never by a language's rules, which differ by machine; those that no document
 *  states come last. */
// canon:xw0xb7 — Groups in a measure of what offices did stand in no order of merit
function byText(one: { readonly is: SharedValue }, other: { readonly is: SharedValue }): number {
  const [a, b] = [keyOf(one.is), keyOf(other.is)];
  return a === b ? 0 : a < b ? -1 : 1;
}

export { byText, isStated, keyOf };
