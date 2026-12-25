// Which rows are wanted: a filter judged as it is given, and asked of a row. One reading of a row serves the arrival, the
// index and the search, so that they never disagree. Pure.
import { sha256 } from "@civicsmith/kernel-grammar";
import type { IdentifierIs } from "@civicsmith/slice-follow-readings";
import type { ColumnRole, FilterMalformed, FilterUnanswerable, RowFilter } from "../contract.ts";
import { amountIn, compareAmounts, dayIn, placeKey, wordsOf } from "./cells.ts";
import { type AreaBases, addressIn, placesOf } from "./keeping.ts";
import { FILTER_LIMITS } from "./values.ts";

export const NO_FILTER: RowFilter = Object.freeze({
  names: null,
  organizations: null,
  identifiers: null,
  amount: null,
  days: null,
  places: null,
  entryKinds: null,
});
export const isEverything = (filter: RowFilter): boolean => Object.values(filter).every((field) => field === null);

type Judged = { readonly code: FilterMalformed | FilterUnanswerable; readonly field: keyof RowFilter };

/** A filter's fault, or `null`. `alone` says that one register is asked, so that a number may name no space. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
export function filterFault(filter: RowFilter, alone: boolean): Judged | null {
  const { entries, entryChars } = FILTER_LIMITS;
  const bad = (field: keyof RowFilter): Judged => ({ code: "filter_malformed", field });
  const isEntry = (text: string) => text.trim() !== "" && text.length <= entryChars;
  const isList = (list: readonly unknown[]) => list.length > 0 && list.length <= entries;
  for (const field of ["names", "organizations", "places", "entryKinds"] as const) {
    const list = filter[field];
    if (list === null) continue;
    if (!isList(list) || !list.every(isEntry)) return bad(field);
    if ((field === "names" || field === "organizations") && !list.every((one) => wordsOf(one).length > 0))
      return bad(field);
  }
  const { identifiers, amount, days } = filter;
  if (
    identifiers !== null &&
    (!isList(identifiers) ||
      !identifiers.every(({ value, space }) => isEntry(value) && /\d/.test(value) && (alone || space !== null)))
  )
    return bad("identifiers");
  if (amount !== null) {
    const [from, to] = [amount.from, amount.to].map((one) => (one === null ? null : exactAmount(one)));
    if (from === undefined || to === undefined || (from === null && to === null)) return bad("amount");
    if (from !== null && to !== null && compareAmounts(from, to) > 0) return bad("amount");
  }
  if (days !== null) {
    const isDay = (day: string | null) => day === null || dayIn(day, "year_month_day") === day;
    if (!isDay(days.from) || !isDay(days.to) || (days.from === null && days.to === null)) return bad("days");
    if (days.from !== null && days.to !== null && days.from > days.to) return bad("days");
  }
  return null;
}

/** A bound as decimal text, `undefined` where it is none. */
const exactAmount = (text: string): string | undefined =>
  /^-?\d+(?:\.\d+)?$/.test(text) && text.length <= FILTER_LIMITS.entryChars ? (amountIn(text) ?? undefined) : undefined;

const HOLDS: Readonly<Record<keyof RowFilter, (role: ColumnRole) => boolean>> = {
  names: ({ holds }) => holds === "name" || holds === "organization",
  organizations: ({ holds }) => holds === "organization",
  identifiers: ({ holds }) => holds === "identifier",
  amount: ({ holds }) => holds === "amount",
  days: ({ holds }) => holds === "day",
  places: ({ holds }) => holds === "place" || holds === "address",
  entryKinds: ({ holds }) => holds === "entry_kind",
};

/** The first field a register's kept columns cannot answer, or `null`. A number asked in a kind or a space no column
 *  has cannot be answered either. */
// canon:wwwc20 — A "no" always says which kind it is
export function unanswerable(filter: RowFilter, roles: readonly ColumnRole[]): keyof RowFilter | null {
  for (const [field, holds] of Object.entries(HOLDS) as [keyof RowFilter, (role: ColumnRole) => boolean][])
    if (filter[field] !== null && !roles.some(holds)) return field;
  const isHeld = ({ is, space }: { readonly is: IdentifierIs; readonly space: string | null }) =>
    roles.some((role) => role.holds === "identifier" && role.is === is && (space === null || role.space === space));
  return filter.identifiers === null || filter.identifiers.some(isHeld) ? null : "identifiers";
}

/** What a row says, by the roles of its columns. Each name is one, though it stands in several columns. */
export type RowRead = {
  readonly names: readonly (readonly string[])[];
  readonly organizations: readonly (readonly string[])[];
  readonly numbers: readonly { readonly is: IdentifierIs; readonly space: string | null; readonly value: string }[];
  readonly amounts: readonly (string | null)[];
  readonly days: readonly (string | null)[];
  readonly places: readonly string[];
  readonly kinds: readonly string[];
};

/** Which columns are parts of one name, each name's columns in the order they stand. */
export function namesIn(roles: readonly ColumnRole[]): readonly (readonly number[])[] {
  const whole: number[][] = [];
  const parted = new Map<string, number[]>();
  for (const [n, role] of roles.entries()) {
    if (role.holds !== "name") continue;
    if (role.part === null) whole.push([n]);
    else {
      const of = parted.get(role.part.of) ?? [];
      parted.set(role.part.of, [...of, n]);
    }
  }
  return [...whole, ...parted.values()];
}

