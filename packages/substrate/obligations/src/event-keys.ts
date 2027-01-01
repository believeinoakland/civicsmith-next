// The keys by which one occurrence is known, where an event sets it off that others were joined into: a key is made of the
// event's id, so what was matched to the occurrence of an event is kept by the id that the event then had. Here is which
// of it counts for a call now that the events are one, and under which key a call's own match is kept. Another event's id
// stays in here: no answer, refusal or record names one.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { eventIdsSeen, limitedTo } from "@civicsmith/substrate-time";
import type { Match, ObligationId, OccurrenceKey, OccurrenceTrigger } from "../contract.ts";
import type { Corrects } from "./matches.ts";
import type { EventRests } from "./occurrences.ts";
import { text } from "./shapes.ts";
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
const isSince = (row: Row, at: string): boolean => Date.parse(text(row.made_at)) > Date.parse(at);

/** Of these rows, those that the call may hear of, and which of them an act on a later one corrected. What was matched to
 *  the occurrence of an event of which the call sees nothing is left out as though it weren't there, but for what was
 *  matched since the two became one. A match corrected the earlier ones of its own event; and of another, where the two
 *  were one by then. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
export function rowsFor(
  state: ObligationsState,
  ctx: CallContext,
  of: Occurring,
  rows: readonly Row[],
): { readonly rows: readonly Row[]; readonly corrects: Corrects } {
  if (rows.length === 0 || joinedInto(of).length === 0) return { rows, corrects: () => true };
  const ids = new Map<string, ReturnType<typeof eventIdsSeen>[number]>(
    eventIdsSeen(state.time, ctx, of.trigger.ref as never).map((one) => [keyOf(of, one.id), one]),
  );
  return {
    rows: rows.filter((row) => {
      const by = ids.get(keptUnder(row));
      return by !== undefined && (by.since === null || isSince(row, by.since));
    }),
    corrects: (later, earlier) => {
      const [own, other] = [keptUnder(later), ids.get(keptUnder(earlier))];
      const at = other === undefined ? undefined : ids.get(own)?.joined[other.id];
      return own === keptUnder(earlier) || (at !== undefined && isSince(later, at));
    },
  };
}

/** What must be seen, beside the event that sets it off, to be told of a match of the occurrence that the call reads: the
 *  documents of each attestation by which it does, any one of which is enough, those limited the least first. None
 *  (`null`) where whoever sees the event reads the match: nothing was joined into it, or the match was made after all
 *  that was. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function readBy(
  state: ObligationsState,
  ctx: CallContext,
  of: Occurring,
  { version, by, reason, at }: Match,
): readonly (readonly Id<string>[])[] | null {
  if (joinedInto(of).length === 0) return null;
  const row = rowsFor(state, ctx, of, matchRows(state, of, at)).rows.find(
    (one) =>
      one.taken_back === null &&
      one.made_at === at &&
      one.author === by &&
      one.reason === reason &&
      Number(one.version) === version,
  );
  const ids = eventIdsSeen(state.time, ctx, of.trigger.ref as never);
  const under = row && ids.find(({ id }) => keyOf(of, id) === keptUnder(row));
  if (row === undefined || under === undefined) return null;
  if (Object.values(under.joined).every((joined) => isSince(row, joined))) return null;
  const limits = (documents: readonly Id<string>[]) => documents.flatMap((one) => limitedTo(state.time, one)).length;
  return under.by
    .flatMap(({ since, documents }) => (since === null || isSince(row, since) ? [documents] : []))
    .toSorted((a, b) => limits(a) - limits(b));
}

/** The keys by which the call knows an occurrence: that of the event that stands, and of each joined into it of which it
 *  sees something, and saw it before. Any other is unknown to it, as one that never was. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const keysKnown = (state: ObligationsState, ctx: CallContext, of: Occurring): readonly string[] =>
  joinedInto(of).length === 0
    ? [keyOf(of)]
    : [keyOf(of), ...ownIds(state, ctx, of.trigger.ref).map((one) => keyOf(of, one))];

/** The ids of an event, by which all that was kept is the call's, the one that stands first where it is among them. */
export const ownIds = (state: ObligationsState, ctx: CallContext, event: string): readonly string[] =>
  eventIdsSeen(state.time, ctx, event as never).flatMap(({ id, since }) => (since === null ? [id] : []));

/** The key that a match of the call's is written under: that of an event of which it sees something itself, so that it
 *  has its match still once the two are parted again. */
export function keyWritten(state: ObligationsState, ctx: CallContext, of: Occurring): OccurrenceKey {
  const [own] = joinedInto(of).length === 0 ? [] : ownIds(state, ctx, of.trigger.ref);
  return keyOf(of, own);
}
