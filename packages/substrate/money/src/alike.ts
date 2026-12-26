// Whether two facts are alike, by the contract's rule: whether nothing that both state tells them apart as readings of one
// amount. What a source leaves open tells nothing apart.
import { comparePeriods, type Jurisdiction, localDay } from "@civicsmith/found-civil-time";
import { recognize } from "@civicsmith/found-id-spaces";
import type { Row } from "@civicsmith/kernel-store";
import type { AccountingPeriod, Party } from "../contract.ts";
import { spanOf } from "./period.ts";
import { json, text } from "./shapes.ts";
import type { MoneyState } from "./state.ts";

/** What two facts may differ in, by the code the edge has its words for. */
export type Axis =
  | "kind"
  | "phase"
  | "stage"
  | "basis"
  | "currency"
  | "period"
  | "debt_part"
  | "balance_class"
  | "payer"
  | "payee"
  | "adjusts";

type Stated = Extract<Party, { readonly stated: true }>;
type Fiscal = NonNullable<AccountingPeriod["fiscal"]>;
type Placed = NonNullable<AccountingPeriod["period"]>;

/** Words but for their case, spacing and punctuation. */
export const folded = (words: string): string =>
  words
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{P}]+/gu, "");

/** Whether both hold a value and the two differ. */
const differ = (a: unknown, b: unknown): boolean => a !== null && b !== null && a !== b;

/** The four-digit numbers of a fiscal label: it names a year that begins in one of them or in the year before one, as
 *  the body names its years by their end or their start. */
const numbersIn = (label: string): readonly number[] => [...label.matchAll(/\d{4}/g)].map(([year]) => Number(year));
const beginsIn = (label: string): readonly number[] => numbersIn(label).flatMap((year) => [year - 1, year]);

/** Whether two fiscal labels can't name one period: of one body, or of none, they are written alike with other numbers;
 *  or no year that the one may name begins in a year that the other's may. */
function labelsApart(a: Fiscal, b: Fiscal): boolean {
  const [one, other] = [folded(a.label), folded(b.label)];
  if (a.body === b.body && one !== other && one.replace(/\d/g, "#") === other.replace(/\d/g, "#")) return true;
  const years = new Set(beginsIn(a.label));
  return !beginsIn(b.label).some((year) => years.has(year));
}

/** The last day of the year that begins on a day (`YYYY-MM-DD`). */
const yearFrom = (first: string): string => {
  const [year = 0, month = 1, day = 1] = first.split("-").map(Number);
  return new Date(Date.UTC(year + 1, month - 1, day - 1)).toISOString().slice(0, 10);
};

/** Whether a fiscal label whose year isn't read may name a period: one that is a year, and begins where the label's may;
 *  or, of a period whose own bounds aren't settled, one that such a year may hold. */
// canon:8ghvb1 — Undetermined is a first-class answer
function mayName(label: string, period: Placed): boolean {
  const itself = comparePeriods(period, period);
  const settled = !("refused" in itself) && itself.same === "yes";
  const start = spanOf(period)?.start ?? null;
  const first = settled && start !== null ? localDay(start, period.zone) : null;
  if (typeof first === "string") {
    if (!beginsIn(label).includes(Number(first.slice(0, 4)))) return false;
    const compared = comparePeriods(period, { start: first, end: yearFrom(first) });
    return "refused" in compared || compared.same !== "no";
  }
  return numbersIn(label).some((year) => {
    const compared = comparePeriods(period, { start: `${year - 1}-01-01`, end: `${year + 1}-12-30` });
    return "refused" in compared || compared.within !== "no";
  });
}

/** Whether two accounting periods can't be one. */
function periodsApart(a: AccountingPeriod, b: AccountingPeriod): boolean {
  if (a.period !== null && b.period !== null) {
    // Two days of one zone need no more than their dates, and facts by the thousand have such.
    if (a.period.precision === "day" && b.period.precision === "day" && a.period.zone === b.period.zone)
      return a.period.value !== b.period.value;
    const compared = comparePeriods(a.period, b.period);
    return !("refused" in compared) && compared.same === "no";
  }
  // One that isn't placed was held by its label.
  if (a.fiscal !== null && b.fiscal !== null && labelsApart(a.fiscal, b.fiscal)) return true;
  if (a.period !== null) return b.fiscal !== null && !mayName(b.fiscal.label, a.period);
  return b.period !== null && a.fiscal !== null && !mayName(a.fiscal.label, b.period);
}

/** The instants a period covers, as one text, or `null` where it isn't placed or its bounds aren't known exactly. */
function settledSpan(period: AccountingPeriod["period"]): string | null {
  if (period === null) return null;
  const itself = comparePeriods(period, period);
  const span = "refused" in itself || itself.same !== "yes" ? null : spanOf(period);
  return span === null ? null : `${span.start}/${span.end}`;
}

/** The words for a side that nothing else names, folded. */
const wordsOf = (party: Party): string | null =>
  party.stated &&
  party.entity === null &&
  party.fund === null &&
  party.account === null &&
  party.identifier === null &&
  party.asWritten !== null
    ? folded(party.asWritten) || null
    : null;

/** A fact's row with the parts of it that are held as JSON, read once. */
type Read = { readonly payer: Party; readonly payee: Party; readonly period: AccountingPeriod };

type Identified = { readonly form: string | null; readonly normal: string };

