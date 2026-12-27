// How a determination stands: worked out at each read, from what is held now and what was pinned at the last look,
// whoever asks. Nothing here is stored but that a norm fell since a look, which a copy put back must still know.
import { parsePortionPath } from "@civicsmith/found-passages";
import { canonicalJson, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import { originalsOf, wholeExpunging } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import { officesReadFor } from "@civicsmith/substrate-organisations";
import { eventDateHeld, eventMovesGone, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";
import { figureName, figurePin } from "./figures.ts";
import { findingNow } from "./findings.ts";
import { changesSince, type Force, forceOf, ownOf } from "./forces.ts";
import type {
  ActDay,
  BreachReadUnder,
  Cause,
  HarmReadUnder,
  NormThen,
  StandingOf,
  StandingShown,
  StoodNow,
} from "./forms.ts";
import { goneFacts, isNews } from "./gone.ts";
import { type Grounds, groundsOf } from "./grounds.ts";
import {
  type ConsequenceKept,
  type DeterminationKept,
  latestLook,
  lineOf,
  type NormKept,
  type Pinned,
  partsRecordedOn,
  replacedBy,
  restsAt,
  type StoodWhat,
  stoodOf,
  supersededBy,
} from "./kept.ts";
import { declared, lastOf, type Mark, mark, REMOVED, type Since, since } from "./moves.ts";
import {
  actDay,
  type Bound,
  boundBy,
  boundThroughout,
  leadsIn,
  type Naming,
  namingOf,
  normRefused,
  normThen,
  versionsIn,
} from "./norms.ts";
import type { QuestionPin } from "./questions.ts";
import { isOffice, isOurs, normKey, sameNorm } from "./spelling.ts";
import { idOf, runIn, type State } from "./state.ts";
import { NORM_FELL } from "./tables.ts";
import { accept, refuse } from "./values.ts";

// ---- what stood at a look ----

/** What is pinned of a norm: what its owners' answers name, `null` where they couldn't be asked; how far the feeds went
 *  that tell what these turn on; what it turned on whether it was in force, and whether another version that the answer
 *  names was; what it turned on whether it bound the office; by what a change of it is told later (`grounds.ts`); how
 *  many offices had been read in the office's place by then; and the adoptions and impositions that were gone by then
 *  though no feed told it (`gone.ts`). It holds ids alone and no day, since a document that states one may go. */
// canon:2fvj3r — Expunging
export type NormPin = {
  readonly named: Naming | null;
  readonly mark: Mark;
  readonly forces: readonly Force[];
  readonly bound: Bound;
  readonly grounds: Grounds;
  readonly offices: number;
  readonly gone: readonly string[];
};
const officesRead = (state: State, office: string): readonly EntityId[] =>
  officesReadFor(state.given.organisations, office as EntityId);
const jsonOf = (pin: NormPin | QuestionPin): string => canonicalJson(pin as unknown as JsonValue);
export const pinIn = <T extends NormPin | QuestionPin>(pin: string): T => JSON.parse(pin) as T;

/** An event's participants, as they are compared: who and as what. */
export const tookPart = (
  participants: readonly { readonly entity: string; readonly role: string }[],
): readonly string[] => [...new Set(participants.map(({ entity, role }) => `${role} ${entity}`))].sort();
/** When an event happened and who took part as what, for a stamp. It is kept nowhere. */
export function eventReads(state: State, event: string): readonly unknown[] {
  const read = eventOf(state.given.time, state.given.whole(), event);
  return [eventDateHeld(state.given.time, event), read.ok ? tookPart(read.value.participants) : []];
}

export const normThenWhole = (
  state: State,
  act: { readonly event: string; readonly office: string },
  norm: Pick<NormKept, "norm" | "portion">,
  day: ActDay,
): NormThen | null => {
  const then = normThen(state, state.given.whole(), norm, act, day);
  return then.ok ? then.value : null;
};

export const stoodNow: StoodNow = (eyes, tx, stated, rests, questions) => {
  const { state } = eyes;
  const day = actDay(state, stated.event);
  const offices = officesRead(state, stated.office).length;
  const marked = mark(state, tx);
  const figures = stated.norms.flatMap(({ rows }) =>
    rows.flatMap(({ did }) => (did !== null && "calculation" in did ? [{ calculation: did.calculation }] : [])),
  );
  return [
    ...stated.norms.map((one) => {
      const then = normThenWhole(state, stated, one, day);
      const named = then === null ? null : namingOf(then);
      const forces = [one.norm, ...versionsIn(one, named === null ? [] : [named]).others].map((version) =>
        forceOf(state, version, one.portion, day),
      );
      const bound = boundBy(state, one, stated, day);
      const grounds = groundsOf(state, state.given.whole(), one, stated.office);
      const leads = [...new Set(grounds.grounds.map(({ lead }) => lead))];
      const gone = goneFacts(state, stated.office, leads).map(({ thing }) => thing);
      return {
        what: "norm" as const,
        name: normKey(one.norm, one.portion),
        pin: jsonOf({ named, mark: marked, forces, bound, grounds, offices, gone }),
      };
    }),
    ...figures.map((from) => ({ what: "figure" as const, name: figureName(from), pin: figurePin(state, from) })),
    ...rests.filter(isOurs).map(({ finding }) => ({
      what: "question" as const,
      name: finding,
      pin: jsonOf(questions.pinOf(eyes, finding)),
    })),
  ];
};

/** What stood of one thing at the latest look, or `null` for nothing. */
export const pinOf = (pins: readonly Pinned[], what: StoodWhat, name: string): string | null =>
  pins.find((one) => one.what === what && one.name === name)?.pin ?? null;

// ---- the fall of a norm ----

/** A document that something went with, by a time, as one change: a letter that stays, a passage of which was removed, is
 *  one for each time that its file gave way, and one more once it goes itself. */
function goingOf({ given: { record } }: State, document: string, by: string): string {
  const { gone } = originalsOf(record, idOf(document));
  const whole = gone.length === 0 ? null : wholeExpunging(record, idOf(document));
  const times = [...gone, ...(whole === null ? [] : [whole])].filter(({ at }) => at <= by).length;
  return `${REMOVED} ${document} ${times}`;
}
/** The changes among those at these places: each document that went once (`goingOf`), whichever of what it stated bears on
 *  a norm and however many went with it; and each change that went with none. What a feed tells of an expunging names the document;
 *  and of a move of an event, its owner says by the going of which documents it was set off, if by any. By itself a
 *  removal leaves less known of when a norm was in force, and never puts one out of force. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:tnxf4b — The removal of cited material is never silent
function changesAt(
  state: State,
  feeds: { readonly norms: Since; readonly dates: Since },
  places: readonly string[],
): readonly string[] {
  const goneBy = (place: string): readonly string[] => {
    const position = Number(lastOf(place));
    if (place.startsWith("norms "))
      return feeds.norms
        .at(position)
        .flatMap(({ thing, at }) => (thing.startsWith(`${REMOVED} `) ? [goingOf(state, lastOf(thing), at)] : []));
    if (!place.startsWith("dates ")) return [];
    const moves = feeds.dates.at(position).map(({ thing, at }) => ({ source: idOf(thing), at: at as Instant }));
    return eventMovesGone(state.given.time, moves).flatMap((gone, n) =>
      gone.map((document) => goingOf(state, document, moves[n]?.at ?? "")),
    );
  };
  const changes = places.flatMap((place) => {
    const by = goneBy(place);
    return by.length === 0 ? [place] : by;
  });
  return [...new Set(changes)];
}

/** Everything that was done since a look to what a refusal of a norm would turn on, each change once (`changesAt`). What
 *  was done to another version of its instrument counts only where the norm itself may have been out of force, or
 *  overridden, for a while; and what was done to whom it binds only where nothing bound the office all the while
 *  (`boundThroughout`). No feed tells that the office came to be read as another: each time since is counted by itself.
 *  Most of the time nothing was done anywhere, and then nothing further is asked. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
export function normMovedSince(
  state: State,
  act: { readonly event: string; readonly office: string },
  norm: NormKept,
  stood: NormPin,
  now: NormThen | null,
): readonly string[] {
  const feeds = {
    norms: since(state, "norms", stood.mark),
    incorporations: since(state, "incorporations", stood.mark),
    bindings: since(state, "bindings", stood.mark),
    dates: since(state, "dates", stood.mark),
  };
  const offices = isBreach(norm) ? officesRead(state, act.office).slice(stood.offices) : [];
  const read = offices.map((_, n) => `office ${n}`);
  if (read.length === 0 && Object.values(feeds).every(({ any }) => !any)) return read;
  const answers = [stood.named, now === null ? null : namingOf(now)].filter((one) => one !== null);
  const day = actDay(state, act.event);
  const dated = (events: readonly string[]) => feeds.dates.of(new Set(events)).map((at) => `dates ${at}`);
  const acted = dated([act.event]);
  const changed = changesSince(state, stood.mark, day, acted.length > 0);
  const forceMoved = (version: NormId, isKnownAsked: boolean) =>
    changed.force(
      stood.forces.find((one) => one.norm === version),
      forceOf(state, version, norm.portion, day),
      isKnownAsked,
    );
  // That it isn't known whether a norm was in force is a reason to refuse a breach alone.
  const own = forceMoved(norm.norm, isBreach(norm));
  const { others, isAnother } = versionsIn(norm, answers);
  const versions = own.mayFail || isAnother ? others : [];
  const bindingMoved = (): readonly string[] => {
    const boundNow = boundBy(state, norm, act, day);
    const bounds = [stood.bound, boundNow];
    const ownMoved = (one: NormId) =>
      changed.own(
        stood.bound.owns.find((its) => its.norm === one),
        boundNow.owns.find((its) => its.norm === one) ?? ownOf(state, one, null, day),
        true,
      );
    const isMoved = {
      force: (one: NormId) => ownMoved(one).length > 0,
      incorporation: (one: string) => feeds.incorporations.of(new Set([one])).length > 0,
      event: (one: string) => dated([one]).length > 0,
    };
    // Which day the act had at the look isn't kept, so of one that was moved since nothing says what bound it then.
    if (acted.length === 0 && boundThroughout(state, norm, act, day, stood.bound, boundNow, isMoved)) return [];
    const { bound, leads } = leadsIn(norm, answers, bounds);
    // One that went with a document is in no read any more, and its feed may tell nothing of it, or not yet.
    const standing = new Set<string>(boundNow.by.flatMap(({ facts }) => facts));
    const gone = stood.bound.by
      .filter((lead) => bound.has(lead.norm))
      .flatMap(({ facts }) => facts.filter((one) => !standing.has(one)))
      .filter((fact) => feeds.bindings.of(new Set([fact])).length === 0);
    return [
      ...[...new Set(leads.flatMap((lead) => [lead.norm, ...lead.laws]))].flatMap(ownMoved),
      ...dated(leads.flatMap((lead) => lead.events)),
      ...feeds.incorporations.of(bound).map((at) => `incorporations ${at}`),
      ...feeds.bindings
        .of(bound, isOffice(state, act.office))
        .filter(isNews(feeds.bindings, stood.gone))
        .map((at) => `bindings ${at}`),
      ...gone.map((fact) => `gone ${fact}`),
    ];
  };
  const places = [
    ...new Set([
      ...acted,
      ...own.places,
      ...versions.flatMap((one) => forceMoved(one, true).places),
      ...feeds.norms.of(new Set(versions.map(declared))).map((at) => `norms ${at}`),
      ...(isBreach(norm) ? bindingMoved() : []),
    ]),
  ];
  return [...changesAt(state, feeds, places), ...read];
}
/** The norms that fell since the last look: which `determine` would refuse now with the outcome found; or whose answers
 *  were moved more than once since, so that one may have been put back; or which the consumer saw fallen. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export function fallenNorms(state: State, kept: DeterminationKept): readonly NormKept[] {
  const look = latestLook(state, kept.determination).act;
  const noted = new Set(state.rows(sql`SELECT place FROM ${NORM_FELL} WHERE act = ${look}`).map((row) => row.place));
  const day = actDay(state, kept.event);
  const pins = stoodOf(state, kept.determination)?.pins ?? [];
  return kept.norms.filter((one) => {
    if (noted.has(one.place) || normRefused(state, kept, one, day) !== null) return true;
    const stood = pinOf(pins, "norm", normKey(one.norm, one.portion));
    if (stood === null) return false;
    return normMovedSince(state, kept, one, pinIn<NormPin>(stood), normThenWhole(state, kept, one, day)).length > 1;
  });
}
/** Keeps that these norms fell since the last look, for the consumer: a copy put back has the note, and not all that the
 *  feeds told. */
export function noteFallen(state: State, tx: Transaction, kept: DeterminationKept): void {
  const look = latestLook(state, kept.determination).act;
  for (const { place } of fallenNorms(state, kept))
    runIn(
      tx,
      sql`INSERT INTO ${NORM_FELL} (determination, act, place, at) VALUES (${kept.determination}, ${look}, ${place}, ${state.instant()}) ON CONFLICT DO NOTHING`,
    );
}

// ---- how it stands ----

/** The states of a determination, the first that fits: the table of the contract's head. */
const STATES = Object.freeze({
  superseded: (state: State, kept: DeterminationKept) => {
    const by = supersededBy(state, kept.determination);
    return by === null ? null : ({ is: "superseded", by } as const);
  },
  undetermined: (state: State, kept: DeterminationKept) => {
    const rests = restsAt(state, latestLook(state, kept.determination).act);
    const causes: readonly Cause[] = [
      ...rests.flatMap(({ pin }) => {
        const { named, because } = findingNow(state, pin);
        return because.map((one) => ({ because: one, finding: named }));
      }),
      ...fallenNorms(state, kept).map((norm) => ({ because: "norm_moved", norm }) as const),
    ];
    return causes.length === 0 ? null : ({ is: "undetermined", causes } as const);
  },
  live: () => ({ is: "live" }) as const,
});
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:8ghvb1 — Undetermined is a first-class answer
export const standingOf: StandingOf = (state, kept) =>
  STATES.superseded(state, kept) ?? STATES.undetermined(state, kept) ?? STATES.live();

// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
// canon:cyhzyr — Matter
export const standingShown: StandingShown = ({ eyes }, kept) => {
  const stands = standingOf(eyes.state, kept);
  if (stands.is !== "undetermined") return stands;
  // That it reads undetermined is one answer for everybody, and so is why: what is named is a finding or a norm that
  // the determination shows to whoever sees it, and never what moved it.
  const told = stands.causes.filter((cause) =>
    eyes.sees("norm" in cause ? cause.norm.norm : isOurs(cause.finding) ? cause.finding.finding : cause.finding.work),
  );
  return { is: "undetermined", because: [...new Set(told.map(({ because }) => because))] };
};

// ---- where a breach is read ----

export const isBreach = ({ outcome }: Pick<NormKept, "outcome">): boolean => outcome === "noncompliant";
/** The last of a line that found an outcome of a norm, or `null`. */
export const lastFinding = (
  line: readonly DeterminationKept[],
  norm: { readonly norm: string; readonly portion: string | null },
  outcome: C.NormOutcome,
): DeterminationKept | null =>
  line.findLast(({ norms }) => norms.some((one) => one.outcome === outcome && sameNorm(one, norm))) ?? null;
export const breachReadUnder: BreachReadUnder = (line, norm) => lastFinding(line, norm, "noncompliant");
/** Every part of harm read under a determination, the replaced ones with it, the oldest first. */
export const harmEverUnder = (state: State, kept: DeterminationKept): readonly ConsequenceKept[] => {
  const line = lineOf(state, kept.line);
  return line
    .flatMap(({ determination }) => partsRecordedOn(state, determination))
    .filter((part) => breachReadUnder(line, part)?.determination === kept.determination)
    .sort((one, other) => one.n - other.n);
};
export const harmReadUnder: HarmReadUnder = (state, kept) =>
  harmEverUnder(state, kept).filter(({ consequence }) => replacedBy(state, consequence) === null);

type BreachRefused = C.DeterminationSuperseded | C.DeterminationUnsettled | C.NotABreach;
/** The breach that an act on a determination is about, or why it can't be acted on there: a later one of the line finds
 *  it, which is named; the determination has to be looked at again first; or it finds no such breach that the call may
 *  see. One that was superseded by a determination that doesn't find the breach is still acted on. */
export function breachActedOn(
  eyes: Eyes,
  kept: DeterminationKept,
  { norm, portion }: { readonly norm: string; readonly portion: string | null },
): Outcome<NormKept, BreachRefused, OffendingItems> {
  const { state } = eyes;
  const path = portion === null ? null : parsePortionPath(portion);
  const named = path?.ok === false || !eyes.sees(norm) ? null : { norm, portion: path?.path ?? null };
  const last = named === null ? null : breachReadUnder(lineOf(state, kept.line), named);
  if (last !== null && last.n > kept.n) return refuse("determination_superseded", { items: [last.determination] });
  if (standingOf(state, kept).is === "undetermined")
    return refuse("determination_unsettled", { items: [kept.determination] });
  const breach =
    named === null || last?.determination !== kept.determination
      ? undefined
      : kept.norms.find((one) => isBreach(one) && sameNorm(one, named));
  return breach === undefined ? refuse("not_a_breach", { items: [idOf(norm)] }) : accept(breach);
}

/** Whether a determination carries a claim of a breach now. */
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
export function breachStandsOf(state: State, kept: DeterminationKept): C.BreachStands {
  const { is } = standingOf(state, kept);
  if (is !== "live") return { is };
  const norms = kept.norms.filter(isBreach).map(({ norm, portion }) => ({ norm, portion }));
  return norms.length === 0 ? { is: "no_breach" } : { is: "live", norms };
}