export class RowReader {
  readonly #roles: readonly ColumnRole[];
  readonly #names: readonly (readonly number[])[];
  readonly #bases: AreaBases;

  constructor(roles: readonly ColumnRole[], bases: AreaBases = {}) {
    this.#roles = roles;
    this.#names = namesIn(roles);
    this.#bases = bases;
  }

  read(cells: readonly string[]): RowRead {
    const places: string[] = [];
    const kinds: string[] = [];
    const numbers: { is: IdentifierIs; space: string | null; value: string }[] = [];
    const amounts: (string | null)[] = [];
    const days: (string | null)[] = [];
    const organizations: (readonly string[])[] = [];
    for (const [n, role] of this.#roles.entries()) {
      const cell = cells[n] ?? "";
      const text = cell.trim();
      if (text === "") continue;
      switch (role.holds) {
        case "organization":
          organizations.push(wordsOf(text));
          break;
        case "identifier":
          numbers.push({ is: role.is, space: role.space, value: text });
          break;
        case "amount":
          amounts.push(amountIn(text));
          break;
        case "day":
          days.push(dayIn(text, role.order));
          break;
        case "entry_kind":
          kinds.push(placeKey(text));
          break;
        case "place":
          places.push(placeKey(text));
          break;
      }
      // An address may have stood in a column of anything but figures.
      const kept = text.startsWith("[") ? addressIn(cell, this.#bases) : null;
      if (kept !== null) places.push(...placesOf(kept).map(placeKey));
    }
    const names = this.#names
      .map((columns) => wordsOf(columns.map((n) => cells[n] ?? "").join(" ")))
      .filter((words) => words.length > 0);
    return { names: [...names, ...organizations], organizations, numbers, amounts, days, places, kinds };
  }
}

/** Whether a row is wanted: `unread` where it meets everything but a bound on an amount or a day that cannot be
 *  read. */
export type Met = "yes" | "no" | "unread";

/** A filter ready to be asked of many rows. */
export class Wanted {
  readonly #filter: RowFilter;
  readonly #names: readonly (readonly string[])[] | null;
  readonly #organizations: readonly (readonly string[])[] | null;
  readonly #places: readonly string[] | null;
  readonly #kinds: ReadonlySet<string> | null;

  constructor(filter: RowFilter) {
    this.#filter = filter;
    this.#names = filter.names?.map(wordsOf) ?? null;
    this.#organizations = filter.organizations?.map(wordsOf) ?? null;
    this.#places = filter.places?.map(placeKey) ?? null;
    this.#kinds = filter.entryKinds === null ? null : new Set(filter.entryKinds.map(placeKey));
  }

  meets(row: RowRead): Met {
    const { identifiers, amount, days } = this.#filter;
    const stand = (asked: readonly (readonly string[])[], held: readonly (readonly string[])[]) =>
      asked.some((words) => held.some((name) => words.every((word) => name.includes(word))));
    if (this.#names !== null && !stand(this.#names, row.names)) return "no";
    if (this.#organizations !== null && !stand(this.#organizations, row.organizations)) return "no";
    if (
      identifiers !== null &&
      !identifiers.some(({ is, space, value }) =>
        row.numbers.some(
          (held) => held.is === is && (space === null || held.space === space) && held.value === value.trim(),
        ),
      )
    )
      return "no";
    if (this.#places !== null && !this.#places.some((asked) => row.places.some((held) => held.startsWith(asked))))
      return "no";
    const kinds = this.#kinds;
    if (kinds !== null && !row.kinds.some((kind) => kinds.has(kind))) return "no";
    let isUnread = false;
    if (amount !== null) {
      const { from, to } = amount;
      const met = within(row.amounts, (held) => {
        const over = from === null || compareAmounts(held, from) >= 0;
        return over && (to === null || compareAmounts(held, to) <= 0);
      });
      if (met === "no") return "no";
      isUnread ||= met === "unread";
    }
    if (days !== null) {
      const { from, to } = days;
      const met = within(row.days, (held) => (from === null || held >= from) && (to === null || held <= to));
      if (met === "no") return "no";
      isUnread ||= met === "unread";
    }
    return isUnread ? "unread" : "yes";
  }
}

/** Whether any of a row's figures is within the bounds; one that cannot be read may be, and so may a blank. */
// canon:8ghvb1 — Undetermined is a first-class answer
function within(held: readonly (string | null)[], isIn: (value: string) => boolean): Met {
  if (held.some((one) => one !== null && isIn(one))) return "yes";
  return held.length === 0 || held.includes(null) ? "unread" : "no";
}

/** A filter's words as they are compared, so that two filters that ask the same are one. */
export function filterKey(filter: RowFilter): string {
  const list = (values: readonly string[] | null) => (values === null ? null : [...new Set(values)].sort());
  return JSON.stringify([
    list(filter.names?.map((name) => [...wordsOf(name)].sort().join(" ")) ?? null),
    list(filter.organizations?.map((name) => [...wordsOf(name)].sort().join(" ")) ?? null),
    list(filter.identifiers?.map(({ is, space, value }) => JSON.stringify([is, space, value.trim()])) ?? null),
    filter.amount === null ? null : [filter.amount.from, filter.amount.to],
    filter.days === null ? null : [filter.days.from, filter.days.to],
    list(filter.places?.map(placeKey) ?? null),
    list(filter.entryKinds?.map(placeKey) ?? null),
  ]);
}
/** The same as a digest, which says nothing of what was asked. */
export const filterDigest = (key: string): string => sha256(key);
