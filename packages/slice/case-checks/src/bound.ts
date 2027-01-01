// Whether a norm binds a body, as a case may tell it where a leg names the norm: by what counts in the case's project,
// and by what of that may go. It is read as the standing of a rule is, so that a leg and a rule never say two things.
import type { PortionPath } from "@civicsmith/found-passages";
import { textsHeld } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { eventBehind, keptHere } from "@civicsmith/slice-norm-answers";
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
  type MayEnd,
  mayEndBy,
} from "@civicsmith/substrate-norm-binding";
import { knownThroughOf, type NormId, normDocuments, normOf, takenBack } from "@civicsmith/substrate-norms";
import { type LineId, lineSeenBy, officeReadAs } from "@civicsmith/substrate-organisations";
import { limitedTo } from "@civicsmith/substrate-time";
import type { Making } from "./making.ts";
import { ownSightOfRules } from "./seen.ts";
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

/** Whether a thing is so that rests on several documents, or on none. */
type Are = (documents: readonly Id<string>[]) => boolean;
/** The norms that lead to an answer: the one asked about, those that take it in, and the laws and the acts behind these. */
export const onWay = (leads: readonly BindingTurnsOn[]): readonly NormId[] => [
  ...new Set(leads.flatMap(({ norm, laws, provisions }) => [norm, ...laws, ...provisions.map((one) => one.norm)])),
];
const isNormId = (id: string): id is NormId => id.startsWith("STD-");
/** What bears on whether the norm binds the body and rests on documents that aren't so, as `bindsWithout` takes it: what
 *  puts it in force, by which each norm on the way was in force, and all by which one may have ended, moved or given way
 *  (`may`). A norm goes by the documents of its text alone: what gives its first day is named by itself, so that one whose
 *  text is so may have begun on any day. An event goes by the papers by which it was known as one of these named it, as
 *  `slice/norm-answers` has it (`eventBehind`), so that neither one joined into it since nor a later paper takes away what
 *  the project had. What is kept from the project counts for nothing whatever its papers (`kept`), and nothing is asked of
 *  these. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function restingElse(
  { state: { given }, ctx }: Making,
  leads: readonly BindingTurnsOn[],
  may: readonly MayEnd[],
  kept: ReadonlySet<string>,
  are: Are,
): ReadonlySet<string> {
  const whole = given.whole();
  const isLost = (documents: readonly string[] | null) =>
    documents === null || !are(documents as readonly Id<string>[]);
  const isLostNorm = (norm: NormId): boolean => {
    if (kept.has(norm)) return true;
    const read = normDocuments(given.norms, whole, norm);
    return isLost(read.ok ? read.value : null);
  };
  const naming = [...onWay(leads), ...may.flatMap(({ id, of }) => [...of, ...(isNormId(id) ? [id] : [])])];
  const isThere = eventBehind(
    given.answers,
    {
      norms: [...new Set(naming)].filter((norm) => !kept.has(norm)),
      lines: [...new Set(leads.flatMap(({ lines }) => lines as readonly string[] as readonly LineId[]))],
    },
    are,
    ctx,
  );
  const isLostEvent = (event: string): boolean => !isThere(event);
  const ofLine = (line: string) => lineSeenBy(given.organisations, line as Id<string>);
  /** What gives a norm's own first day, and the records that it was known to be in force. */
  const lostOf = (norm: NormId): readonly string[] => {
    const [read, known] = [normOf(given.norms, whole, norm), knownThroughOf(given.norms, whole, norm)];
    if (!read.ok || !known.ok) return [];
    const { basis, period } = read.value;
    const { start } = period;
    const captures = basis !== null && "captures" in basis ? basis.captures.map(({ document }) => document) : [];
    const cited = start.stated && "cites" in start ? [start.cites.document] : [];
    return [
      ...(start.stated && "event" in start && isLostEvent(start.event) ? [start.event] : []),
      ...[...cited, ...captures].filter((document) => isLost([document])),
      ...known.value.filter((one) => one.withdrawn === null && isLost([one.source.document])).map(({ id }) => id),
    ];
  };
  return new Set([
    ...kept,
    ...onWay(leads)
      .filter((norm) => !kept.has(norm))
      .flatMap(lostOf),
    ...may
      .filter(({ id, documents }) => !kept.has(id) && (documents === null ? isLostEvent(id) : isLost(documents)))
      .map(({ id }) => id),
    ...leads.flatMap(({ norm, facts, lines, laws, events, reversals }): string[] => [
      ...facts.filter(({ fact, document }) => !kept.has(fact) && isLost([document])).map(({ fact }) => fact),
      // Of a line whose event is lost, and not the document it was read in, only the day isn't known.
      ...lines.filter((line) => isLost(ofLine(line)?.documents ?? null)),
      ...lines.flatMap((line) => ofLine(line)?.events ?? []).filter(isLostEvent),
      ...[norm, ...laws].filter(isLostNorm),
      ...[...events, ...reversals.map(({ event }) => event)].filter(isLostEvent),
      ...reversals.filter(({ documents }) => isLost(documents)).map(({ relation }) => relation),
      ...reversals.flatMap(({ next }) => (next !== null && isLostNorm(next) ? [next] : [])),
      ...[norm, ...laws]
        .flatMap((one) => takenBack(given.norms, whole, one))
        .flatMap(({ link }) => (link !== undefined && isLostNorm(link) ? [link] : [])),
    ]),
  ]);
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
const answerOf = (read: BindingRead, isActs: boolean): BindingRead["answer"] =>
  read.answer === "benchmark" && read.restsOn.some(isAnotherDays) && !(isActs && isOutside(read))
    ? "undetermined"
    : read.answer;

