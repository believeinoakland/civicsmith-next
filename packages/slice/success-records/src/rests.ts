// What a determination, or an outcome of one, rests on, by which `slice/case-checks` judges whether a reader outside the
// team may be told of it. It is read by the sight of the whole record, says nothing of who may see any of it, and is
// `null` where not all of it can be told.
import { portionRelation } from "@civicsmith/found-passages";
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import { consequenceOf, cureOf } from "@civicsmith/slice-breach-effects";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import type { DeterminationsForCases } from "@civicsmith/slice-case-checks";
import { type DeterminationHeld, type Evidence, type NormShown } from "@civicsmith/slice-determinations";
import { daysGiven, keptHere, type LaidShown } from "@civicsmith/slice-norm-answers";
import type { EntityId } from "@civicsmith/substrate-entities";
import {
  adoptionsOf,
  type BindingBasis,
  bindingTurnsOn,
  bodiesAbove,
  daysToAsk,
} from "@civicsmith/substrate-norm-binding";
import {
  inForce,
  inForceTurns,
  type Norm,
  type NormId,
  normDocuments,
  normOf,
  overridesAt,
  portionOf,
  relationsAt,
  roleKinds,
  takenBack,
  versionInForce,
} from "@civicsmith/substrate-norms";
import { dateGiven, eventDocuments } from "@civicsmith/substrate-time";
import { attestedBy, eventIn } from "./act-told.ts";
import { countsIn, isHeld } from "./held.ts";
import { heldWhole } from "./once.ts";
import { type Carried, evidenceOf } from "./outcomes.ts";
import { stoodAll } from "./ruling.ts";
import { isPiece } from "./said.ts";
import { showedBy } from "./showed.ts";
import type { State } from "./state.ts";
import { zoneOf } from "./successes.ts";
import { wordsGone, writtenIn } from "./words.ts";

type All = NonNullable<ReturnType<DeterminationsForCases["restsOn"]>[number]>;
export type RestedOn = All[number];
/** Several together, `null` where one of them is. */
const together = (all: readonly (readonly RestedOn[] | null)[]): readonly RestedOn[] | null => {
  const known = all.flatMap((one) => one ?? []);
  const each = new Map(known.map((one) => [canonicalJson(one as unknown as JsonValue), one]));
  return all.includes(null) ? null : [...each.values()];
};

const shownBy = (evidence: readonly Evidence[]): readonly RestedOn[] =>
  evidence.map((one) =>
    "piece" in one ? { document: one.piece.document } : { kind: "inquiry", inquiry: one.question },
  );
/** That words were removed for good of something a member wrote here, wherever it stands in what is read of it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const isCut = (read: unknown): boolean =>
  typeof read === "object" &&
  read !== null &&
  (("gone" in read && read.gone === "expunged") || Object.values(read).some(isCut));
const removedOf = (read: unknown): readonly RestedOn[] => (isCut(read) ? [{ removed: true }] : []);
const papers = (...cited: readonly { readonly document: Id<string> }[]): readonly RestedOn[] =>
  cited.map(({ document }) => ({ document }));

/** The documents that say when an event was, none where only a member's word does. No event is all that shows a thing
 *  here: a determination names a piece that shows its act, and whatever puts a norm in force cites a passage. */
function eventRests({ given }: State, event: string): readonly RestedOn[] | null {
  const read = eventDocuments(given.time, given.whole(), event);
  return read.ok ? read.value.map((document) => ({ document })) : null;
}

// ---- a norm on the day of the act ----

/** The first and the last day that an act may have been on: those its outcome goes by, else both ends of what the event gives
 *  by what counts in the project; `null` where neither gives any. */
type Span = { readonly first: string; readonly last: string } | null;
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function spanOf(state: State, { project, act }: DeterminationHeld, { dated }: NormShown): Span {
  const event = act.event === null ? null : eventIn(state, project, act.event);
  const when = event === null ? null : dateGiven(event);
  const zone = dated?.zone ?? zoneOf(state) ?? when?.zone;
  return dated?.days ?? (when === null || zone === undefined ? null : daysGiven(when, zone));
}
/** The days of an act that a norm, or a portion of it, is read at: the first, the last, and each between on which it may
 *  turn whether it was in force or overridden. What stood between the two alone had its part in the answer. They are asked
 *  at each read, and neither kept nor told. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
function daysAt(
  { given: { norms, whole } }: State,
  norm: NormId,
  portion: NormShown["portion"],
  span: Span,
  asRule: boolean,
): readonly string[] {
  if (span === null) return [];
  const turns = span.first === span.last ? null : inForceTurns(norms, whole(), { norm, path: portion, asRule });
  return daysToAsk(span, turns?.ok ? [turns.value] : []);
}
const standard = (norm: NormId): RestedOn => ({ kind: "standard", norm, portion: null });
/** What a policy that others keep to themselves says counts for nothing in the project, though its paper be open: neither it
 *  nor what it does is named, nor whether its papers may be shown asked, so that no copy leaves a determination out by it. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
type Kept = ReturnType<typeof keptHere>;
const keptIn = (state: State, project: Id<string>): Kept =>
  keptHere(state.given.answers, project, state.within ?? undefined);

/** What a version itself says of when it was in force: its period, what the version rests on, and the day its copy is
 *  current through. */
