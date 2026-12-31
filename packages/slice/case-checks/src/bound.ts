// Whether a norm binds a body, as a case may tell it where a leg names the norm: by what counts in the case's project,
// and by what of that may go. It is read as the standing of a rule is, so that a leg and a rule never say two things.
import { type PortionPath, portionRelation } from "@civicsmith/found-passages";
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
import {
  endOn,
  knownThroughOf,
  type NormId,
  normDocuments,
  normOf,
  relationsAt,
  roleKinds,
  takenBack,
  versionInForce,
} from "@civicsmith/substrate-norms";
import { lineSeenBy, officeReadAs } from "@civicsmith/substrate-organisations";
import { eventDocuments, limitedTo } from "@civicsmith/substrate-time";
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
const answerOf = (read: BindingRead, isActs: boolean): BindingRead["answer"] =>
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

/** How a norm is asked of on the way to an answer: itself, as a version; or the portion of it by which it imposes or takes in
 *  another, `null` for none known, `asRule`. */
type OnWay = { readonly norm: NormId; readonly path: PortionPath | null; readonly asRule: boolean };
/** Whether what was in force on a day, by all that is held, was so only by a paper of which something isn't so. Its
 *  first day is given by its stated start, or by the two captures between which it began; and that it hadn't ended yet by a
 *  day given for its end, by a record that it was known to be in force, or, past the day a codifier's copy is current
 *  through, by a later version. Of several that show the same one that is so is enough, and each paper is asked of. But
 *  where one that is so tells of an end, a change or a move, and only another gives its day, that may have come before:
 *  nothing beside it shows otherwise (`endOn`). `without`: what counts for nothing, as the read had it. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function stoodByLost(
  { state: { given } }: Making,
  one: OnWay,
  date: string,
  without: ReadonlySet<string>,
  is: Is,
): boolean {
  const [whole, { norm, path, asRule }] = [given.whole(), one];
  const [held, stood, known, temporal] = [
    normOf(given.norms, whole, norm),
    versionInForce(given.norms, whole, { ...one, date, uncounted: without }),
    knownThroughOf(given.norms, whole, norm),
    relationsAt(given.norms, whole, norm, "temporal"),
  ];
  if (!held.ok || !stood.ok || !known.ok || !temporal.ok || stood.value.answer.answer !== "in_force") return false;
  const isLost = (documents: readonly string[]) => documents.filter((one) => !is(one as Id<string>)).length > 0;
  const ofEvent = (event: Id<string>) => {
    const by = eventDocuments(given.time, whole, event);
    return !by.ok || isLost(by.value);
  };
  const { period, basis } = held.value;
  const ofBound = (bound: typeof period.start): readonly boolean[] => {
    if (!bound.stated) return [];
    return ["event" in bound ? ofEvent(bound.event) : isLost([bound.cites.document])];
  };
  const { answer, laterVersions } = stood.value;
  const captures = basis !== null && "captures" in basis ? [isLost(basis.captures.map((one) => one.document))] : [];
  const records = known.value
    .filter(({ withdrawn, through }) => withdrawn === null && through >= date)
    .map(({ source }) => isLost([source.document]));
  /** How far what is done to a portion, `null` for the whole, reaches what is asked, as its owner has it (`relationEnds`
   *  of `substrate/norms`). Whether it is a law only settles more of the numbering, and what isn't settled ends nothing. */
  const reachOf = (at: PortionPath | null) => {
    if (at === null) return "same";
    return path === null ? (asRule ? "around" : "apart") : portionRelation(at, path, false);
  };
  const acting = temporal.value
    .filter(({ to }) => to.norm === norm && reachOf(to.path) !== "apart")
    .map(({ id, to, kind, cites, effective }) => {
      const event = effective !== null && "event" in effective ? effective.event : null;
      const reach = reachOf(to.path);
      const isEnd = reach === "same" || (reach === "within" && kind !== roleKinds(given.norms).amends);
      const lost = { itself: isLost([cites.document]), day: event !== null && ofEvent(event) ? event : null };
      return { id, isEnd: isEnd && effective !== null, lost };
    });
  const ended = acting.filter(({ isEnd }) => isEnd).map(({ lost }) => lost.itself || lost.day !== null);
  const later = laterVersions.map((one) => {
    const documents = normDocuments(given.norms, whole, one.id);
    return [!documents.ok || isLost(documents.value), ...ofBound(one.period.start)].includes(true);
  });
  // Where no day of an end is known, a record alone shows that it hadn't ended.
  const last = ofBound(period.end);
  const ends = "covered" in answer.reason ? [...last, ...ended] : [];
  const showing = [[...ofBound(period.start), ...captures], [...ends, ...records], later];
  if (showing.some((all) => all.length > 0 && !all.includes(false))) return true;
  const { end } = period;
  const uncounted = new Set<string>([
    ...without,
    ...acting.flatMap(({ id, lost }): readonly string[] => (lost.itself ? [id] : lost.day === null ? [] : [lost.day])),
    ...(end.stated && last.includes(true) ? ["event" in end ? end.event : end.cites.document] : []),
  ]);
  const come = endOn(given.norms, whole, { norm, path, asRule, date, uncounted });
  return !come.ok || come.value !== null;
}
/** Whether the norm binds the body on a day with what is lost left out, and with each norm on the way by which it would bind
 *  that was in force only by a lost paper (`stoodByLost`): the norm, one that takes it in, or a law that imposes one of
 *  these, by the portion that says so. Each found so is left out too, and it is asked again, since it may bind by something
 *  else. Which law an imposition is by isn't given, so every one that imposes the norm is asked of. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
function bindsBy(
  making: Making,
  ask: Ask & { readonly path: PortionPath | null; readonly date: string },
  leads: readonly BindingTurnsOn[],
  lost: ReadonlySet<string>,
  is: Is,
): ReturnType<typeof bindsWithout> {
  const { bindings, whole } = making.state.given;
  /** A norm, and what leads to it by these grounds. All that take it in are gone through, since one that is named again says
   *  nothing of its own grounds there (`null`): it was named with them before. */
  const onWay = (norm: NormId, restsOn: readonly BindingBasis[]): readonly OnWay[] => {
    const lead = leads.find((one) => one.norm === norm);
    const saying = (its: (by: NormId) => boolean) =>
      (lead?.provisions ?? []).filter((one) => its(one.norm)).map((one) => ({ ...one, asRule: true }));
    const last = restsOn.at(-1);
    const isImposed = last !== undefined && "imposition" in last;
    return [
      { norm, path: null, asRule: false },
      ...(isImposed ? saying((by) => lead?.laws.includes(by) === true) : []),
      ...restsOn.flatMap((one) => {
        if (!("incorporatedBy" in one)) return [];
        const { norm: taker, restsOn: its } = one.incorporatedBy;
        return [...saying((by) => by === taker), ...onWay(taker, its ?? [])];
      }),
    ];
  };
  const without = new Set(lost);
  for (;;) {
    const read = bindsWithout(bindings, whole(), ask, without);
    if (!read.ok || read.value.answer !== "binds") return read;
    const more = onWay(ask.norm, read.value.restsOn).filter(
      (one) => !without.has(one.norm) && stoodByLost(making, one, ask.date, without, is),
    );
    if (more.length === 0) return read;
    for (const { norm } of more) without.add(norm);
  }
}
/** How a norm, or a portion of it, binds a body on a day to a sight, `undetermined` where it isn't told: the one place where
 *  the project's own sight and the whole record are asked, for a leg here and for what a case says of a rule
 *  (`rule-apart.ts`). */
// canon:8ghvb1 — Undetermined is a first-class answer
export function boundTo(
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
  const counts: Is = (document) => countsIn(making, document);
  const goes: Is = (document) => counts(document) && making.mayGo(document);
  const [lost, lostGoing] = [restingElse(making, leads, counts), restingElse(making, leads, goes)];
  const isActs = "acts" in on;
  const days = isActs ? on.acts.flatMap((act) => daysToAsk(act, leads)) : [on.day];
  const reads: BindingRead[] = [];
  for (const date of new Set(days)) {
    const asked = { ...ask, date };
    const [all, going] = [bindsWithout(bindings, whole(), asked, lost), bindsBy(making, asked, leads, lostGoing, goes)];
    if (!all.ok || !going.ok) return null;
    const answer = answerOf(going.value, isActs);
    if (answer !== answerOf(all.value, isActs)) return UNTOLD;
    // Nothing firm is said here that the project's own papers leave open, or tell otherwise: a paper of another project may
    // give the day on which a law began, or say that it was known to be in force, and its text alone is asked of above.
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