export type Ask = { readonly norm: NormId; readonly body: EntityId };
/** The acts over which something is measured, or the one day. */
export type On = { readonly acts: readonly Span[] } | { readonly day: string };
/** What it turns on whether a norm binds a body, whatever counts, by all that a sight sees, the whole record's unless given;
 *  `null` where it can't be read. */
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

/** How a norm, or a portion of it, binds a body on a day to a sight, `undetermined` where it isn't told. */
// canon:8ghvb1 — Undetermined is a first-class answer
function boundTo(
  { given }: State,
  sight: CallContext,
  ask: Parameters<typeof binds>[2],
  isActs: boolean,
): BindingRead["answer"] {
  const read = binds(given.bindings, sight, ask);
  return read.ok ? answerOf(read.value, isActs) : "undetermined";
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
  const own = ownSightOfRules(making.state, making.project);
  const counts: Are = (documents) => documents.every((one) => countsIn(making, one));
  // Which may go is asked of a thing alone that counts, and then of each of its documents, also after one was refused: the
  // case keeps which were asked of, and of one that another project's paper is part of nothing may tell.
  const goes: Are = (documents) => counts(documents) && documents.filter((one) => !making.mayGo(one)).length === 0;
  const here = keptHere(making.state.given.answers, making.project, making.ctx);
  // What only gives the day of a policy kept from the project is asked of nobody.
  const may = mayEndBy(bindings, whole(), onWay(leads)).filter(({ of }) => of.length === 0 || !of.every(here.is));
  const kept = here.among([...onWay(leads), ...may.map(({ id }) => id as string).filter(isNormId)]);
  const [lost, lostGoing] = [
    restingElse(making, leads, may, kept, counts),
    restingElse(making, leads, may, kept, goes),
  ];
  const isActs = "acts" in on;
  const days = isActs ? on.acts.flatMap((act) => daysToAsk(act, leads)) : [on.day];
  const reads: BindingRead[] = [];
  for (const date of new Set(days)) {
    const asked = { ...ask, date };
    const all = bindsWithout(bindings, whole(), asked, lost);
    const going = bindsWithout(bindings, whole(), asked, lostGoing);
    if (!all.ok || !going.ok) return null;
    const answer = answerOf(going.value, isActs);
    if (answer !== answerOf(all.value, isActs)) return UNTOLD;
    // Nothing firm is said here that the project's own papers leave open, or tell otherwise, as by one out of use since.
    if (boundTo(making.state, own, asked, isActs) !== answer) return UNTOLD;
    reads.push({ ...going.value, answer } as BindingRead);
  }
  const [first] = reads;
  if (first === undefined || first.answer === "undetermined") return UNTOLD;
  // Outside on one day and a benchmark by a member's word alone on another are two answers (`isOutside`).
  const isSame = (one: BindingRead): boolean => one.answer === "binds" || isOutside(one) === isOutside(first);
  const isAlike = reads.every((one) => one.answer === first.answer && isSame(one));
  return isAlike ? { answer: first.answer, by: reads.flatMap(groundsMaking) } : UNTOLD;
}
