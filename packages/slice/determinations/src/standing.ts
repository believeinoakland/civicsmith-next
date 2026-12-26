// How a determination stands: worked out at each read, from what is held now and what was pinned at the last look,
// whoever asks. Nothing here is stored but that a norm fell since a look, which a copy put back must still know.
import { parsePortionPath } from "@civicsmith/found-passages";
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { questionOf } from "@civicsmith/slice-inquiry";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import { officesReadFor } from "@civicsmith/substrate-organisations";
import { eventDateHeld, eventOf } from "@civicsmith/substrate-time";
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
import { declared, type Mark, mark, since } from "./moves.ts";
import { actDay, type Bound, boundBy, boundThroughout, leadsIn, normRefused, normThen, versionsIn } from "./norms.ts";
import { eventNow, isOffice, isOurs, normKey, sameNorm } from "./spelling.ts";
import { idOf, runIn, type State } from "./state.ts";
import { NORM_FELL } from "./tables.ts";
import { accept, refuse } from "./values.ts";

// ---- what stood at a look ----

/** What is pinned of a norm: its owners' answers, `null` where they couldn't be asked; how far the feeds went that tell
 *  what these turn on; the day of the act; what it turned on whether it was in force, and whether another version that
 *  the answer names was; what it turned on whether it bound the office; and how many offices had been read in the
 *  office's place by then. */
export type NormPin = {
  readonly then: NormThen | null;
  readonly mark: Mark;
  readonly day: ActDay;
  readonly forces: readonly Force[];
  readonly bound: Bound;
  readonly offices: number;
};
const officesRead = (state: State, office: string): readonly EntityId[] =>
  officesReadFor(state.given.organisations, office as EntityId);
/** What is pinned of the event: when it happened, and who took part as what. */
export type EventPin = { readonly when: JsonValue; readonly took: readonly string[] };
/** What is pinned of the question of a finding of ours: the conclusion it stood on, `null` for none; and how far the feed
 *  went that tells of what moves under it. */
export type QuestionPin = { readonly concluded: string | null; readonly mark: Mark };

const jsonOf = (pin: NormPin | EventPin | QuestionPin): string => canonicalJson(pin as unknown as JsonValue);
export const pinIn = <T extends NormPin | EventPin | QuestionPin>(pin: string): T => JSON.parse(pin) as T;

/** An event's participants, as they are compared: who and as what. */
export const tookPart = (
  participants: readonly { readonly entity: string; readonly role: string }[],
): readonly string[] => [...new Set(participants.map(({ entity, role }) => `${role} ${entity}`))].sort();
export function eventPinNow(state: State, event: string): EventPin {
  const read = eventOf(state.given.time, state.given.whole(), event);
  const when = eventDateHeld(state.given.time, event) as unknown as JsonValue;
  return { when, took: read.ok ? tookPart(read.value.participants) : [] };
}
/** The conclusion a question stands on, or `null` while it stands on none: one reopened and concluded anew stands on
 *  another. */