function statedRests(state: State, { id, period, basis, copy }: Norm): readonly RestedOn[] | null {
  const ends = [period.start, period.end].map((bound) => {
    if (!bound.stated) return [];
    return "event" in bound ? eventRests(state, bound.event) : papers(bound.cites);
  });
  const made = () => {
    if (basis === null) return [];
    if ("captures" in basis) return papers(...basis.captures);
    return "event" in basis.enactment ? eventRests(state, basis.enactment.event) : papers(basis.enactment);
  };
  return together([
    [standard(id)],
    ...ends,
    made(),
    copy.currentThrough === null ? [] : papers(copy.currentThrough.cites),
  ]);
}
/** The kinds of norm that are laws, whose sections are numbered apart: "5.1" isn't in "5". */
const LAWS: readonly Norm["kind"][] = ["statute", "regulation", "ordinance"];
/** All that says whether a version was in force on the days of an act: what it states itself; each relation by which
 *  another norm begins, changes or ends it, or, of a portion, one that holds it or lies in it; each record that it was
 *  known in force through a later day; past the day its copy is current through, the later versions of its instrument;
 *  and what says that a vote that enacted it, or that ended it, was taken back, with the next version where that enacted one. `asRule`: something is judged by the whole, so what was done to any portion counts (`InForceAsk`). */
function versionRests(
  state: State,
  kept: Kept,
  norm: NormId,
  portion: NormShown["portion"],
  span: Span,
  asRule = false,
): readonly RestedOn[] | null {
  if (kept.is(norm)) return [];
  const { given } = state;
  const { norms } = given;
  const whole = given.whole();
  const [read, relations] = [normOf(norms, whole, norm), relationsAt(norms, whole, norm, "temporal")];
  const on = daysAt(state, norm, portion, span, asRule).map((date) => versionInForce(norms, whole, { norm, date }));
  if (!read.ok || !relations.ok) return null;
  // What was done to section 5 was done to 5(a) too, and nothing of it to section 6. Where the numbering doesn't say
  // whether one lies in the other it is told, since a paper too many does no harm.
  const isLaw = LAWS.includes(read.value.kind);
  const acting = relations.value.filter(
    ({ from, to }) =>
      to.norm === norm &&
      !kept.is(from.norm) &&
      (to.path === null || (portion === null ? asRule : portionRelation(portion, to.path, isLaw) !== "apart")),
  );
  return together([
    statedRests(state, read.value),
    ...acting.flatMap(({ from, cites, effective }) => [
      [standard(from.norm), ...papers(cites)],
      effective !== null && "event" in effective ? eventRests(state, effective.event) : [],
    ]),
    ...takenBack(norms, whole, norm).flatMap(({ event, documents, next, link }) => {
      const its = next === null || kept.is(next) ? null : normOf(norms, whole, next);
      return [
        documents.map((document) => ({ document })),
        eventRests(state, event),
        its === null ? [] : its.ok ? statedRests(state, its.value) : null,
        link === undefined || kept.is(link) ? [] : [standard(link)],
      ];
    }),
    ...on.flatMap((one) =>
      one.ok
        ? [
            papers(...one.value.knownThrough.map(({ source }) => source)),
            ...one.value.laterVersions.filter(({ id }) => !kept.is(id)).map((later) => statedRests(state, later)),
          ]
        : [null],
    ),
  ]);
}
/** The same, with each override of the portion, or of any of a whole `asRule`, that may have displaced it then: one that was over on each day, or itself
 *  out of force, leaves the answer as it would be without it, unless a paper that doesn't count in the project is among
 *  what says so: by what counts there it may have displaced it. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
function stoodRests(
  state: State,
  project: Id<string>,
  norm: NormId,
  portion: NormShown["portion"],
  span: Span,
  asRule: boolean,
): readonly RestedOn[] | null {
  const { norms, whole } = state.given;
  const kept = keptIn(state, project);
  if (kept.is(norm)) return [];
  const dates = portion === null && !asRule ? [] : daysAt(state, norm, portion, span, asRule);
  const over = dates.map((date) => overridesAt(norms, whole(), { norm, path: portion, date }));
  const bearing = over
    .flatMap((all) => (all.ok ? all.value : []))
    .filter(({ override }) => !kept.is(override.by.norm))
    .map(({ override, own, ends }) => {
      const counts = (all: readonly RestedOn[] | null) => countingIn(state, project, all)?.length === all?.length;
      const rests = together([
        papers(override.cites),
        versionRests(state, kept, override.by.norm, override.by.path, span),
        ...ends.map(({ by }) =>
          "event" in override.until ? eventRests(state, by) : versionRests(state, kept, by as NormId, null, span),
        ),
      ]);
      const isOver = own === "not_in_force" || ends.some(({ ended }) => ended === "yes");
      // One that is itself told by a paper of another project is as none there.
      return isOver && (counts(rests) || !counts(papers(override.cites))) ? [] : rests;
    });
  return together([
    ...(over.some(({ ok }) => !ok) ? [null] : []),
    versionRests(state, kept, norm, portion, span, asRule),
    ...bearing,
  ]);
}
/** The norms by which an answer leaves it undetermined whether one was in force. */
const leavingOpen = (inForce: NormShown["inForce"]): readonly NormId[] => {
  if (inForce === null) return [];
  const { reason } = inForce;
  if ("versionsCover" in reason) return reason.versionsCover;
  return "noVersionDecides" in reason ? reason.noVersionDecides : [];
};
/** The act, the office and a rule, as `stoodAll` is asked of them. */
const pairOf = ({ project, act }: DeterminationHeld, { norm, portion }: NormShown): Parameters<typeof stoodAll>[1] => ({
  ...{ project, event: act.event ?? "", office: act.office, norm, portion },
});
/** The same of a norm as a determination names it, and of every other version of it that the answer names, by the
 *  portion too where that one holds it; so too of one named by what counts in the project alone, as where only a paper of
 *  another project says that it was over by then. */
