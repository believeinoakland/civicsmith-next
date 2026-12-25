// The shapes read from outside (a member's text, a whole number) and from a row. Pure: nothing here reads storage.

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** A member's text, trimmed, or `null` where it is blank or longer than the limit. */
export function memberText(value: string, max: number): string | null {
  const trimmed = value.trim();
  return trimmed.length === 0 || trimmed.length > max ? null : trimmed;
}

/** A whole number from outside within the bounds given, or `null`. */
export const wholeIn = (value: unknown, low: number, high: number): number | null =>
  typeof value === "number" && Number.isInteger(value) && value >= low && value <= high ? value : null;

/** Text from a row. */
export const text = (value: unknown): string => String(value);
/** JSON from a row. */
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