export function conclusionNow(state: State, question: string): string | null {
  const read = questionOf(state.given.inquiries, state.given.whole(), question);
  if (!read.ok || read.value.state !== "concluded" || read.value.conclusion === null) return null;
  const { version, digest, at } = read.value.conclusion;
  return canonicalJson([version, digest, at]);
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

export const stoodNow: StoodNow = (state, tx, stated, rests) => {
  const day = actDay(state, stated.event);
  const offices = officesRead(state, stated.office).length;
  const marked = mark(state, tx);
  const figures = stated.norms.flatMap(({ rows }) =>
    rows.flatMap(({ did }) => (did !== null && "calculation" in did ? [{ calculation: did.calculation }] : [])),
  );
  return [
    ...stated.norms.map((one) => {
      const then = normThenWhole(state, stated, one, day);
      const forces = [one.norm, ...versionsIn(one, then === null ? [] : [then]).others].map((version) =>
        forceOf(state, version, one.portion, day),
      );
      const bound = boundBy(state, one, stated, day);
      return {
        what: "norm" as const,
        name: normKey(one.norm, one.portion),
        pin: jsonOf({ then, mark: marked, day, forces, bound, offices }),
      };
    }),
    { what: "event" as const, name: stated.event, pin: jsonOf(eventPinNow(state, stated.event)) },
    ...figures.map((from) => ({ what: "figure" as const, name: figureName(from), pin: figurePin(state, from) })),
    ...rests.filter(isOurs).map(({ finding }) => ({
      what: "question" as const,
      name: finding,
      pin: jsonOf({ concluded: conclusionNow(state, finding), mark: marked }),
    })),
  ];
};

/** What stood of one thing at the latest look, or `null` for nothing. */
export const pinOf = (pins: readonly Pinned[], what: StoodWhat, name: string): string | null =>
  pins.find((one) => one.what === what && one.name === name)?.pin ?? null;

// ---- the fall of a norm ----

/** Everything that was done since a look to what a refusal of a norm would turn on, by its place in the feeds that tell
 *  it. What was done to another version of its instrument counts only where the norm itself may have been out of force,
 *  or overridden, for a while; and what was done to whom it binds only where nothing bound the office all the while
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
  if (Object.values(feeds).every(({ any }) => !any)) return read;
  const answers = [stood.then, now].filter((one) => one !== null);
  const day = actDay(state, act.event);
  const days = [stood.day, day];
  const dated = (events: readonly string[]) => feeds.dates.of(new Set(events)).map((at) => `dates ${at}`);
  const acted = dated([act.event]);
  const changed = changesSince(state, stood.mark, days, acted.length > 0);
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
    if (boundThroughout(state, norm, act, days, stood.bound, boundNow, isMoved)) return [];
    const { bound, leads } = leadsIn(norm, answers, bounds);
    return [
      ...[...new Set(leads.flatMap((lead) => [lead.norm, ...lead.laws]))].flatMap(ownMoved),
      ...dated(leads.flatMap((lead) => lead.events)),
      ...feeds.incorporations.of(bound).map((at) => `incorporations ${at}`),
      ...feeds.bindings.of(bound, isOffice(state, act.office)).map((at) => `bindings ${at}`),
    ];
  };
  return [
    ...new Set([
      ...acted,
      ...own.places,
      ...versions.flatMap((one) => forceMoved(one, true).places),
      ...feeds.norms.of(new Set(versions.map(declared))).map((at) => `norms ${at}`),
      ...(isBreach(norm) ? bindingMoved() : []),
    ]),
    ...read,
  ];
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

const same = (one: unknown, other: unknown): boolean =>
  canonicalJson(one as JsonValue) === canonicalJson(other as JsonValue);
/** Whether a call reads of a norm what holds of it: where it doesn't, something that bears on it is kept from the call,
 *  and nothing of the difference is told. */
export function readsAsItIs(showing: Parameters<StandingShown>[0], kept: DeterminationKept, norm: NormKept): boolean {
  const { state, ctx } = showing.eyes;
  if (!showing.eyes.sees(norm.norm) || !showing.eyes.sees(eventNow(state, kept.event))) return false;
  const day = actDay(state, kept.event);
  const seen = normThen(state, ctx, norm, kept, day);
  return same(seen.ok ? seen.value : null, normThenWhole(state, kept, norm, day));
}
export const standingShown: StandingShown = (showing, kept) => {
  const stands = standingOf(showing.eyes.state, kept);
  if (stands.is !== "undetermined") return stands;
  const told = stands.causes.filter((cause) => {
    const isSeen =
      "norm" in cause
        ? readsAsItIs(showing, kept, cause.norm)
        : showing.eyes.sees(isOurs(cause.finding) ? cause.finding.finding : cause.finding.work);
    if (!isSeen) showing.leaveOut();
    return isSeen;
  });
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