/** Facts set beside one another, each row with its period read afresh: what two of them were found to be is kept for as
 *  long as this is, which is one call. */
export class Alike {
  readonly #jurisdiction: Jurisdiction;
  readonly #isUntold: (row: Row) => boolean;
  readonly #read = new Map<string, Read>();
  readonly #periods = new Map<string, boolean>();
  readonly #identifiers = new Map<string, Identified>();
  /** The instants a period covers, by the period as it is held. */
  readonly #spans = new Map<string, string | null>();

  /** Of whom `isUntold` says so, the words and the identifier of a side are read as left open. */
  constructor(state: MoneyState, isUntold: (row: Row) => boolean = () => false) {
    this.#jurisdiction = state.jurisdiction();
    this.#isUntold = isUntold;
  }

  of(row: Row): Read {
    const id = text(row.id);
    const known = this.#read.get(id);
    if (known !== undefined) return known;
    const isUntold = this.#isUntold(row);
    const side = (party: Party): Party =>
      isUntold && party.stated ? { ...party, asWritten: null, identifier: null } : party;
    const read = {
      payer: side(json<Party>(row.payer)),
      payee: side(json<Party>(row.payee)),
      period: json<AccountingPeriod>(row.period),
    };
    this.#read.set(id, read);
    return read;
  }

  /** An identifier as its space reads it: the form it is written in, and its normal form there; or, where the space reads
   *  it in none, as written but for case, spacing and punctuation. */
  #identifier({ space, value }: NonNullable<Stated["identifier"]>): Identified {
    const key = JSON.stringify([space, value]);
    const known = this.#identifiers.get(key);
    if (known !== undefined) return known;
    const read = recognize(this.#jurisdiction, space as Parameters<typeof recognize>[1], value);
    const identified = read === null ? { form: null, normal: folded(value) } : { form: read.form, normal: read.normal };
    this.#identifiers.set(key, identified);
    return identified;
  }

  #sidesApart(a: Party, b: Party): boolean {
    if (!a.stated || !b.stated) return false;
    if (differ(a.entity, b.entity) || differ(a.fund, b.fund) || differ(a.account, b.account)) return true;
    if (a.identifier === null || b.identifier === null || a.identifier.space !== b.identifier.space) return false;
    // Two forms of one space may name the same thing, which only a crosswalk of the two could tell.
    const [one, other] = [this.#identifier(a.identifier), this.#identifier(b.identifier)];
    return one.form === other.form && one.normal !== other.normal;
  }

  #periodsApart(a: Row, b: Row): boolean {
    if (a.period === b.period) return false;
    const key = `${a.period}|${b.period}`;
    const known = this.#periods.get(key);
    if (known !== undefined) return known;
    const apart = periodsApart(this.of(a).period, this.of(b).period);
    this.#periods.set(key, apart);
    return apart;
  }

  *#differences(a: Row, b: Row, adjustOne: () => boolean): Iterable<Axis> {
    if (a.kind !== b.kind) yield "kind";
    if (a.phase !== b.phase) yield "phase";
    if (a.stage !== b.stage) yield "stage";
    if (a.basis !== b.basis && a.basis !== "undetermined" && b.basis !== "undetermined") yield "basis";
    if (a.currency !== b.currency) yield "currency";
    if (this.#periodsApart(a, b)) yield "period";
    if (differ(a.debt_part, b.debt_part)) yield "debt_part";
    if (differ(a.balance_class, b.balance_class)) yield "balance_class";
    if (this.#sidesApart(this.of(a).payer, this.of(b).payer)) yield "payer";
    if (this.#sidesApart(this.of(a).payee, this.of(b).payee)) yield "payee";
    if (a.adjusts !== b.adjusts && (a.adjusts === null || b.adjusts === null || !adjustOne())) yield "adjusts";
  }

  /** What two facts differ in, or the first of it alone where only whether they differ is asked. Whether what the two
   *  adjust is one figure is for the caller to say, and is asked only where each adjusts a fact, and not the same. */
  apart(a: Row, b: Row, adjustOne: () => boolean, first = false): readonly Axis[] {
    const found: Axis[] = [];
    for (const axis of this.#differences(a, b, adjustOne)) {
      found.push(axis);
      if (first) break;
    }
    return found;
  }

  /** Whether the words for a side tell two facts apart, where neither names it by an entity, a fund, an account or an
   *  identifier. */
  wordsApart(a: Row, b: Row): boolean {
    return (["payer", "payee"] as const).some((side) => differ(wordsOf(this.of(a)[side]), wordsOf(this.of(b)[side])));
  }

  /** What a fact states of the things that most often tell two facts of two documents apart, each as one key, or none
   *  where it leaves the thing open: the period, where its bounds are known; and of the payer and the payee the entity,
   *  and the words. Two facts with two keys of one of them are told apart by it, by `apart` or `wordsApart`. */
  keysOf(row: Row): readonly (readonly string[])[] {
    const { period, payer, payee } = this.of(row);
    const written = text(row.period);
    const known = this.#spans.get(written);
    const span = known === undefined ? settledSpan(period.period) : known;
    this.#spans.set(written, span);
    const sides = [payer, payee];
    return [span, ...sides.map((side) => (side.stated ? side.entity : null)), ...sides.map(wordsOf)].map((key) =>
      key === null ? [] : [key],
    );
  }
}
