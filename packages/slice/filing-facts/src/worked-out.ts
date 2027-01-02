// What the record worked out that a finding may rest on, as words that a sentence can be held to: a calculation, and one
// occurrence of a duty. The document of a published case states the same of each (`caseEvidence`); these are for a
// finding that no case has published yet.
import { type Id, instantAt } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import {
  type Calculation,
  type CalculationForCase,
  calculationForCase,
  occurrenceEvidence,
} from "@civicsmith/substrate-analysis";
import { whatItTells } from "@civicsmith/substrate-like-cases";
import { normOf } from "@civicsmith/substrate-norms";
import { type EvidenceAsk, type Occurrence, obligationOf, occurrenceAt } from "@civicsmith/substrate-obligations";
import { eventOf, isDayUnfound } from "@civicsmith/substrate-time";
import { dayOf, dueOf, isWithdrawn } from "./blanks.ts";
import type { Eyes } from "./sight.ts";

type Texts = readonly (string | null)[];
/** What something bears out a sentence by, and apart from that what a member wrote of it, which shows nothing that
 *  happened (`membersWords` of `Evidence`), what is only asked there among it by itself (`asked`). */
export type Borne = { readonly texts: Texts; readonly membersWords: Texts; readonly asked: Texts };
type Read<T> = { readonly ok: true; readonly value: T } | { readonly ok: false };
/** What a read gives a call. Of what it refuses the call and not the context that sees everything, something is
 *  withheld; what it refuses both holds nothing. */
function given<T>(eyes: Eyes, mine: Read<T>, whole: () => Read<T>): T | null {
  if (mine.ok) return mine.value;
  if (whole().ok) eyes.withheld = true;
  return null;
}

type Worked = Extract<Calculation["results"]["value"], { readonly figure: unknown }>["figure"];
/** A figure in its digits, with its unit and currency, and as its source printed it. */
function figureTold(figure: Worked): Texts {
  const digits =
    "low" in figure ? `${figure.low} to ${figure.high}` : `${figure.sign === "-" ? "-" : ""}${figure.value}`;
  const told = [digits, figure.unit, figure.currency].filter((one) => one !== undefined).join(" ");
  return [told, figure.asRead ?? null];
}
/** A day or a longer period as it is written, also one that runs from a day to another. */
const periodOf = (when: { readonly value: string } | null): string | null =>
  dayOf(when) ?? when?.value.replace("/", " to ") ?? null;

function calculationTold({ calculation, inputs, workbook }: CalculationForCase): Borne {
  const { question, terms, period, results } = calculation;
  const { value, denominator, apart, figures } = results;
  const counted = (n: number, what: string) => (n === 0 ? null : `${n} ${what}`);
  const texts = [
    ...[periodOf(period), periodOf(terms.measuresOn)],
    ...("figure" in value ? figureTold(value.figure) : []),
    ...("comparison" in value ? [value.comparison] : []),
    ...("rows" in value ? [`${value.rows} rows`] : []),
    ...(denominator === null ? [] : figureTold(denominator)),
    ...inputs.flatMap((one) => ("figure" in one ? figureTold(one.figure) : [])),
    ...(workbook?.results.cells.map((one) => one.value) ?? []),
    ...(figures ?? []).flatMap(({ count, span, standings, leftOut }) => [
      counted(count, "figures counted"),
      span === null ? null : `${span.from} to ${span.to}`,
      ...Object.entries(standings).map(([standing, n]) => counted(n, standing)),
      counted(leftOut.count, "left out"),
    ]),
    ...[counted(apart.undetermined, "rows set aside"), counted(apart.withdrawn, "withdrawn")],
  ];
  return { texts, membersWords: [terms.counts, terms.population, terms.definition], asked: [question] };
}
/** What a calculation says, and apart its question and its terms, which are what a member asked; `null` where the call
 *  may not see it whole; of one that goes by a frozen table of acts, or of which that can't be told, since nothing of it
 *  leaves the team yet; and of one that counts a figure that wasn't found as entered in the words cited for it, or is
 *  worked out by a norm's limit of which that can't be told (`countsUntoldLimit`), since what it comes to is no fact that the
 *  record shows. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:75fk2q — A figure over how a duty's occurrences stand stays inside the team
// canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
export function calculationTexts(eyes: Eyes, id: Id<"CALC">): Borne | null {
  if (!eyes.sees(id)) return null;
  const { analysis, likeCases, whole } = eyes.state.given;
  const read = (ctx: Eyes["ctx"]) => calculationForCase(analysis, ctx, id);
  const held = given(eyes, read(eyes.ctx), () => read(whole()));
  if (held === null || held.calculation.countsUnfound === true || countsUntoldLimit(eyes, held)) return null;
  const goesBy = whatItTells(likeCases, eyes.ctx, id);
  return !goesBy.ok || goesBy.value.ofActs ? null : calculationTold(held);
}

/** Whether a calculation is held to a norm's limit of which it can't be told whether the words cited for it have it, a member's
 *  reading of it or none: that limit is nobody's word but a member's. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
function isLimitUntold({ state, ctx }: Eyes, { threshold }: Pick<Calculation, "threshold">): boolean {
  if (threshold === null || !("norm" in threshold)) return false;
  const norm = normOf(state.given.norms, ctx, threshold.norm);
  return norm.ok && norm.value.targetInText === null;
}
/** The input by which a recipe reads the threshold that its calculation is held to; no other has that name. */
const THRESHOLD = "threshold";
/** Whether a calculation is worked out by such a limit, itself or through one that it takes as an input, and not only set
 *  beside it. */
