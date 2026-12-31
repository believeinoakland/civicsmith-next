// Whether a norm binds a body, as a case may tell it where a leg names the norm: by what counts in the case's project,
// and by what of that may go. It is read as the standing of a rule is, so that a leg and a rule never say two things.
import type { PortionPath } from "@civicsmith/found-passages";
import { textsHeld } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { openToAll, thingsSeen } from "@civicsmith/slice-project-stances";
import type { EntityId } from "@civicsmith/substrate-entities";
import {
  type BindingBasis,
  type BindingRead,
  type BindingTurnsOn,
  bindingTurnsOn,
  binds,
  bindsWithout,
  bodiesAbove,
  daysToAsk,
} from "@civicsmith/substrate-norm-binding";
import { type NormId, normDocuments, normOf, takenBack, versionInForce } from "@civicsmith/substrate-norms";
import { lineSeenBy, officeReadAs } from "@civicsmith/substrate-organisations";
import { eventDocuments, limitedTo } from "@civicsmith/substrate-time";
import type { Making } from "./making.ts";
import { ownSight } from "./seen.ts";
import type { State } from "./state.ts";

/** Whether a document counts in a project: it is held and in use, and every member may see it, or it is limited to projects of which
 *  this is one. What another project alone holds counts for nothing, and nothing says so. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function countsIn({ state: { given }, project }: Making, document: Id<string>): boolean {
  if (thingsSeen(given.stances, given.whole(), [document])[0] !== "seen") return false;
  if (textsHeld(given.text, given.whole(), [document])[0] === "held") return false;
  const to = limitedTo(given.time, document);
  return openToAll(given.stances, document) || (to.length > 0 && to.every((one) => one.includes(project)));
}

type Is = (document: Id<string>) => boolean;
/** What puts the norm in force for the body and rests on a document of which something isn't so. Each document is asked
 *  of, also after one was refused. */
function restingElse({ state: { given } }: Making, leads: readonly BindingTurnsOn[], is: Is): ReadonlySet<string> {
  const whole = given.whole();
  const isLost = (documents: readonly string[] | null) =>
    documents === null || documents.filter((one) => !is(one as Id<string>)).length > 0;
  const ofNorm = (norm: NormId) => {
    const read = normDocuments(given.norms, whole, norm);
    return read.ok ? read.value : null;
  };
  const ofEvent = (event: string) => {
    const read = eventDocuments(given.time, whole, event as Id<string>);
    return read.ok ? read.value : null;
  };
  const ofStart = (norm: NormId) => {
    const read = normOf(given.norms, whole, norm);
    const start = read.ok ? read.value.period.start : null;
    if (start === null || !start.stated) return null;
    return "event" in start ? ofEvent(start.event) : [start.cites.document];
  };
  const ofLine = (line: string) => lineSeenBy(given.organisations, line as Id<string>);
  return new Set(
    leads.flatMap(({ norm, facts, lines, laws, events, reversals }): string[] => [
      ...facts.filter(({ document }) => isLost([document])).map(({ fact }) => fact),
      // Of a line whose event is lost, and not the document it was read in, only the day isn't known.
      ...lines.filter((line) => isLost(ofLine(line)?.documents ?? null)),
      ...lines.flatMap((line) => ofLine(line)?.events ?? []).filter((event) => isLost(ofEvent(event))),
      ...laws.filter((law) => isLost(ofNorm(law))),
      ...[...events, ...reversals.map(({ event }) => event)].filter((event) => isLost(ofEvent(event))),
      ...reversals.filter(({ documents }) => isLost(documents)).map(({ relation }) => relation),
      ...reversals.flatMap(({ next }) => (next !== null && isLost(ofNorm(next)) ? [next] : [])),
      ...[norm, ...laws]
        .flatMap((one) => takenBack(given.norms, whole, one))
        .flatMap(({ next, until, link }): readonly string[] => {
          const isLinked = link !== undefined && !isLost(ofNorm(link));
          // One that tells only once it has started tells by what gives that day too.
          const isUntold = next !== null && until !== undefined && !isLinked && isLost(ofStart(next));
          return [...(isUntold ? [next] : []), ...(link === undefined || isLinked ? [] : [link])];
        }),
      ...(isLost(ofNorm(norm)) ? [norm] : []),
    ]),
  );
}

