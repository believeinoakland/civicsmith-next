// Whether what is said to have met a duty has happened by an instant. What met it counts once it surely has: until then
// the duty stands as without it, and once it is overdue and that can't be told, it isn't known whether it was met.
import { bounds, type DateTime } from "@civicsmith/found-civil-time";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { AsJson } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFact } from "@civicsmith/substrate-money";
import type { Match, MeasuredEvidence, ObligationFields } from "../contract.ts";
import { dayOf, factDate, matchDate } from "./occurrences.ts";
import { dayBand } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";

/** Whether something had happened by an instant: it had (`yes`), its first moment was still to come (`no`), or that can't
 *  be told (`unsure`); or what was recorded of the event that says so was withdrawn, so that it can't (`withdrawn`); or an
 *  amount that it was said to be paid by was found not to be in the passage that it comes from (`unfound`). */
export type Came = "yes" | "no" | "unsure" | "withdrawn" | "unfound";

/** Whether something dated had happened by the instant: a day once it is that local day, a time of day once it comes, and
 *  what may have been on any of several days once the last of these is here. What has no day that says so is left to be
 *  told undated, and doesn't wait. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
// canon:vvsgb4 — An occurrence is dated from an event's own date, never from when the team captured a document
function cameBy(
  state: ObligationsState,
  when: AsJson<DateTime> | null,
  asOf: string,
): Exclude<Came, "withdrawn" | "unfound"> {
  const span = when === null ? null : bounds(when);
  if (when === null || span === null || "refused" in span) return "yes";
  if (when.precision !== "day" && when.precision !== "edtf")
    return span.earliest !== null && Date.parse(span.earliest) > Date.parse(asOf) ? "no" : "yes";
  const { earliest, latest } = dayBand(when);
  const today = dayOf(state, asOf);
  if (earliest !== null && earliest > today) return "no";
  return earliest === null || latest === null || latest <= today ? "yes" : "unsure";
}

/** The same of what an event dates: one said to be still to come, by a day that the passage cited for it was found not to
 *  give, may have been, since a member said that it met the duty. */
// canon:8ghvb1 — Undetermined is a first-class answer
function cameOn(
  state: ObligationsState,
  { when, isDayUnfound, isWithdrawn }: ReturnType<typeof matchDate>,
  asOf: string,
): Came {
  if (isWithdrawn === true) return "withdrawn";
  const came = cameBy(state, when, asOf);
  return came === "no" && isDayUnfound ? "unsure" : came;
}

/** Whether a money fact says that the money went: it stands, and is of what was paid or collected. What was proposed or
 *  adopted is a plan, and what was encumbered or incurred comes before it is paid. */
// canon:s1c80z — Every amount names its kind, phase or stage, basis, currency and period
// canon:dt0tv0 — Stage, of an actual amount
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
const isPaid = ({ withdrawn, phase, stage }: MoneyFact): boolean =>
  withdrawn === null && phase === "actual" && (stage === "paid" || stage === "collected");

/** Whether a payment's amount, or that of the figure that it was read from, was found not to be in its passage. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
function isAmountUnfound(state: ObligationsState, by: CallContext, { inText, source }: MoneyFact): boolean {
  if (inText?.amount === false) return true;
  const from = "fact" in source ? factOf(state.money, by, source.fact) : null;
  return from?.ok === true && isAmountUnfound(state, by, from.value);
}

/** Whether an obligation states an amount: it does by the money facts that it cites, and in no other way. */
// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
export const statesAmount = ({ performance }: ObligationFields): boolean => performance.moneyFacts.length > 0;

/** Whether what a match names had happened by the instant. A payment had only where every fact of it says that the money
 *  went; where one doesn't, that can't be told, whatever its day, since a member said that it was paid and the figure
 *  doesn't deny it. A fact dated by an event goes by that day; one dated by its accounting period alone, which says when it
 *  was booked, by the first of the period. One that may have happened, with an amount that wasn't found, is told as such
 *  (`unfound`), but where the duty states none (`isAmountAsked`). An exception waits for nothing. The facts may be read by
 *  another sight (`by`) than what dates them. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
// canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
// canon:8ghvb1 — Undetermined is a first-class answer
export function matchCame(
  state: ObligationsState,
  ctx: CallContext,
  match: Pick<Match, "event" | "payment">,
  asOf: string,
  { by = ctx, isAmountAsked = true }: { readonly by?: CallContext; readonly isAmountAsked?: boolean } = {},
): Came {
  if (match.event !== null) return cameOn(state, matchDate(state, ctx, match), asOf);
  const facts = match.payment ?? [];
  const figures = facts.map((id) => factOf(state.money, by, id)).flatMap((read) => (read.ok ? [read.value] : []));
  if (!figures.every(isPaid)) return "unsure";
  const each = facts.map((id): Came => {
    const read = factDate(state, ctx, id, by);
    const [came, { from }] = [cameOn(state, read, asOf), read];
    return from.length === 0 && came === "unsure" ? "yes" : came;
  });
  const came = (["no", "withdrawn", "unsure"] as const).find((one) => each.includes(one)) ?? "yes";
  if (came === "no" || came === "withdrawn" || !isAmountAsked) return came;
  return figures.some((figure) => isAmountUnfound(state, by, figure)) ? "unfound" : came;
}

/** The measured evidence as it bears on a duty at the instant: without what measures something still to come, so that it
 *  hides none that counts; and, of what measures days that are running, as not judged yet. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
export const evidenceAsOf = <E extends MeasuredEvidence>(
  state: ObligationsState,
  evidence: readonly E[],
  asOf: string,
): readonly E[] =>
  evidence.flatMap((one) => {
    const came = cameBy(state, one.when, asOf);
    return came === "no" ? [] : [came === "unsure" && one.meets === true ? { ...one, meets: null } : one];
  });