function forceRests(state: State, of: DeterminationHeld, shown: NormShown, span: Span): readonly RestedOn[] | null {
  const { norm, portion, inForce } = shown;
  if (inForce === null) return null;
  const { project } = of;
  const { norms, whole } = state.given;
  const here = (stoodAll(state, pairOf(of, shown))?.by ?? []).map((one) => one.inForce);
  const named = [...new Set([inForce, ...here].flatMap(leavingOpen))];
  const isIn = (one: NormId): boolean => portion !== null && portionOf(norms, whole(), one, portion).ok;
  return together([
    stoodRests(state, project, norm, portion, span, portion === null),
    ...named
      .filter((one) => one !== norm)
      .map((one) => stoodRests(state, project, one, isIn(one) ? portion : null, span, portion === null)),
  ]);
}

// ---- whom a norm binds ----

/** The facts by which an answer says that a norm binds, or doesn't, at any depth. */
const factsNamed = (restsOn: readonly BindingBasis[]): readonly string[] =>
  restsOn.flatMap((one) => {
    if ("adoption" in one) return [one.adoption];
    if ("imposition" in one) return [one.imposition];
    if ("reliance" in one) return [one.reliance];
    if ("partOf" in one) return "adoption" in one.partOf.by ? [one.partOf.by.adoption] : [];
    if ("outside" in one) return [one.outside.fact];
    return "incorporatedBy" in one ? factsNamed(one.incorporatedBy.restsOn ?? []) : [];
  });
/** The later versions and the corrections of a law, or of an act of adoption, by which it may not say on an act's days what
 *  it said: each that superseded it, and what its instrument comes to on these days. */
// canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
function followedBy({ given: { norms, whole } }: State, norm: NormId, days: readonly string[]): readonly NormId[] {
  const found = new Set<NormId>([norm]);
  // Those found on the way are gone through too: a set gives what is added to it while it is read.
  for (const one of found) {
    const read = normOf(norms, whole(), one);
    if (read.ok && read.value.supersededBy !== null) found.add(read.value.supersededBy);
  }
  for (const date of days) {
    const read = inForce(norms, whole(), { norm, path: null, date });
    if (!read.ok) continue;
    for (const one of [read.value.version ?? [], leavingOpen(read.value)].flat()) found.add(one);
  }
  found.delete(norm);
  return [...found];
}
/** What puts a norm in force for the office: every norm that takes it in, every law that imposes one and every act by which
 *  one was adopted, each with what says when it was in force, and of the section by which it does so what was done to that,
 *  what displaced it and what followed it; and what shows each fact: an adoption, by a body that the office is part of too, an imposition, a reliance, and that one is
 *  outside. What shows a line by which it is part of another is told with what says how the rule stood (`answersRests`).
 *  An answer that names something found for no body of that id
 *  was made of an office that was corrected since, and what shows it can't be told here. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
function bindingRests(
  state: State,
  project: Id<string>,
  office: string,
  norm: NormShown,
  span: Span,
): readonly RestedOn[] | null {
  const { given } = state;
  const { bindings, norms } = given;
  const above = bodiesAbove(bindings, given.whole(), { body: office as EntityId, date: null });
  if (!above.ok) return null;
  const turns = bindingTurnsOn(bindings, given.whole(), norm.norm, (body) => body === office, above.value.above);
  if (!turns.ok || norm.binds === null) return null;
  const found = new Set<string>(turns.value.flatMap(({ facts }) => facts.map(({ fact }) => fact)));
  if (!factsNamed(norm.binds.restsOn as readonly BindingBasis[]).every((one) => found.has(one))) return null;
  const { incorporates } = roleKinds(norms);
  const leading = new Set<NormId>(turns.value.map(({ norm: one }) => one));
  const kept = keptIn(state, project);
  const theirs = kept.among([...new Set(turns.value.flatMap(({ norm: one, laws }) => [one, ...laws]))]);
  const leads = turns.value.filter(({ norm: one }) => !kept.is(one));
  return together(
    leads.flatMap(({ norm: by, facts, laws, provisions, events, reversals }) => {
      const adoptions = adoptionsOf(bindings, given.whole(), by);
      if (!adoptions.ok) return [null];
      const its = adoptions.value.flatMap(({ adoption }) =>
        facts.some(({ fact }) => fact === adoption.id) ? [adoption] : [],
      );
      const taking = relationsAt(norms, given.whole(), by, "referential");
      return [
        ...[by, ...laws].map((one) => versionRests(state, kept, one, null, span)),
        ...provisions.flatMap(({ norm: one, path }) => [
          stoodRests(state, project, one, path, span, path === null),
          ...followedBy(state, one, daysAt(state, one, path, span, path === null)).map((other) =>
            versionRests(state, kept, other, null, span),
          ),
        ]),
        // The norms it takes in are among those told of here, and the passage that does so is its own.
        taking.ok
          ? papers(
              ...taking.value.flatMap(({ kind, from, to, cites }) =>
                kind === incorporates && from.norm === by && leading.has(to.norm) ? [cites] : [],
              ),
            )
          : null,
        its.flatMap(({ act }) => ("norm" in act && !kept.is(act.norm) ? [standard(act.norm)] : [])),
        papers(...facts.filter(({ fact }) => !theirs.has(fact))),
        ...events.map((event) => eventRests(state, event)),
        // That a vote was taken back is said by a letter of its own.
        reversals.flatMap(({ documents }) => documents.map((document) => ({ document }))),
        // Where the vote that did so enacted the next version, this tells what became of the one before.
        ...reversals.map(({ next }) => (next === null ? [] : versionRests(state, kept, next, null, span))),
      ];
    }),
  );
}

/** A finding on a held case can't be told outside: nothing of such a case is public. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
const findingRests = (on: DeterminationHeld["rests"][number]): readonly RestedOn[] | null => {
  if (on.from === "held") return null;
  if (on.from === "accepted") return [on.finding];
  return [{ kind: "published_case", case: on.at.case, edition: on.at.edition, finding: on.finding }];
};

/** The documents that count for a rule in its project: what was laid before a question of its list, looked through, or
 *  left out, with what shows why; and what says how the rule stood and of which bodies the office is part, whatever list
 *  it has or lacks. Held back from a case or not, each is among them. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function answersRests(state: State, held: DeterminationHeld, norm: NormShown): readonly RestedOn[] {
  const laid = (one: LaidShown): readonly string[] =>
    one.is === "stands" ? one.documents.flatMap(({ document }) => document ?? []) : [];
  const answers = norm.answers.flatMap((one) => [
    ...one.laid.flatMap(laid),
    ...one.leftOut.flatMap(({ what, shownBy: by }) => [
      ...("document" in what ? [what.document] : what.laid.documents.flatMap(({ document }) => document ?? [])),
      ...by.map(({ document }) => document),
    ]),
  ]);
  const stood = stoodAll(state, pairOf(held, norm));
  const all = new Set<string>([...answers, ...(stood?.rests ?? []), ...(stood?.partOf ?? [])]);
  return [...all].filter((one) => countsIn(state, held.project, one)).map((one) => ({ document: one as Id<string> }));
}
/** Leaves out what is held and doesn't count in the project: another project's paper moves nothing here, and nothing says
 *  so. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const countingIn = (state: State, project: Id<string>, all: readonly RestedOn[] | null): readonly RestedOn[] | null =>
  all?.filter((one) => {
    if ("document" in one) return !isHeld(state, one.document) || countsIn(state, project, one.document);
    if (!("kind" in one) || one.kind !== "standard") return true;
    const read = normDocuments(state.given.norms, state.given.whole(), one.norm);
    return !read.ok || read.value.every((document) => !isHeld(state, document) || countsIn(state, project, document));
  }) ?? null;

/** Which rules of a determination are asked about; `null` for all. */
export type Among = ((of: RuleOf) => boolean) | null;
/** What a determination rests on, as a case would state it: one of the project named, or, for `null`, of any. Of the rules
 *  that `isAmong` leaves out nothing is told, neither a paper nor that words of theirs were removed. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
export function determinationRests(
  state: State,
  project: Id<string> | null,
  id: string,
  isAmong: Among,
): readonly RestedOn[] | null {
  const read = heldWhole(state, id);
  if (read === null || (project !== null && read.project !== project)) return null;
  const { curedBy: _, cures: __, ...whole } = read;
  const its = whole.norms.filter(
    ({ norm, portion }) => isAmong?.({ determination: id as Id<string>, norm, portion }) ?? true,
  );
  const own = { ...whole, norms: its };
  const { act, rests, norms, cause } = own;
  const inProject = (all: readonly RestedOn[] | null) => countingIn(state, own.project, all);
  return together([
    removedOf(own),
    papers(...act.shownBy),
    attestedBy(state, own.project, act.event).map((document) => ({ document })),
    ...rests.map(findingRests),
    ...norms.flatMap((norm) => [
      answersRests(state, read, norm),
      inProject(forceRests(state, read, norm, spanOf(state, read, norm))),
      inProject(bindingRests(state, own.project, act.office, norm, spanOf(state, read, norm))),
      norm.questions.map((inquiry) => ({ kind: "inquiry", inquiry }) as const),
      norm.rows.flatMap(({ requires, did }): readonly RestedOn[] => [
        { document: requires.document },
        ...(did === null
          ? []
          : [
              isPiece(did)
                ? { document: did.piece.document }
                : { kind: "calculation" as const, calculation: did.calculation },
            ]),
      ]),
    ]),
    shownBy(cause?.shownBy ?? []),
  ]);
}
/** What an outcome carried rests on: what shows it, and the determinations it is of, or once their norms read otherwise
 *  those that may have shown it (`showedBy`). How large a harm was, and whom it
 *  reached, no case says, so that is not among it. A case has none but by the rule that it is of, so where the rules of a
 *  copy are given it rests on that one alone, whichever determination of its line showed it. */
