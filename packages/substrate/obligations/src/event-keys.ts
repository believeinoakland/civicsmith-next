// The keys by which one occurrence is known, where an event sets it off that others were joined into: a key is made of the
// event's id, so what was matched to the occurrence of an event is kept by the id that the event then had. Here is which
// of it counts for a call now that the events are one, and under which key a call's own match is kept; and whether a call
// knew an event by a paper that it had as something was matched. Another event's id stays in here: no answer, refusal or
// record names one. So too whether a call could read a money fact then.
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { factSeenSince } from "@civicsmith/substrate-money";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import {
  type Event,
  eventIdsSeen,
  eventKnownAs,
  eventLost,
  eventOf,
  eventWithdrawn,
  knownBy,
  limitedTo,
} from "@civicsmith/substrate-time";
import type { Match, ObligationId, OccurrenceKey, OccurrenceTrigger } from "../contract.ts";
import type { Corrects } from "./matches.ts";
import type { EventRests } from "./occurrences.ts";
import { text, textOrNull } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { MATCH } from "./tables.ts";

/** What sets an occurrence of an obligation off, and, where that is an event, what it rests on as it was read. */
export type Occurring = {
  readonly obligation: string;
  readonly trigger: Pick<OccurrenceTrigger, "kind" | "ref">;
  readonly resting: Pick<EventRests, "aliases"> | null;
};

/** The ids of the events joined into the one that sets it off, whoever sees something of them. */
const joinedInto = ({ trigger, resting }: Occurring): readonly string[] =>
  trigger.kind === "event" ? (resting?.aliases ?? []).filter((one) => one.startsWith("EVT-")) : [];

/** What an event that an op answered went by: its old acts, and every event joined into it, where the answer names only
 *  those that the call knew. */
export const allIdsOf = (state: ObligationsState, ctx: CallContext, { id, aliases }: Event): readonly string[] => [
  ...new Set([...aliases, ...eventIdsSeen(state.time, ctx, id).flatMap((one) => (one.id === id ? [] : [one.id]))]),
];

const keyOf = ({ obligation, trigger }: Occurring, ref: string = trigger.ref): OccurrenceKey =>
  occurrenceKeyOf(obligation as ObligationId, trigger.kind, ref);

/** The key that a match, or what took one back, was written under. */
export const keptUnder = (row: Row): string => text(row.kept_under ?? row.occurrence);

/** Every match made of an occurrence on or before the instant, and of what took one back, the latest first, whoever may
 *  hear of it (`rowsFor`); each as one of the occurrence of the event that stands. */
export function matchRows(state: ObligationsState, of: Occurring, asOf: string): readonly Row[] {
  const under = (key: string): readonly Row[] =>
    state.rows(
      sql`SELECT * FROM ${MATCH} WHERE obligation = ${of.obligation} AND occurrence = ${key} AND made_at <= ${asOf} ORDER BY seq DESC`,
    );
  const key = keyOf(of);
  const others = joinedInto(of);
  if (others.length === 0) return under(key);
  return [key, ...others.map((one) => keyOf(of, one))]
    .flatMap(under)
    .sort((a, b) => Number(b.seq) - Number(a.seq))
    .map((row) => ({ ...row, kept_under: text(row.occurrence), occurrence: key }));
}

/** Whether something was made after an instant for sure. Ours are written to the second and those of events more finely,
 *  so they are compared as times and never as text: one of the same second counts as made before. */
const isSince = (made: unknown, at: string): boolean => Date.parse(text(made)) > Date.parse(at);

