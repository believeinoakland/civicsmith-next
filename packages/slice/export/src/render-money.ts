// What the renderings of money share: a figure as its digits, who paid and was paid, where a fact stands, and how
// settled its source says it is.
import type { FigureInText, MoneyFact, Party } from "@civicsmith/substrate-money";
import { datesOf, held, type Json, passageOf, type Source } from "./render-source.ts";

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
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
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

/** How settled a fact's source says its figure is. Undetermined says why. Any other says the source's words and the
 *  passage they stand in, which is left out where they stand in the fact's own row. Words holding a digit are withheld,
 *  since they may be a street address or a phone number, and nobody judged those of a whole table's standing; and those
 *  of a text kept inside the team come without their passage where the copy isn't made in a member's own session. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function standingOf(source: Source, { id, standing: told }: MoneyFact) {
  if (told.standing === "undetermined")
    return { standing: told.standing, why: told.why, words: null, passage: null } as const;
  const isWithheld = told.words === null || /\p{Nd}/u.test(told.words);
  if (isWithheld) source.withhold(id, "standing_in_words");
  const passage = told.passage === null ? null : passageOf(told.passage);
  return { standing: told.standing, why: null, words: isWithheld ? null : told.words, passage };
}

const foundAs = (has: boolean | null) => (has === null ? "undetermined" : has ? "yes" : "no");
/** Whether the words cited for a fact have its amount, and its year or day; nothing of one that cites no passage. What is
 *  `no` there is its recorder's word, and not its source's. `beneathOf` tells it of the figure that one read from another
 *  rests on in the end, which says nothing of that one's own, and nothing where there is none or that one cites no words. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export const inTextOf = ({ inText }: { readonly inText?: FigureInText }) =>
  inText === undefined ? null : { amount: foundAs(inText.amount), period: foundAs(inText.period) };

export const beneathOf = ({ beneath }: Pick<MoneyFact, "beneath">) =>
  beneath === undefined ? null : inTextOf({ inText: beneath });

/** A fact as an item states it beside its standard's fields: every axis, the figure as held, how settled it
 *  is, and its sides. */
// canon:s1c80z — Every amount names its kind, phase or stage, basis, currency and period
export function factTold(
  source: Source,
  fact: MoneyFact,
  payer: Side | null,
  payee: Side | null,
  concerns: readonly string[],
): Json {
  const { asRead: _, ...figure } = fact.figure;
  const { period, fiscal } = fact.period;
  return held({
    figure,
    inText: inTextOf(fact),
    beneath: beneathOf(fact),
    standing: held(standingOf(source, fact)),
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
