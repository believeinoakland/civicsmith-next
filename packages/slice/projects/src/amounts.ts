// What an instance comes to: the standing facts that concern it, of those the call may see, as `summable` of
// `substrate/money-sums` counts them. Which facts count is judged there alone; here they are only added.
import { addDecimals, compareDecimals, type Decimal, decimalText, parseDecimal } from "@civicsmith/found-calc";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import type { Instance } from "@civicsmith/substrate-calendar";
import { factsWent, type MoneyFact, type MoneyFactId, moneyOf, standingFactsOn } from "@civicsmith/substrate-money";
import { summable } from "@civicsmith/substrate-money-sums";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

type AmountRead = NonNullable<C.InstanceRead["amount"]>;
/** What an instance comes to; whether that lies within the bounds, `null` where it can't be told; and every fact that
 *  this was read from, those among it that count for nothing or left it untold. */
export type AmountJudged = {
  /** What the call is told went of what it is judged by: a fact of whose instance it is, or of an item placed in it, how
   *  settled a source says one is, and which state one figure. */
  readonly removed: readonly RemovedNote[];
  readonly amount: AmountRead;
  readonly fits: boolean | null;
  readonly from: readonly MoneyFactId[];
};

/** The days that stand for a period left open at one end, since a sum is asked for over a period of two: the first and
 *  the last that a day given can be, so that no day lies beyond them. */
const [EARLIEST, LATEST] = ["0000-01-01", "9999-12-31"];
/** What is chosen for the sum: the days the need gives, over which a member asked for it; and no state of any figure,
 *  so that one held in several of different amounts leaves the instance undetermined. */
// canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
const chosenFor = ({ from, to }: C.AmountWanted) =>
  from === null && to === null
    ? null
    : ({
        states: null,
        facts: [],
        resolution: { by: "asked", over: { unit: "named", start: from ?? EARLIEST, end: to ?? LATEST } },
      } as const);

/** A figure that is one amount, signed; `null` for a range, which is none. */
const valueOf = ({ figure }: MoneyFact): Decimal | null =>
  "value" in figure ? parseDecimal(`${figure.sign === "-" ? "-" : ""}${figure.value}`) : null;
/** Whether a fact is of the currency, the kind and the phase of which an amount is wanted. */
export const isCountedFor = ({ currency, kind, phase }: C.AmountWanted, fact: MoneyFact): boolean =>
  fact.figure.currency === currency &&
  (kind === null || fact.kind === kind) &&
  (phase === null || fact.phase === phase);
/** Takes the call whose sight holds, an instance as it sees it and the amount wanted, and returns what the instance
 *  comes to; `isNoted` says whether what went of it is told on. One of which no fact is held comes to nothing that can be told, not to zero. */
// canon:tnxf4b — The removal of cited material is never silent
export async function amountRead(
  state: State,
  ctx: CallContext,
  instance: Instance,
  wanted: C.AmountWanted,
  isNoted: boolean,
): Promise<AmountJudged> {
  const { removed: told, ...judged } = await amountJudged(state, ctx, instance, wanted);
  // The scheduler's own reading is kept, and a note is told to one call alone.
  // Where no file ever gave way there is none.
  if (!isNoted || ctx.class === "scheduler" || bundlesGaveWay(state.given.record, ctx).size === 0)
    return { ...judged, removed: [] };
  // What went is told of all the facts whatever is asked for, so none is asked for: none is then judged or put in order.
  const asked = { entity: instance.entity, period: null, kinds: [], phases: null, withdrawn: false, after: null };
  const held = await state.ask(ctx, moneyOf, { ...asked, limit: 1 });
  const concerning = instance.stages.flatMap(({ placed }) => placed);
  const placed = factsWent(state.given.money, ctx, { concerning });
  return { ...judged, removed: oneEach([...told, ...(held.ok ? held.value.removed : []), ...placed]) };
}
/** Each letter once, with the last day told of it. */
export function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}
/** Whether the words cited for a figure, or for the one that it was read from, were found not to have its amount, or not
 *  its year or day. */
const isNotFound = ({ inText, beneath }: MoneyFact, what: "amount" | "period"): boolean =>
  (inText ?? beneath)?.[what] === false;
const isUnfound = (fact: MoneyFact): boolean => isNotFound(fact, "amount") || isNotFound(fact, "period");
/** Why a sum leaves a figure out by its period. */
const BY_PERIOD: ReadonlySet<string> = new Set(["period_crosses_edge", "period_coarser", "period_outside"]);

async function amountJudged(
  state: State,
  ctx: CallContext,
  { entity, stages }: Instance,
  wanted: C.AmountWanted,
): Promise<AmountJudged> {
  const { money } = state.given;
  const concerning = [entity, ...stages.flatMap(({ placed }) => placed)];
  const facts = standingFactsOn(money, ctx, { concerning, phase: null, stage: null }).facts.filter((fact) =>
    isCountedFor(wanted, fact),
  );
  const from = facts.map(({ id }) => id);
  type Untold = Extract<AmountRead, { readonly total: null }>;
  let removed: readonly RemovedNote[] = [];
  const untold = (why: Untold["why"], apart: Untold["apart"] = null): AmountJudged => ({
    ...{ amount: { total: null, why, apart }, fits: null, from, removed },
  });
  if (facts.length === 0) return untold("not_addable");
  const asked = { facts: from, chosen: chosenFor(wanted) };
  const answer = await state.ask(ctx, summable, asked);
  if (!answer.ok && answer.code === "facts_over") return untold("too_many");
  const sum = must(answer, "whether facts may be summed");
  removed = sum.removed;
  if (sum.summable === "undetermined")
    return untold(sum.periodUndetermined.length > 0 ? "period_undetermined" : "not_addable");
  // canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
  if (!sum.summable) {
    const { differs, overlapping, suggested } = sum;
    return untold("not_addable", { differs, overlapping, suggested });
  }
  // One left out by a year or a day that its own words don't have may belong to the sum all the same.
  // canon:8ghvb1 — Undetermined is a first-class answer
  const byPeriod = new Set(sum.leftOut.flatMap(({ fact, why }) => (BY_PERIOD.has(why) ? [fact] : [])));
  if (facts.some((fact) => byPeriod.has(fact.id) && isNotFound(fact, "period"))) return untold("period_undetermined");
  if (sum.counted.length === 0) return untold("not_addable");
  const counted = facts.filter(({ id }) => sum.counted.includes(id)).map(valueOf);
  let total: Decimal | null = parseDecimal("0");
  for (const value of counted) total = total === null || value === null ? null : addDecimals(total, value);
  if (total === null || counted.length < sum.counted.length) return untold("not_addable");
  const [min, max] = [wanted.min, wanted.max].map((bound) => (bound === null ? null : parseDecimal(bound)));
  const amount = { total: decimalText(total), from: sum.counted };
  // canon:8ghvb1 — Undetermined is a first-class answer
  const unfound = facts.filter((fact) => sum.counted.includes(fact.id) && isUnfound(fact)).map(({ id }) => id);
  if (unfound.length > 0) return { amount: { ...amount, unfound }, fits: null, from, removed };
  const fits = (!min || compareDecimals(total, min) >= 0) && (!max || compareDecimals(total, max) <= 0);
  return { amount, fits, from, removed };
}