function countsUntoldLimit(eyes: Eyes, held: CalculationForCase): boolean {
  const { analysis } = eyes.state.given;
  const under = new Set<string>();
  // The list goes on over what is added to it as it is gone through.
  const all = [held];
  for (const { calculation, inputs } of all) {
    if (inputs.some(({ name }) => name === THRESHOLD) && isLimitUntold(eyes, calculation)) return true;
    for (const { ref } of calculation.inputs) {
      if (!("calculation" in ref) || under.has(ref.calculation)) continue;
      under.add(ref.calculation);
      const beneath = calculationForCase(analysis, eyes.ctx, ref.calculation);
      // Of one made before what it read was kept it can't be told by what it was worked out.
      if (!beneath.ok) return true;
      all.push(beneath.value);
    }
  }
  return false;
}
/** Whether what a calculation comes to is worked out by such a limit, or the call can't read by what. */
export function isByUntoldLimit(eyes: Eyes, id: string): boolean {
  const held = calculationForCase(eyes.state.given.analysis, eyes.ctx, id);
  return !held.ok || countsUntoldLimit(eyes, held.value);
}
/** Whether the day on which an occurrence was met is known only by a calculation held to such a limit, or worked out by one,
 *  and by no event said to have met it that day. */
function isMetByUntoldLimit(eyes: Eyes, { met, match, evidence }: Pick<Occurrence, "met" | "match" | "evidence">) {
  if (met === null) return false;
  const event = match?.event ? eventOf(eyes.state.given.time, eyes.ctx, match.event) : null;
  if (event?.ok && event.value.when?.value === met.value) return false;
  const by = evidence.filter(({ current, meets, when }) => current && meets === true && when?.value === met.value);
  return (
    by.length > 0 &&
    by.every(({ calculation }) => {
      const held = calculationForCase(eyes.state.given.analysis, eyes.ctx, calculation);
      return !held.ok || isLimitUntold(eyes, held.value.calculation) || countsUntoldLimit(eyes, held.value);
    })
  );
}

