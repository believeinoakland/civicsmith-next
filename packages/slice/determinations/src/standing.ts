// How a determination stands: worked out at each read, from what is held now and what was pinned at the last look,
// whoever asks. Nothing here is stored but that a norm fell since a look, which a copy put back must still know.
import { parsePortionPath } from "@civicsmith/found-passages";
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { questionOf } from "@civicsmith/slice-inquiry";
import {
  type AttestationId,
  dateGiven,
  type Event,
  eventDateHeld,
  eventOf,
  type LimitedTo,
  limitedTo,
  seenOrGone,
} from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { Eyes, Showing } from "./eyes.ts";
import { figureName, figurePin } from "./figures.ts";
import { findingNow } from "./findings.ts";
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
import { type Mark, mark, since } from "./moves.ts";
import { actDay, normFallsBy, normRefused, normThen, normTold, turnsOn } from "./norms.ts";
import { eventNow, isOurs, normKey, sameNorm } from "./spelling.ts";
import { idOf, runIn, type State } from "./state.ts";
import { NORM_FELL } from "./tables.ts";
import { accept, refuse } from "./values.ts";

// ---- what stood at a look ----

/** What is pinned of a norm: its owners' answers, `null` where they couldn't be asked; and how far the feeds went that
 *  tell what these turn on. */
export type NormPin = { readonly then: NormThen | null; readonly mark: Mark };
/** What an event tells of itself here: when it happened, and who took part as what. */
export type EventTold = { readonly when: JsonValue; readonly took: readonly string[] };
/** An attestation by which something was told, and who could see it then: neither is shown to anybody. */
type Witness = { readonly by: AttestationId; readonly to: LimitedTo };
/** What is pinned of the event: that, with what told when it happened, all of which a reader had to see to read so; and
 *  what told of each who took part, any one of which was enough. */
export type EventPin = EventTold & {
  readonly whenBy: readonly Witness[];
  readonly tookBy: Readonly<Record<string, readonly Witness[]>>;
};
/** What is pinned of the question of a finding of ours: the conclusion it stood on, `null` for none; and how far the feed
 *  went that tells of what moves under it. */
export type QuestionPin = { readonly concluded: string | null; readonly mark: Mark };

const jsonOf = (pin: NormPin | EventPin | QuestionPin): string => canonicalJson(pin as unknown as JsonValue);
export const pinIn = <T extends NormPin | EventPin | QuestionPin>(pin: string): T => JSON.parse(pin) as T;

const partOf = ({ entity, role }: { readonly entity: string; readonly role: string }): string => `${role} ${entity}`;
/** What an event tells, as it was read: its participants are compared by who and as what. */
const eventTold = (read: Event | null, when: Event["when"]): EventTold => ({
  when: when as unknown as JsonValue,
  took: [...new Set((read?.participants ?? []).map(partOf))].sort(),
});
const eventRead = (state: State, ctx: CallContext, event: string): Event | null => {
  const read = eventOf(state.given.time, ctx, event);
  return read.ok ? read.value : null;
};
/** What it tells now, by all that is held of it. */
export const eventToldNow = (state: State, event: string): EventTold =>
  eventTold(eventRead(state, state.given.whole(), event), eventDateHeld(state.given.time, event));
export function eventPinNow(state: State, event: string): EventPin {
  const { time, whole } = state.given;
  const read = eventRead(state, whole(), event);
  const told = eventToldNow(state, event);
  const witness = (by: AttestationId): Witness => ({ by, to: limitedTo(time, by) });
  const governs = (read?.attestations ?? []).filter((one) => one.governs).map(({ id }) => id);
  // One put off or canceled gives no day by its status, whatever day is stated of it.
  const status = told.when === null && read !== null && read.statusBy !== null ? [read.statusBy] : [];
  const tookBy: Record<string, Witness[]> = {};
  for (const one of read?.participants ?? []) (tookBy[partOf(one)] ??= []).push(witness(one.attestation));
  return { ...told, whenBy: [...new Set([...governs, ...status])].map(witness), tookBy };
}
const could = (state: State, ctx: CallContext, { by, to }: Witness): boolean =>
  seenOrGone(state.given.time, ctx, by, to);
/** Whether a call could read the day that stood of an event when it was pinned. */
export const readDay = (state: State, ctx: CallContext, { whenBy }: EventPin): boolean =>
  whenBy.every((one) => could(state, ctx, one));
