// Which rows are wanted: a filter's one form, why one can't be answered, and whether a row meets it. Pure.

import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { CellRead } from "@civicsmith/found-register-files";
import { FILTER_LIMITS } from "@civicsmith/found-register-files";
import type { ColumnRole } from "@civicsmith/slice-register-list";
import type * as C from "../contract.ts";
import { accept, byText, coded, folded, refuse, said, sizeOf } from "./values.ts";

type Filter = C.RowFilter;
const FIELDS = ["names", "organizations", "identifiers", "amount", "days", "places", "entryKinds"] as const;
/** The name a field is told by. */
const NAMED = { entryKinds: "entry_kinds" } as Readonly<Record<string, string>>;
const namedAs = (field: string): string => NAMED[field] ?? field;

// ---- amounts ----

/** An amount's one form, as decimal text with no needless zeros, or `null` for what is none. */
export function decimalOf(written: string): string | null {
  const parts = /^(-)?0*(\d*)(?:\.(\d*?)0*)?$/.exec(written.trim());
  if (parts === null || !/\d/.test(written)) return null;
  const [, minus = "", whole = "", part = ""] = parts;
  const size = `${whole === "" ? "0" : whole}${part === "" ? "" : `.${part}`}`;
  return size === "0" ? "0" : `${minus}${size}`;
}
/** Which of two amounts is the larger, by their digits, so that none is rounded. */
export function byAmount(a: string, b: string): number {
  const digits = (amount: string): number => amount.split(".")[1]?.length ?? 0;
  const places = Math.max(digits(a), digits(b));
  const units = (amount: string): bigint => {
    const [whole = "0", part = ""] = amount.split(".");
    return BigInt(`${whole}${part.padEnd(places, "0")}`);
  };
  const [one, other] = [units(a), units(b)];
  return one < other ? -1 : one > other ? 1 : 0;
}

// ---- a filter's one form ----

const faulty = (field: string, ...facts: readonly ReturnType<typeof said>[]) =>
  refuse("filter_malformed", { facts: [coded("field", namedAs(field)), ...facts] });

/** Whether a register's column can answer a field. */
const ANSWERS: Readonly<Record<(typeof FIELDS)[number], (role: ColumnRole) => boolean>> = {
  names: ({ holds }) => holds === "name" || holds === "organization",
  organizations: ({ holds }) => holds === "organization",
  identifiers: ({ holds }) => holds === "identifier",
  amount: ({ holds }) => holds === "amount",
  days: ({ holds }) => holds === "day",
  places: ({ holds }) => holds === "place" || holds === "address",
  entryKinds: ({ holds }) => holds === "entry_kind",
};
type Identifier = NonNullable<Filter["identifiers"]>[number];
const isOf = (role: ColumnRole, { is, space }: Pick<Identifier, "is" | "space">): boolean =>
  role.holds === "identifier" && role.is === is && (space === null || role.space === space);

/** The filter in its one form, by which two are one; or why it can't be answered, by `roles`, those of the columns kept
 *  of the one register asked, `null` where several are. */
export function normalFilter(roles: readonly ColumnRole[] | null, filter: Filter) {
  const { entries, entryChars } = FILTER_LIMITS;
  const normal: Record<string, unknown> = {};
  for (const field of FIELDS) {
    const asked = filter[field];
    normal[field] = null;
    if (asked === null) continue;
    if (field === "amount" || field === "days") {
      const read = field === "amount" ? decimalOf : (day: string) => (isCalendarDate(day) ? day : null);
      const { from, to } = asked as NonNullable<Filter["amount"]>;
      if (from === null && to === null) continue;
      const bounds = [from, to].map((bound) => (bound === null ? null : read(bound)));
      const [first = null, last = null] = bounds;
      if ((from !== null && first === null) || (to !== null && last === null)) return faulty(field);
      const compared =
        first === null || last === null ? 0 : field === "amount" ? byAmount(first, last) : byText(first, last);
      if (compared > 0) return faulty(field);
      normal[field] = { from: first, to: last };
    } else {
      const list = asked as readonly (string | Identifier)[];
      if (list.length === 0) return faulty(field);
      if (list.length > entries) return faulty(field, said("size", list.length), said("bound", entries));
      const long = Math.max(...list.map((entry) => sizeOf(typeof entry === "string" ? entry : entry.value)));
      if (long > entryChars) return faulty(field, said("size", long), said("bound", entryChars));
      const texts = list.map((entry) =>
        typeof entry === "string"
          ? folded(entry)
          : JSON.stringify({ is: entry.is, space: entry.space, value: entry.value.trim() }),
      );
      const isFaulty = list.some((entry, at) =>
        typeof entry === "string"
          ? texts[at] === ""
          : !/\d/.test(entry.value) || (roles === null && entry.space === null),
      );
      if (isFaulty) return faulty(field);
      const once = [...new Set(texts)].sort(byText);
      normal[field] = field === "identifiers" ? once.map((entry) => JSON.parse(entry)) : once;
    }
    const isAnswered =
      roles === null ||
      (field === "identifiers"
        ? (normal[field] as readonly Identifier[]).every((one) => roles.some((role) => isOf(role, one)))
        : roles.some(ANSWERS[field]));
    if (!isAnswered) return refuse("filter_unanswerable", { facts: [coded("field", namedAs(field))] });
  }
  return accept(normal as unknown as Filter);
}
export const asksNothing = (filter: Filter): boolean => FIELDS.every((field) => filter[field] === null);