/** The calculations by which an occurrence of a duty is measured, as the call sees it; of one that is none any more, those
 *  that were made to measure it; and `null` where that can't be told: of one that is kept from the call and measured by
 *  any (`occurrenceTexts` withholds it), and where what measures it can't be read. But of a calculation that is kept,
 *  beneath one that the call sees, nothing is told, since the duty tells of none either. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function measuredBy(
  eyes: Eyes,
  { obligation, occurrence }: { readonly obligation: Id<"DUT">; readonly occurrence: string },
): Promise<readonly Id<"CALC">[] | null> {
  const { analysis, obligations, record, whole, clock } = eyes.state.given;
  const asOf = instantAt(clock.now(), "second");
  const read = (ctx: Eyes["ctx"]) => occurrenceAt(obligations, ctx, { obligation, occurrence, asOf });
  const mine = await read(eyes.ctx);
  if (mine.ok)
    // That its recorded changes weren't all gone through says nothing of what measures it.
    return mine.value.unread.some(({ source }) => source !== "transitions")
      ? null
      : mine.value.occurrence.evidence.map(({ calculation }) => calculation as Id<"CALC">);
  const made = (ctx: Eyes["ctx"]) => {
    const key = occurrence as EvidenceAsk["occurrence"];
    const found = occurrenceEvidence(analysis)(ctx, {
      ...{ obligation, version: 1, occurrence: key, rule: null },
      trigger: { kind: "date", ref: occurrence, when: null, label: null },
      due: { nothingOwed: "event_canceled", basisKind: "dependency", lawSet: false },
    });
    return found.ok ? found.value.evidence.map(({ calculation }) => calculation as Id<"CALC">) : null;
  };
  if (heldAndVisible(record, eyes.ctx, obligation).ok) {
    const all = await read(whole());
    const trigger = all.ok ? all.value.occurrence.trigger : null;
    const isNone = ("outside" in mine && mine.outside !== undefined) || trigger === null;
    if (isNone || (trigger.kind === "event" && isWithdrawn(eyes, trigger.ref))) return made(eyes.ctx);
  }
  return made(whole())?.length === 0 ? [] : null;
}

/** What an occurrence of a duty says as it stands now: what was owed, by whom and to whom, what set it running, when it
 *  fell due and when it was met. One whose event lies outside the duty's limits, by the amounts that the call sees, is none
 *  to it, and nothing is said to be withheld, which would tell of an amount that it may not see. A day that the passage
 *  cited for it was found not to give is none by which it was due (`isDueUnfound`), or that set it running, however it
 *  stands, and no sentence rests on it. Nor does one rest on the day it was met, where only a calculation held to a limit
 *  that a member alone read says that it was (`isMetByUntoldLimit`). One set running by an event that was withdrawn for the call is none to it, and
 *  nothing of it is withheld, whether or not a paper that it may not see still holds that event. */
// canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function occurrenceTexts(
  eyes: Eyes,
  { obligation, occurrence }: { readonly obligation: Id<"DUT">; readonly occurrence: string },
  labelOf: (entity: Id<string> | null) => string | null,
): Promise<Texts | null> {
  if (!eyes.sees(obligation)) return null;
  const { obligations, time, whole, clock } = eyes.state.given;
  const asOf = instantAt(clock.now(), "second");
  const read = (ctx: Eyes["ctx"]) => occurrenceAt(obligations, ctx, { obligation, occurrence, asOf });
  const mine = await read(eyes.ctx);
  if (!mine.ok && "outside" in mine && mine.outside !== undefined) return null;
  const all = mine.ok ? mine : await read(whole());
  const from = !mine.ok && all.ok ? all.value.occurrence.trigger : null;
  if (from?.kind === "event" && isWithdrawn(eyes, from.ref)) return null;
  const held = given(eyes, mine, () => all);
  const duty = obligationOf(obligations, eyes.ctx, obligation, asOf.slice(0, 10));
  if (held === null || !duty.ok) return null;
  const { trigger, met, derivation } = held.occurrence;
  const version = duty.value.versions.find((one) => one.version === held.version);
  const fields = version?.fields ?? duty.value.fields;
  // One whose source ended before the day never fell due.
  const isDue = derivation.sourceEnded === undefined && held.occurrence.isDueUnfound !== true;
  const due = isDue ? dueOf({ due: held.occurrence.due }) : null;
  // Where the due date states no day of its own, that of the trigger is the very day that wasn't found.
  const event = trigger.kind === "event" ? eventOf(time, eyes.ctx, trigger.ref) : null;
  const isTriggerUnfound =
    event === null
      ? trigger.kind === "date" && version?.dueInText === false && "date" in fields.due && fields.due.date === null
      : !event.ok || isDayUnfound(time, eyes.ctx, event.value);
  const isMetUntold = isMetByUntoldLimit(eyes, held.occurrence);
  return [
    ...[fields.performance.act, labelOf(fields.obligor), labelOf(fields.obligee)],
    ...[
      trigger.label,
      isTriggerUnfound ? null : periodOf(trigger.when),
      periodOf(due),
      isMetUntold ? null : periodOf(met),
    ],
  ];
}