/** Whether a call saw an event move since it was pinned, or, where it reads as it did then, saw it move and come
 *  back. A move is seen by who could read what stood before and reads what stands now: of a day or a person told by a
 *  document kept from it, a call hears nothing. Which attestation stood between, where it came back, is kept nowhere, so
 *  that is told only to who sees every one of the event; to another not even that something is withheld, by which they
 *  would learn that there is one they don't see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function eventMovedSeen(
  state: State,
  ctx: CallContext,
  event: string,
  stood: EventPin,
): "moved" | "back" | null {
  const read = eventRead(state, ctx, event);
  if (read === null) return null;
  const [now, seen] = [eventToldNow(state, event), eventTold(read, dateGiven(read))];
  const isSame = (one: unknown, other: unknown) =>
    canonicalJson(one as JsonValue) === canonicalJson(other as JsonValue);
  const readsDay = isSame(seen.when, now.when) && readDay(state, ctx, stood);
  const isDayMoved = !isSame(stood.when, now.when);
  const left = stood.took.filter((one) => !now.took.includes(one));
  const came = now.took.filter((one) => !stood.took.includes(one));
  if (isDayMoved && readsDay) return "moved";
  if (
    left.some((one) => stood.tookBy[one]?.some((by) => could(state, ctx, by))) ||
    came.some((one) => seen.took.includes(one))
  )
    return "moved";
  if (isDayMoved || left.length > 0 || came.length > 0 || !readsDay) return null;
  // Another day can have stood meanwhile only by another attestation.
  const seenOf = new Set(read.attestations.map(({ id }) => id));
  const all = eventRead(state, state.given.whole(), event)?.attestations ?? [];
  return seenOf.size > 1 && all.every(({ id }) => seenOf.has(id)) ? "back" : null;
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
  const marked = mark(state, tx);
  const figures = stated.norms.flatMap(({ rows }) =>
    rows.flatMap(({ did }) => (did !== null && "calculation" in did ? [{ calculation: did.calculation }] : [])),
  );
  return [
    ...stated.norms.map((one) => ({
      what: "norm" as const,
      name: normKey(one.norm, one.portion),
      pin: jsonOf({ then: normThenWhole(state, stated, one, day), mark: marked }),
    })),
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

/** Everything that was done since a look to what a refusal of a norm would turn on, by its place in the feeds that tell it.
 *  Most of the time nothing was done anywhere, and then nothing further is asked. */
export function normMovedSince(
  state: State,
  act: { readonly event: string },
  norm: NormKept,
  stood: NormPin,
  now: NormThen | null,
): readonly string[] {
  const feeds = {
    norms: since(state, "norms", stood.mark),
    bindings: since(state, "bindings", stood.mark),
    dates: since(state, "dates", stood.mark),
  };
  if (!feeds.norms.any && !feeds.bindings.any && !feeds.dates.any) return [];
  const turns = turnsOn(
    state,
    norm,
    [stood.then, now].filter((one) => one !== null),
  );
  const events = new Set([...turns.events, act.event, eventNow(state, act.event)]);
  return [
    ...feeds.norms.of(turns.norms).map((at) => `norms ${at}`),
    ...(turns.binding ? feeds.bindings.of(turns.norms) : []).map((at) => `bindings ${at}`),
    ...feeds.dates.of(events).map((at) => `dates ${at}`),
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

/** Whether a call is told that a norm fell: where what fells it reads to it as it is (`normTold`), as whom the norm binds
 *  though not whether it was in force. How a determination stands is one for every reader, so of any other fall it is
 *  told that the cause is withheld. One that was put back fell by whatever moved, so by all of it. */
function fallTold({ eyes }: Showing, kept: DeterminationKept, norm: NormKept): boolean {
  const { state, ctx } = eyes;
  if (!eyes.sees(norm.norm) || !eyes.sees(eventNow(state, kept.event))) return false;
  const { so, isSo } = normTold(state, ctx, norm, kept);
  if (!isSo.binds) return isSo.inForce && normFallsBy(norm.norm, so, "unclear") !== null;
  if (isSo.inForce) return true;
  if (norm.outcome === "noncompliant" && so.binds.answer !== "binds") return true;
  const stood = pinOf(stoodOf(state, kept.determination)?.pins ?? [], "norm", normKey(norm.norm, norm.portion));
  const moved = stood === null ? [] : normMovedSince(state, kept, norm, pinIn<NormPin>(stood), so);
  return moved.length > 1 && moved.every((one) => one.startsWith("bindings "));
}
export const standingShown: StandingShown = (showing, kept) => {
  const stands = standingOf(showing.eyes.state, kept);
  if (stands.is !== "undetermined") return stands;
  const told = stands.causes.filter((cause) => {
    const isSeen =
      "norm" in cause
        ? fallTold(showing, kept, cause.norm)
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
