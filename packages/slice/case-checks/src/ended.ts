// What shows that the law or the order behind a cited duty ended before the duty fell due: found in the sight of the
// project itself, so that it comes out alike whoever asks. Where that sight doesn't have the end, nothing is said of it.

import type { DateTime } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { ChainFinding, CitedOccurrence } from "@civicsmith/slice-case-facts";
import { daysGiven } from "@civicsmith/slice-norm-answers";
import { type InForceAnswer, inForce, type NormId, normOf, relationsAt } from "@civicsmith/substrate-norms";
import { type ObligationFields, occurrenceAt } from "@civicsmith/substrate-obligations";
import { datedFactOf, type EventId, eventListed } from "@civicsmith/substrate-time";
import type { At } from "./legs.ts";
import type { Making } from "./making.ts";
import { standsCarried } from "./quoted.ts";
import { ownSight } from "./seen.ts";
import { unique } from "./values.ts";

type SourceEnded = NonNullable<
  Extract<
    Awaited<ReturnType<typeof occurrenceAt>>,
    { readonly ok: true }
  >["value"]["occurrence"]["derivation"]["sourceEnded"]
>;
type Place = { readonly document: Id<string>; readonly extent: Extent };
/** What ended a law: the rule that did, `null` where the law's own words, or an event, give its end; and every place that
 *  shows it, the paper that gives the day of an event among them. */
export type EndFound = { readonly by: NormId | null; readonly from: readonly [Place, ...Place[]] };
/** A cited duty whose law or order ended first: where it is cited, the last day in force, what was found that shows it, and
 *  the documents of the case that do, none where not all that shows it may be told by them (`standsCarried`). */
export type EndedDuty = At &
  SourceEnded & { readonly found: EndFound | null; readonly shownIn: readonly { id: Id<string>; stated: Sha256Hex }[] };

const DAY = 86_400_000;
const dayAfter = (day: string): string => new Date(Date.parse(day) + DAY).toISOString().slice(0, 10);
const isPast = ({ answer, reason }: InForceAnswer) =>
  answer === "not_in_force" && "excludedBy" in reason && reason.excludedBy === "end" ? reason : null;
const lastOf = (when: DateTime): string | null =>
  daysGiven(when as unknown as Parameters<typeof daysGiven>[0], when.zone)?.last ?? null;

/** What shows the end of the law or the order of a duty, by the norm's own answer on the day after its last; `null` where
 *  that isn't told by one thing alone: another version, or a rule that took its place, may have gone on longer. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
function endFound(making: Making, source: ObligationFields["source"], lastDay: string): EndFound | null {
  if (source.kind !== "norm" && source.kind !== "court") return null;
  const { norms, time } = making.state.given;
  const own = ownSight(making.state, making.project);
  const { norm, path } = source;
  const on = (date: string) => {
    const part = inForce(norms, own, { norm, path, date });
    return part.ok ? part.value : null;
  };
  const [last, after] = [on(lastDay), on(dayAfter(lastDay))];
  if (last === null || after === null || isPast(last) !== null) return null;
  const end = isPast(after);
  if (end === null) return null;
  /** The paper by which the day of an event is held. */
  const dated = (event: EventId): { readonly at: Place; readonly last: string | null } | null => {
    const by = eventListed(time, own, event)?.attestations.find(({ governs }) => governs)?.by;
    const fact = by !== undefined && "datedFact" in by ? datedFactOf(time, own, by.datedFact) : null;
    if (fact === null) return null;
    const { document, extent } = fact.passage;
    return { at: { document, extent: extent as Extent }, last: lastOf(fact.value as unknown as DateTime) };
  };
  if (end.boundBy !== null) {
    const all = relationsAt(norms, own, norm, "temporal");
    const one = all.ok ? all.value.find(({ id, to }) => id === end.boundBy && to.norm === norm) : undefined;
    if (one === undefined) return null;
    const { cites, effective, from } = one;
    const act: Place = { document: cites.document, extent: cites.extent as Extent };
    if (effective === null || !("event" in effective)) return { by: from.norm, from: [act] };
    const day = dated(effective.event);
    return day === null ? null : { by: from.norm, from: [act, day.at] };
  }
  const read = normOf(norms, own, norm);
  const bound = read.ok ? read.value.period.end : null;
  if (bound === null || !bound.stated) return null;
  const { at, last: until } =
    "event" in bound
      ? (dated(bound.event) ?? { at: null, last: null })
      : {
          at: { document: bound.cites.document, extent: bound.cites.extent as Extent },
          last: lastOf(bound.date as unknown as DateTime),
        };
  return at === null || until !== lastDay ? null : { by: null, from: [at] };
}

/** Keeps what a cited duty whose law or order ended rests on for that, and gives what its leg says of it where the case's
 *  own documents show it. Any other end waits until the rest of the case is stated, since only then can be told whether
 *  what shows it may be named (`left-out.ts`). */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export async function endedStated(
  making: Making,
  { obligation, occurrence }: Extract<LegTarget, { readonly kind: "occurrence" }>,
  at: At,
  asOf: Instant,
  { lastDay, exact }: SourceEnded,
  source: ObligationFields["source"],
): Promise<Pick<CitedOccurrence, "ended">> {
  const { given } = making.state;
  const own = ownSight(making.state, making.project);
  const read = await occurrenceAt(given.obligations, own, { obligation, occurrence, asOf });
  const its = read.ok ? read.value.occurrence.derivation.sourceEnded : undefined;
  if (its?.lastDay !== lastDay || its.exact !== exact) return {};
  const found = endFound(making, source, lastDay);
  const shown = (found?.from ?? []).flatMap(({ document, extent }) => {
    const one = making.stated(document);
    return one !== null && standsCarried(making, one, extent) ? [{ id: document, stated: one.stated }] : [];
  });
  const shownIn = found !== null && shown.length === found.from.length ? shown : [];
  making.ended.push({ ...at, lastDay, exact, found, shownIn });
  return shownIn.length === 0
    ? {}
    : { ended: { lastDay, exact, shownIn: unique(shownIn.map(({ stated }) => stated)) } };
}

/** The chain with each duty saying that its law or order ended, where what shows that is named as left out. */
export const withEnds = (
  chain: readonly ChainFinding[],
  ended: readonly (Pick<EndedDuty, "lastDay" | "exact" | "leg"> & { readonly finding: string })[],
): readonly ChainFinding[] =>
  ended.length === 0
    ? chain
    : chain.map((finding) => ({
        ...finding,
        legs: finding.legs.map((one, leg) => {
          const its = ended.find((end) => end.finding === finding.key && end.leg === leg);
          if (its === undefined || !("occurrence" in one)) return one;
          const { lastDay, exact } = its;
          return { ...one, occurrence: { ...one.occurrence, ended: { lastDay, exact, shownIn: [] } } };
        }),
      }));
