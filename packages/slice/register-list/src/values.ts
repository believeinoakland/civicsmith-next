// Makers of the shared result shapes, and readers of values from outside. Pure.
import {
  type Accepted,
  canonicalJson,
  frontMatterCarries,
  type JsonValue,
  type Outcome,
  parseId,
  type Refused,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { type PackageName, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { NAMED_REGISTER_ID } from "./ids.ts";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`register-list: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
export const packageNamed = (words: string): PackageName =>
  must(parsePackageName(`@civicsmith/${words}`), "a package's name");

// ---- what a refusal tells ----

export const said = (name: string, value: string | number): RefusalFact => ({ name, value });
export const coded = (name: string, code: string, owner?: PackageName): RefusalFact =>
  owner === undefined ? { name, code } : { name, code, owner };

// ---- texts ----

export const digestOf = (value: unknown): string => sha256(canonicalJson(value as JsonValue));
export const sizeOf = (text: string): number => [...text].length;
/** Whether a text shows something, and can be held on one line and read back as sent. */
export const isLine = (text: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(text) && frontMatterCarries(text);
/** The one form two headings are compared in: `found/register-files` tells a file's without a byte-order mark, outer
 *  blanks or quotation marks, and one a member writes is freed of them here. */
export const headingForm = (heading: string): string =>
  heading
    .replace(/^[\s\uFEFF"]+|[\s"]+$/gu, "")
    .normalize("NFC")
    .toLowerCase();
export const isNamed = (register: string): boolean => parseId(NAMED_REGISTER_ID, register).ok;
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

// ---- the shape of arguments ----

export type Check = (value: unknown) => boolean;
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const oneOf =
  (...words: readonly unknown[]): Check =>
  (value) =>
    words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const listOf =
  (check: Check, least = 0): Check =>
  (value) =>
    Array.isArray(value) && value.length >= least && value.every(check);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** An object that holds exactly the fields named. */
export const shape =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
export const parser =
  <A>(fields: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    shape(fields)(input) ? accept(input as A) : refuse("arguments_malformed");

const role = either(
  shape({ holds: oneOf("organization", "address", "entry_kind", "words") }),
  shape({ holds: oneOf("place"), is: oneOf("town", "region", "postal_code", null) }),
  shape({
    holds: oneOf("name"),
    part: orNull(shape({ of: text, is: oneOf("title", "given", "middle", "family", "suffix") })),
  }),
  shape({ holds: oneOf("day"), order: oneOf("year_month_day", "month_day_year", "day_month_year", null) }),
  shape({
    holds: oneOf("identifier"),
    is: oneOf("filer", "license", "docket", "registration", "other"),
    space: orNull(text),
  }),
  shape({ holds: oneOf("amount"), currency: (value) => typeof value === "string" && /^[A-Z]{3}$/.test(value) }),
  shape({ holds: oneOf("amendment"), says: oneOf("number", "of") }),
);
export const form = either(
  shape({
    as: oneOf("delimited"),
    encoding: oneOf("utf-8", "utf-16", "windows-1252", null),
    delimiter: oneOf("comma", "tab", "pipe", "semicolon"),
    headings: either(
      shape({ stand: oneOf("first_row") }),
      shape({ stand: oneOf("at_address"), address: text }),
      shape({ stand: oneOf("given"), headings: listOf(text, 1) }),
    ),
  }),
  shape({
    as: oneOf("spreadsheet"),
    sheet: text,
    headingsRow: (value) => Number.isSafeInteger(value) && Number(value) >= 1,
  }),
  shape({ as: oneOf("json_rows") }),
);
export const KINDS: readonly C.RegisterKind[] = [
  "campaign_finance",
  "economic_interests",
  "lobbyists",
  "licenses",
  "company_officers",
  "other",
];
export const stated = shape({
  kind: oneOf(...KINDS),
  name: text,
  source: text,
  address: text,
  access: oneOf("open", "account", "fee"),
  useLimit: orNull(shape({ law: text, words: text })),
  read: orNull(
    shape({
      files: listOf(shape({ name: text, address: orNull(text), inside: orNull(text) }), 1),
      form,
      columns: listOf(shape({ heading: text, role })),
      key: listOf(text),
    }),
  ),
});
