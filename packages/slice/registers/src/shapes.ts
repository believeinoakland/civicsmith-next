// Values as they enter from outside: each reader checks types alone and answers the value with its own fields. What a
// value says is judged by the act. Pure.
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type {
  ColumnRole,
  ImportFor,
  ImportFrom,
  RegisterFile,
  RegisterForm,
  RegisterProposal,
  RegisterStated,
  RegisterWordsItem,
  RegisterWork,
  RowFilter,
} from "../contract.ts";
import { isObject } from "./values.ts";

type Loose = { readonly [key: string]: unknown };

export const IDENTIFIERS = ["filer", "license", "docket", "registration", "other"];
export const KINDS = ["campaign_finance", "economic_interests", "lobbyists", "licenses", "company_officers", "other"];
export const ACCESSES = ["open", "account", "fee"];
export const ORDERS = ["latest", "largest", "as_filed"];
export const WHICH = ["added", "changed", "gone", "not_found"];

/** Whether an object holds exactly the keys given. */
export function keysAre(value: Loose, keys: readonly string[]): boolean {
  const held = Object.keys(value);
  return held.length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

type Is = (value: unknown) => boolean;
const isText: Is = (value) => typeof value === "string";
const isNumber: Is = (value) => typeof value === "number" && Number.isFinite(value);
const orNull =
  (is: Is): Is =>
  (value) =>
    value === null || is(value);
const isOneOf =
  (words: readonly string[]): Is =>
  (value) =>
    typeof value === "string" && words.includes(value);
const isListOf =
  (is: Is): Is =>
  (value) =>
    Array.isArray(value) && value.every(is);
const isRecord =
  (fields: Readonly<Record<string, Is>>): Is =>
  (value) =>
    isObject(value) &&
    keysAre(value, Object.keys(fields)) &&
    Object.entries(fields).every(([key, is]) => is(value[key]));
const isEither =
  (...each: readonly Is[]): Is =>
  (value) =>
    each.some((is) => is(value));
const isWord = (word: string): Is => isOneOf([word]);

const as =
  <T>(is: Is) =>
  (value: unknown): T | null =>
    is(value) ? (value as T) : null;

// ---- filters ----

const bounds = isRecord({ from: orNull(isText), to: orNull(isText) });
const isFilter = isRecord({
  names: orNull(isListOf(isText)),
  organizations: orNull(isListOf(isText)),
  identifiers: orNull(isListOf(isRecord({ is: isOneOf(IDENTIFIERS), space: orNull(isText), value: isText }))),
  amount: orNull(bounds),
  days: orNull(bounds),
  places: orNull(isListOf(isText)),
  entryKinds: orNull(isListOf(isText)),
});
export const rowFilter = as<RowFilter>(isFilter);

// ---- registers ----

const holds = (...words: readonly string[]): Is => isOneOf(words);
const isRole = isEither(
  isRecord({ holds: holds("organization", "address", "entry_kind", "words") }),
  isRecord({ holds: isWord("place"), is: orNull(isOneOf(["town", "region", "postal_code"])) }),
  isRecord({
    holds: isWord("name"),
    part: orNull(isRecord({ of: isText, is: isOneOf(["title", "given", "middle", "family", "suffix"]) })),
  }),
  isRecord({ holds: isWord("day"), order: orNull(isOneOf(["year_month_day", "month_day_year", "day_month_year"])) }),
  isRecord({ holds: isWord("identifier"), is: isOneOf(IDENTIFIERS), space: orNull(isText) }),
  isRecord({ holds: isWord("amount"), currency: isText }),
);
export const columnRole = as<ColumnRole>(isRole);

const isForm = isEither(
  isRecord({
    as: isWord("delimited"),
    encoding: orNull(isOneOf(["utf-8", "utf-16", "windows-1252"])),
    delimiter: isOneOf(["comma", "tab", "pipe", "semicolon"]),
    headings: isEither(
      isRecord({ stand: isWord("first_row") }),
      isRecord({ stand: isWord("at_address"), address: isText }),
      isRecord({ stand: isWord("given"), headings: isListOf(isText) }),
    ),
  }),
  isRecord({ as: isWord("spreadsheet"), sheet: isText, headingsRow: isNumber }),
  isRecord({ as: isWord("json_rows") }),
);
export const registerForm = as<RegisterForm>(isForm);

const isFile = isRecord({ name: isText, address: orNull(isText), inside: orNull(isText) });
export const registerFile = as<RegisterFile>(isFile);
export const registerStated = as<RegisterStated>(
  isRecord({
    kind: isOneOf(KINDS),
    name: isText,
    source: isText,
    address: isText,
    access: isOneOf(ACCESSES),
    useLimit: orNull(isRecord({ law: isText, words: isText })),
    read: orNull(
      isRecord({
        files: (value) => isListOf(isFile)(value) && (value as readonly unknown[]).length > 0,
        form: isForm,
        columns: isListOf(isRecord({ heading: isText, role: isRole })),
        key: isListOf(isText),
      }),
    ),
  }),
);
export const fileLooked = as<{ readonly address: string } | { readonly document: string }>(
  isEither(isRecord({ address: isText }), isRecord({ document: isText })),
);

// ---- imports ----

export const importFrom = as<ImportFrom>(
  isEither(isRecord({ at: isWord("source") }), isRecord({ at: isWord("document"), document: isText })),
);
export const importFor = as<ImportFor>(isEither(isWord("team"), isRecord({ project: isText })));

// ---- the assisted part ----

const registers = orNull(isListOf(isText));
export const registerWork = as<RegisterWork>(
  isEither(
    isRecord({ want: isWord("search"), words: isText, registers }),
    isRecord({ want: isWord("matches"), registers, project: orNull(isText) }),
    isRecord({ want: isWord("watches"), project: isText }),
  ),
);
export const registerProposal = as<RegisterProposal>(
  isEither(
    isRecord({ why: isText, propose: isWord("search"), registers, filter: isFilter }),
    isRecord({ why: isText, propose: isWord("match"), row: isText, heading: isText, entity: isText }),
    isRecord({
      why: isText,
      propose: isWord("watch"),
      register: isText,
      is: isOneOf(IDENTIFIERS),
      value: isText,
      project: isText,
    }),
  ),
);

// ---- what is removed ----

export const wordsItem = as<RegisterWordsItem>(isEither(isRecord({ register: isText }), isRecord({ import: isText })));
/** A ground of one of the four forms, each with its own fields alone; whether an order or a demand is named in them is
 *  judged by the act. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expungeGround = as<ExpungeGround>(
  isEither(
    isRecord({ ground: holds("unlawful_to_hold", "confidential") }),
    isRecord({ ground: isWord("court_order"), order: isText }),
    isRecord({ ground: isWord("lawful_demand"), demandKind: isText, demand: isText }),
  ),
);