/** Whether the call sees, or saw, a paper that an event had when something was matched to it, or to a duty that it set off;
 *  of a match whose time isn't given, always. One added later opens none made before, and a joining neither. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function wasSeen(state: ObligationsState, ctx: CallContext, event: string, made: string | null): boolean {
  if (made === null) return true;
  const one = eventIdsSeen(state.time, ctx, event as never).find(({ id }) => id === event);
  return one !== undefined && (one.since === null || isSince(made, one.since));
}

/** Whether the call could read a money fact when something was matched by it, as `wasSeen` has it of an event: not one of a
 *  table's row that it came to read only since; `null` where it may not see the fact. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function factWasSeen(
  state: ObligationsState,
  ctx: CallContext,
  fact: Id<string>,
  made: string | null,
): boolean | null {
  const told = factSeenSince(state.money, ctx, fact);
  return told === null ? null : told.since === null || made === null || isSince(made, told.since);
}

/** When a match by these facts is held as made: the instant given; or, where the call came to read one of them within that
 *  very second, the next, as `keptAt` of `substrate/time` has it of events: else whoever made it would never read it, and
 *  what they paid by it would stay owed to them. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
export function keptSince(
  state: ObligationsState,
  ctx: CallContext,
  facts: readonly Id<string>[],
  at: Instant,
): Instant {
  const next = facts.flatMap((fact) => {
    const since = factSeenSince(state.money, ctx, fact)?.since ?? null;
    return since === null ? [] : [(Math.floor(Date.parse(since) / 1000) + 1) * 1000];
  });
  return next.every((one) => one <= Date.parse(at)) ? at : instantAt(Math.max(...next), "second");
}

/** Whether a match is of an event of which all that the call saw had been withdrawn as another, which it reads, was joined
 *  into it: it keeps the duty from being called late as before, and no day is read by its event's id, which is that
 *  other's since. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const isLost = (
  state: ObligationsState,
  ctx: CallContext,
  { event, at }: Pick<Match, "event"> & { readonly at?: string },
): boolean => event !== null && eventLost(state.time, ctx, event, (at ?? null) as Instant | null) === "withdrawn";

/** A match as answered: with the id that its event stands under, and no other's; or, of one of which the call sees only what
 *  was withdrawn, with the id that it had then, since only who still sees it can have joined it to another. None of one
 *  that is lost (`isLost`), since its event's id would name the other. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function asStands(state: ObligationsState, ctx: CallContext, match: Match): Match | null {
  if (match.event === null) return match;
  if (isLost(state, ctx, match)) return null;
  const [withdrawn] = eventWithdrawn(state.time, ctx, match.event);
  const [stands] = withdrawn === undefined ? eventIdsSeen(state.time, ctx, match.event) : [];
  return { ...match, event: withdrawn?.event ?? stands?.id ?? match.event };
}

/** Of these rows, those that the call may hear of, and which of them an act on a later one corrected. What was matched
 *  before the event that sets it off had a paper that the call sees, or saw, or before that one was joined into it, is
 *  left out as though it weren't there. A match corrected the earlier ones of its own event; and of another, where the two
 *  were one by then. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
export function rowsFor(
  state: ObligationsState,
  ctx: CallContext,
  of: Occurring,
  rows: readonly Row[],
): { readonly rows: readonly Row[]; readonly corrects: Corrects } {
  if (rows.length === 0 || of.trigger.kind !== "event") return { rows, corrects: () => true };
  const ids = new Map<string, ReturnType<typeof eventIdsSeen>[number]>(
    eventIdsSeen(state.time, ctx, of.trigger.ref as never).map((one) => [keyOf(of, one.id), one]),
  );
  return {
    rows: rows.filter((row) => {
      const by = ids.get(keptUnder(row));
      return by !== undefined && (by.since === null || isSince(row.made_at, by.since));
    }),
    corrects: (later, earlier) => {
      const [own, other] = [keptUnder(later), ids.get(keptUnder(earlier))];
      const at = other === undefined ? undefined : ids.get(own)?.joined[other.id];
      return own === keptUnder(earlier) || (at !== undefined && isSince(later.made_at, at));
    },
  };
}

/** Of several ways to see one thing, each the documents it takes, those held still and limited the least first. */
export function openFirst(
  state: ObligationsState,
  ctx: CallContext,
  ways: readonly (readonly Id<string>[])[],
): readonly (readonly Id<string>[])[] {
  const gone = (documents: readonly Id<string>[]) => documents.filter((one) => !state.sees(ctx, one)).length;
  const limits = (documents: readonly Id<string>[]) => documents.flatMap((one) => limitedTo(state.time, one)).length;
  return ways.toSorted((a, b) => gone(a) - gone(b) || limits(a) - limits(b));
}

