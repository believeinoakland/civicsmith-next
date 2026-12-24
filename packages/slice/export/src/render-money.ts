// What the renderings of money share: a figure as its digits, who paid and was paid, and where a fact stands.
import type { MoneyFact, Party } from "@civicsmith/substrate-money";
import { datesOf, held, type Json, type Source } from "./render-source.ts";

/** The figure's digits with their sign, or `null` for a range, which is no one amount. */
// canon:qfmd7w — An amount is an exact decimal with a currency; no floating-point arithmetic on money
export function amountOf({ figure }: MoneyFact): string | null {
  if (figure.precision === "range") return null;
  return figure.sign === "-" ? `-${figure.value}` : figure.value;
}

type Side = { readonly entity: string | null; readonly fund: string | null; readonly account: string | null };

/** One side of a fact, by the entities it names. One held only in a document's words, or by an identifier alone, is
 *  withheld; one the source does not state is none. */
// canon:6cneqw — A party the source does not state reads "not stated in this source"
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function sideOf(source: Source, record: string, party: Party): Side | null {
  if (!party.stated) return null;
  if (party.entity === null && party.fund === null && party.account === null) {
    source.withhold(record, "party_in_words");
    return null;
  }
  const entity = source.refer(record, party.entity);
  return { entity, fund: source.refer(record, party.fund), account: source.refer(record, party.account) };
}

/** Who a side is in a standard with one field for it: the entity, else the fund. */
export const whoOf = (side: Side | null): string | null => side?.entity ?? side?.fund ?? null;

/** Whether money changed hands: an actual figure paid or collected, or one whose stage its source does not say. A sum
 *  planned, owed or held is no payment. */
export const isPaid = (fact: MoneyFact): boolean =>
  fact.phase === "actual" &&
  fact.kind !== "balance" &&
  (fact.stage === null || fact.stage === "paid" || fact.stage === "collected");

export const periodOf = (fact: MoneyFact) => datesOf(fact.period.period);

/** A fact as an item states it beside its standard's fields: every axis, the figure as held, and its sides. */
// canon:s1c80z — Every amount names its kind, phase or stage, basis, currency and period
export function factTold(fact: MoneyFact, payer: Side | null, payee: Side | null, concerns: readonly string[]): Json {
  const { asRead: _, ...figure } = fact.figure;
  const { period, fiscal } = fact.period;
  return held({
    figure,
    kind: fact.kind,
    phase: fact.phase,
    stage: fact.stage,
    basis: fact.basis,
    period,
    fiscalYear: fiscal?.label ?? null,
    debtPart: fact.debtPart,
    balanceClass: fact.balanceClass,
    adjusts: fact.adjusts,
    payer: payer === null ? null : held(payer),
    payee: payee === null ? null : held(payee),
    concerns,
  });
}