/** Whether something in the record puts a norm in force for the body, if not on the day asked about: as of a policy it
 *  issued that has ended since. `mayBind` of `app/plane` goes by the same. */
const isAnotherDays = (basis: BindingBasis): boolean =>
  "incorporatedBy" in basis
    ? basis.incorporatedBy.restsOn?.some(isAnotherDays) === true
    : !("benchmark" in basis || "outside" in basis || "kindDefault" in basis);
const isOutside = ({ restsOn }: BindingRead): boolean => restsOn.some((one) => "outside" in one);
/** What a leg may say of a read: of what binds the body on another day it isn't said that it is a benchmark, but where, on
 *  the day of its act, the record shows the body to be outside it. */
export const answerOf = (read: BindingRead, isActs: boolean): BindingRead["answer"] =>
  read.answer === "benchmark" && read.restsOn.some(isAnotherDays) && !(isActs && isOutside(read))
    ? "undetermined"
    : read.answer;

export type Ask = { readonly norm: NormId; readonly body: EntityId };
/** The acts over which something is measured, or the one day. */
export type On = { readonly acts: readonly Span[] } | { readonly day: string };
/** What it turns on whether a norm binds a body, whatever counts, by all that a sight sees, the whole record's unless given; `null` where it can't be read. */
export function turnsOn(
  { given }: State,
  { norm, body }: Ask,
  sight: CallContext = given.whole(),
): readonly BindingTurnsOn[] | null {
  const { bindings, organisations } = given;
  const above = bodiesAbove(bindings, sight, { body, date: null });
  if (!above.ok) return null;
  const isBody = (one: EntityId) => officeReadAs(organisations, one) === body;
  const leads = bindingTurnsOn(bindings, sight, norm, isBody, above.value.above);
  return leads.ok ? leads.value : null;
}
/** Of the grounds that an answer of one day names, those that make it: where it binds the last alone, since those before
 *  were looked at first and may not hold; and of a benchmark no ground that would make it bind. The body's own record of
 *  being outside shows it by itself, and one on a way there may be of a body that it is only perhaps part of. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
function groundsMaking({ answer, restsOn }: BindingRead): readonly BindingBasis[] {
  if (answer === "binds") return restsOn.slice(-1);
  const isOwn = (one: BindingBasis): boolean => "outside" in one && one.outside.lines.length === 0;
  const hasOwn = restsOn.some(isOwn);
  return restsOn.filter((one) => "benchmark" in one || isOwn(one) || ("outside" in one && !hasOwn));
}

/** Whether something by which a read says that the norm binds was in force on the day only by a paper of which something isn't
 *  so: the norm, each that takes it in on that way, and a law that imposes it there. Such a paper gives the first or the
 *  last day of it, or says that it was known to be in force; each is asked of. Which law an imposition is by isn't given, so
 *  any that bears on the norm counts. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function isByLost(
  { state: { given } }: Making,
  { norm, date }: Pick<Ask, "norm"> & { readonly date: string },
  leads: readonly BindingTurnsOn[],
  read: BindingRead,
  is: Is,
): boolean {
  const whole = given.whole();
  const behind = (one: string, basis: BindingBasis | undefined): readonly string[] => {
    if (basis === undefined) return [one];
    if ("incorporatedBy" in basis)
      return [one, ...behind(basis.incorporatedBy.norm, basis.incorporatedBy.restsOn?.at(-1))];
    return "imposition" in basis ? [one, ...leads.flatMap((lead) => (lead.norm === one ? lead.laws : []))] : [one];
  };
  const isLost = (documents: readonly string[] | null) =>
    documents === null || documents.filter((one) => !is(one as Id<string>)).length > 0;
  const lost = [...new Set(behind(norm, read.restsOn.at(-1)))].filter((one) => {
    const [held, stood] = [
      normOf(given.norms, whole, one as NormId),
      versionInForce(given.norms, whole, { norm: one as NormId, path: null, date }),
    ];
    if (!held.ok || !stood.ok || stood.value.answer.answer !== "in_force") return false;
    const { period, basis } = held.value;
    const { knownThrough, answer } = stood.value;
    const days = [period.start, "covered" in answer.reason ? period.end : null].map((bound) => {
      if (bound === null || !bound.stated) return false;
      if (!("event" in bound)) return isLost([bound.cites.document]);
      const by = eventDocuments(given.time, whole, bound.event);
      return isLost(by.ok ? by.value : null);
    });
    const captures = basis !== null && "captures" in basis ? basis.captures.map(({ document }) => document) : [];
    const known = knownThrough.map(({ source }) => isLost([source.document]));
    return [...days, isLost(captures)].includes(true) || (known.length > 0 && !known.includes(false));
  });
  return lost.length > 0;
}

/** The days of an act, by what may go. */
export type Span = { readonly first: string; readonly last: string };
export type Bound = {
  readonly answer: BindingRead["answer"];
  /** The grounds that make the answer on any of the days; none where it is `undetermined`. */
  readonly by: readonly BindingBasis[];
};
const UNTOLD: Bound = { answer: "undetermined", by: [] };
/** How a norm, or the portion of it that a leg is on, binds a body by what counts in the project and may go: over the acts given, on every day on which that may
 *  turn for one of them (`daysToAsk`), or on one day. `undetermined` where two days differ, and where all that counts
 *  leads to anything else; and `null` where it can't be read. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export function boundOver(
  making: Making,
  ask: Ask & { readonly path: PortionPath | null },
  leads: readonly BindingTurnsOn[],
  on: On,
): Bound | null {
  const { bindings, whole } = making.state.given;
  const counts: Is = (document) => countsIn(making, document);
  const goes: Is = (document) => counts(document) && making.mayGo(document);
  const [lost, lostGoing] = [restingElse(making, leads, counts), restingElse(making, leads, goes)];
  const isActs = "acts" in on;
  const days = isActs ? on.acts.flatMap((act) => daysToAsk(act, leads)) : [on.day];
  const reads: BindingRead[] = [];
  for (const date of new Set(days)) {
    const [all, going] = [lost, lostGoing].map((without) => bindsWithout(bindings, whole(), { ...ask, date }, without));
    if (all?.ok !== true || going?.ok !== true) return null;
    const answer = answerOf(going.value, isActs);
    if (answer !== answerOf(all.value, isActs)) return UNTOLD;
    // Nothing firm is said here that the project's own papers leave open, or tell otherwise: a paper of another project may
    // give the day on which a law began, or say that it was known to be in force, and its text alone is asked of above.
    const own = binds(bindings, ownSight(making.state, making.project), { ...ask, date });
    if (!own.ok || answerOf(own.value, isActs) !== answer) return UNTOLD;
    if (answer === "binds" && isByLost(making, { norm: ask.norm, date }, leads, going.value, goes)) return UNTOLD;
    reads.push({ ...going.value, answer } as BindingRead);
  }
  const [first] = reads;
  if (first === undefined || first.answer === "undetermined") return UNTOLD;
  // Outside on one day and a benchmark by a member's word alone on another are two answers (`isOutside`).
  const isSame = (one: BindingRead): boolean => one.answer === "binds" || isOutside(one) === isOutside(first);
  const isAlike = reads.every((one) => one.answer === first.answer && isSame(one));
  return isAlike ? { answer: first.answer, by: reads.flatMap(groundsMaking) } : UNTOLD;
}