/** By which documents the call knew an event as something was kept by that id of it, the most open first: any one of these
 *  ways is enough. Who knew none of the ids that something was kept by is answered another that they knew (`eventKnownAs`),
 *  so of each id that is answered as this one the ways are asked too: of three events joined one after another these may be
 *  others. Where the ids that it was kept by are known (`kept`), of those alone. None where no other was joined into it, also of one of which the call sees only what was withdrawn. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function waysKnown(
  state: ObligationsState,
  ctx: CallContext,
  event: string,
  at: Instant | null,
  kept: readonly Id<string>[] = [],
): readonly (readonly (readonly Id<string>[])[])[] {
  const read = eventOf(state.time, ctx, event);
  if (read.ok && !read.value.aliases.some((one) => one.startsWith("EVT-"))) return [];
  const ids = eventIdsSeen(state.time, ctx, event as Id<string>);
  if (!ids.some(({ joined }) => Object.keys(joined).length > 0)) return [];
  const isIt = (id: Id<string>): boolean => eventKnownAs(state.time, ctx, id) === event;
  const own = [...new Set(kept)].filter(isIt);
  const all = [event as Id<string>, ...ids.flatMap(({ id }) => (id !== event && isIt(id) ? [id] : []))];
  return (own.length > 0 ? own : all)
    .map((id) => openFirst(state, ctx, knownBy(state.time, ctx, id, at)))
    .filter((ways) => ways.length > 0);
}

/** What must be seen, beside the event that sets it off and the one matched, to be told of a match of the occurrence that
 *  the call reads: of each of the two, the documents of each attestation by which the call does, any one of which is
 *  enough, those held still and limited the least first. None for an event of one paper, which whoever sees it sees. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function readBy(
  state: ObligationsState,
  ctx: CallContext,
  of: Occurring,
  { version, by, reason, at }: Match,
): readonly (readonly (readonly Id<string>[])[])[] {
  const row = rowsFor(state, ctx, of, matchRows(state, of, at)).rows.find(
    (one) =>
      one.taken_back === null &&
      one.made_at === at &&
      one.author === by &&
      one.reason === reason &&
      Number(one.version) === version,
  );
  if (row === undefined) return [];
  const ways = (event: string, isIt: (id: string) => boolean) =>
    openFirst(
      state,
      ctx,
      (eventIdsSeen(state.time, ctx, event as never).find(({ id }) => isIt(id))?.by ?? []).flatMap(
        ({ since, documents }) => (since === null || isSince(row.made_at, since) ? [documents] : []),
      ),
    );
  const met = textOrNull(row.event);
  return [
    ...(of.trigger.kind === "event" ? [ways(of.trigger.ref, (id) => keyOf(of, id) === keptUnder(row))] : []),
    ...(met === null ? [] : [ways(met, (id) => id === met)]),
  ];
}

/** The keys by which the call knows an occurrence: that of the event that stands, and of each joined into it of which it
 *  sees something, and saw it before. Any other is unknown to it, as one that never was. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const keysKnown = (state: ObligationsState, ctx: CallContext, of: Occurring): readonly string[] =>
  joinedInto(of).length === 0
    ? [keyOf(of)]
    : [keyOf(of), ...ownIds(state, ctx, of.trigger.ref).map((one) => keyOf(of, one))];

/** The ids of an event, by each of which the call knew it before it was one with another, the one that stands first where
 *  it is among them. */
export const ownIds = (state: ObligationsState, ctx: CallContext, event: string): readonly string[] =>
  eventIdsSeen(state.time, ctx, event as never).flatMap(({ id, since, joined }) =>
    since === null || Object.values(joined).every((at) => isSince(at, since)) ? [id] : [],
  );

/** The key that a match of the call's is written under: that of an event of which it sees something itself, so that it
 *  has its match still once the two are parted again. */
export function keyWritten(state: ObligationsState, ctx: CallContext, of: Occurring): OccurrenceKey {
  const [own] = joinedInto(of).length === 0 ? [] : ownIds(state, ctx, of.trigger.ref);
  return keyOf(of, own);
}