export function outcomeRests(
  state: State,
  project: Id<string>,
  one: Carried | null,
  rules: readonly RuleOf[] | null,
): readonly RestedOn[] | null {
  if (one === null || one.project !== project) return null;
  // One whose words were removed for good is stated by no case, and nothing that may repeat them is shown.
  if (writtenIn(state, one.carried)("says")?.gone === "expunged") return null;
  const { effects, whole } = state.given;
  const { kind, id, statement } = one.of;
  // A sentence may repeat what the success itself said, which the outcome's own words leave standing.
  if (kind === "success")
    return together([wordsGone(state, id) ? [{ removed: true }] : [], shownBy(evidenceOf(state, id))]);
  const showed = showedBy(state, one);
  const isOf =
    (named: { readonly norm: string | null; readonly portion: string | null }): Among =>
    ({ norm, portion }) =>
      rules === null || (norm === named.norm && portion === named.portion);
  if (kind === "addressed") {
    const part = consequenceOf(effects, whole(), id);
    const said = part.ok ? part.value.addressed.find(({ why }) => why.act === statement) : undefined;
    if (!part.ok || said === undefined) return null;
    return together([
      removedOf([part.value.affected, part.value.measure, part.value.extent, said]),
      shownBy(said.shownBy),
      ...showed.breach.map((by) => determinationRests(state, project, by, isOf(part.value))),
    ]);
  }
  const cure = cureOf(effects, whole(), id);
  if (!cure.ok) return null;
  const { by } = cure.value;
  return together([
    removedOf(cure.value),
    ...showed.breach.map((id) => determinationRests(state, project, id, isOf(cure.value))),
    // What cured a breach may have been found in another project.
    ...("undone" in by
      ? [papers(by.undone)]
      : showed.cured.map((id) => determinationRests(state, null, id, isOf(cure.value)))),
  ]);
}