// ---- a row against a filter ----

/** A cell as a filter reads it. */
export type CellOf = { readonly role: ColumnRole; readonly written: string; readonly read: CellRead };

/** The names in a row, each with its words: the columns that are parts of one name together. */
export function namesIn(cells: readonly CellOf[], organizationsAlone: boolean): readonly string[] {
  const parts = new Map<string, string>();
  const whole: string[] = [];
  for (const { role, written } of cells) {
    if (role.holds === "organization") whole.push(written);
    else if (role.holds === "name" && !organizationsAlone) {
      if (role.part === null) whole.push(written);
      else parts.set(role.part.of, `${parts.get(role.part.of) ?? ""} ${written}`);
    }
  }
  return [...whole, ...parts.values()].map((name) => name.trim()).filter((name) => name !== "");
}

/** Whether a row meets a filter in its one form; `undetermined` where only an amount or a day in it that can't be read
 *  keeps that from being told. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function meets(filter: Filter, cells: readonly CellOf[]): boolean | "undetermined" {
  const hasName = (names: readonly string[], organizationsAlone: boolean): boolean => {
    const held = namesIn(cells, organizationsAlone).map((name) => new Set(folded(name).split(" ")));
    return names.some((name) => held.some((words) => name.split(" ").every((word) => words.has(word))));
  };
  const { names, organizations, identifiers, places, entryKinds } = filter;
  if (names !== null && !hasName(names, false)) return false;
  if (organizations !== null && !hasName(organizations, true)) return false;
  if (
    identifiers !== null &&
    !identifiers.some((one) => cells.some(({ role, written }) => isOf(role, one) && written.trim() === one.value))
  )
    return false;
  if (entryKinds !== null) {
    const kinds = cells.filter(({ role }) => role.holds === "entry_kind").map(({ written }) => folded(written));
    if (!entryKinds.some((kind) => kinds.includes(kind))) return false;
  }
  if (places !== null) {
    const held = cells
      .flatMap(({ role, written, read }) => {
        if (read !== null && "address" in read) {
          const { town, postalCode, neighborhood, district } = read.address;
          const areas = [neighborhood, district].map((area) => ("name" in area ? area.name : null));
          return [town, postalCode, ...areas];
        }
        return role.holds === "place" ? [written] : [];
      })
      .map((place) => folded(place ?? ""));
    if (!places.some((place) => held.some((one) => one.startsWith(place)))) return false;
  }
  let isTold = true;
  const within = (
    bounds: { readonly from: string | null; readonly to: string | null } | null,
    holds: "amount" | "day",
    order: (a: string, b: string) => number,
  ): boolean => {
    if (bounds === null) return true;
    const read = cells
      .filter(({ role }) => role.holds === holds)
      .map((cell) => cell.read as Record<string, string> | null);
    const isMet = read.some((one) => {
      const value = one?.[holds];
      if (value === undefined) return false;
      return (
        (bounds.from === null || order(value, bounds.from) >= 0) && (bounds.to === null || order(value, bounds.to) <= 0)
      );
    });
    if (isMet) return true;
    if (!read.some((one) => one !== null && "undetermined" in one)) return false;
    isTold = false;
    return true;
  };
  if (!within(filter.amount, "amount", byAmount) || !within(filter.days, "day", byText)) return false;
  return isTold ? true : "undetermined";
}
