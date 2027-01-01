// Setting money against an obligation: the money facts of what a prohibition or a threshold reaches, each compared
// with each money fact its terms cite, as a labeled computed fact. A question, never a violation and never "overpaid".
import { type Figure, relate } from "@civicsmith/found-calc";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { EntityId } from "@civicsmith/substrate-entities";
import { type AccountingPeriod, factOf, factsOfParty, factsWent, type MoneyFact } from "@civicsmith/substrate-money";
import type { SetAgainst } from "../contract.ts";
import { parseSetAgainst } from "./declare.ts";
import { forceReader } from "./force.ts";
import { fieldsOf, seenHeld } from "./held.ts";
import { oneEach } from "./matched.ts";
import { factDate } from "./occurrences.ts";
import { accept, refuse } from "./outcome.ts";
import { dateTime, dayBand, idText, isObject, keysAre, LIST_MAX, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** An accounting period from outside: a date-time with a fiscal label or none, as money reads one; or its code. */
function periodFrom(value: unknown): AccountingPeriod | null | "arguments_malformed" | "date_malformed" {
  if (value === null) return null;
  if (!isObject(value) || !keysAre(value, ["period", "fiscal"])) return "arguments_malformed";
  const period = dateTime(value.period);
  if (period === "shape") return "arguments_malformed";
  if (period === "date") return "date_malformed";
  const fiscal = value.fiscal;
  if (fiscal === null) return { period, fiscal: null };
  if (!isObject(fiscal) || !keysAre(fiscal, ["label", "body"]) || typeof fiscal.label !== "string")
    return "arguments_malformed";
  if (fiscal.body !== null && idText(fiscal.body) === null) return "arguments_malformed";
  return { period, fiscal: { label: fiscal.label, body: fiscal.body as EntityId | null } };
}

/** How the fact's figure stands to the term's, as `found/calc` relates two figures: undetermined where they cannot be
 *  related, or where the amount of either, or of the figure it was read from, wasn't found in the words cited for it. */
// canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
// canon:8ghvb1 — Undetermined is a first-class answer
function comparison(fact: MoneyFact, term: MoneyFact | null): SetAgainst["comparison"] {
  if (term === null || [fact, term].some(({ inText, beneath }) => (inText ?? beneath)?.amount === false))
    return "undetermined";
  const related = relate(fact.figure as unknown as Figure, term.figure as unknown as Figure);
  return related === "lower" || related === "equal" || related === "higher" ? related : "undetermined";
}

/** Takes an obligation and an accounting period (or `null`), and answers the money facts of what it reaches in that
 *  period, each set against each term it cites, with the entities whose facts could not all be read. One dated while the
 *  source is known not to have been in force is set against none: no rule or commitment stood then. By a day that wasn't
 *  found in the words cited for it that isn't known. */
// canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
// canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
export async function setAgainstRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  {
    readonly items: readonly SetAgainst[];
    readonly unread: readonly EntityId[];
    readonly removed: readonly RemovedNote[];
  },
  "arguments_malformed" | "obligation_unknown" | "not_set_against" | "date_malformed"
> {
  const args = parseSetAgainst(given);
  if (!args.ok) return args;
  const period = periodFrom(args.value.period);
  if (typeof period === "string") return refuse(period);
  const held = seenHeld(state, ctx, args.value.obligation);
  if (held === null) return refuse("obligation_unknown");
  const fields = fieldsOf(held);
  const terms = fields.performance.moneyFacts;
  if (fields.modality === "power" || terms.length === 0 || fields.performance.reaches.length === 0)
    return refuse("not_set_against");
  const termFacts = terms.map((id) => {
    const read = factOf(state.money, ctx, id);
    return { id, fact: read.ok ? read.value : null };
  });
  const force = forceReader(state, ctx, fields);
  const isOut = (fact: MoneyFact): boolean => {
    const { when, isDayUnfound } = factDate(state, ctx, fact.id);
    return when !== null && !isDayUnfound && force(dayBand(when)).holds === "no";
  };
  const items: SetAgainst[] = [];
  const unread: EntityId[] = [];
  for (const entity of fields.performance.reaches) {
    const facts = factsOfParty(state.money, ctx, entity, "either", period, LIST_MAX);
    if (!facts.ok || facts.value.more) unread.push(entity);
    if (!facts.ok) continue;
    for (const fact of facts.value.facts) {
      if ((terms as readonly string[]).includes(text(fact.id)) || isOut(fact)) continue;
      for (const term of termFacts)
        items.push({ entity, fact: fact.id, term: term.id, comparison: comparison(fact, term.fact) });
    }
  }
  // canon:tnxf4b — The removal of cited material is never silent
  const removed = oneEach(fields.performance.reaches.flatMap((party) => factsWent(state.money, ctx, { party })));
  return accept({ items, unread, removed });
}
