// What is answered of one arrival by its name, to the package that keeps by which arrival something came: which arrivals
// of a document a person gave, and whether whoever gave one of them has taken it back.
import type { ArrivalId, DocumentUnknown } from "@civicsmith/intake-capture";
import type { Audience } from "@civicsmith/intake-inbox";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ArrivalGiven, ArrivalUnknown, Sources, Withdrawn, WithdrawnTold } from "../contract.ts";
import { isHeld, waitingSince } from "./attribution.ts";
import { Consents } from "./history.ts";
import { arrivalBy, type Behind, type ByCopy, isNoPerson, originOf, sourceOf } from "./origin.ts";
import { accept, refuse } from "./outcome.ts";
import { idOf, SourcesState } from "./state.ts";
import { dayOf, msOf } from "./values.ts";
import { ownSession, seesHeld, senderHeld, View } from "./view.ts";

const isGiven = ({ arrival, gave }: Behind): boolean => arrival !== null && !isNoPerson(gave);
/** When an arrival reached the team: a knock's, as it came in; `null` for one whose item isn't kept. */
const reachedOf = ({ item, throughInbox, at }: Behind): Instant | null =>
  item !== null ? item.received : throughInbox ? null : at;

const givenIn = (ctx: CallContext, one: Behind, fromCopy: ByCopy): readonly ArrivalGiven[] =>
  !isGiven(one)
    ? []
    : [
        {
          arrival: one.arrival as ArrivalId,
          of: idOf<"INFO">(one.document),
          at: one.at,
          reached: reachedOf(one),
          throughInbox: one.throughInbox,
          own: one.broughtBy === ctx.caller,
          fromCopy,
          gave: one.gave === "unstated" ? "unstated" : "person",
        },
      ];

// canon:d5fzkw — Source and disclosure
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function arrivalsGiven(
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
): Outcome<{ readonly arrivals: readonly ArrivalGiven[]; readonly whole: boolean }, DocumentUnknown> {
  const state = SourcesState.of(sources);
  if (!ownSession(state, ctx) || !seesHeld(state, ctx, document)) return refuse("document_unknown");
  const view = new View(state, ctx);
  const { origins, byCopy, arrivals, whole } = originOf(state, document, { untold: true });
  return accept({
    arrivals: arrivals
      .filter((one) => view.document(one.document))
      .flatMap((one) => givenIn(ctx, one, byCopy.get(one.document) ?? null)),
    whole: whole && origins.every((origin) => view.document(origin)),
  });
}

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export function daysGiven(
  sources: Sources,
  document: Id<string>,
): { readonly days: readonly string[]; readonly whole: boolean } {
  const { arrivals, whole } = originOf(SourcesState.of(sources), document, { untold: true });
  const instants = arrivals.filter(isGiven).flatMap((one) => [one.at, reachedOf(one)]);
  const days = instants.flatMap((at) => (at === null ? [] : [dayOf(at)]));
  return { days: [...new Set(days)].sort(), whole: whole && !instants.includes(null) };
}

/** The instant from which an arrival was given, in milliseconds. An item's file was given when the item came; what a
 *  member brought in, no later than they brought it; and what came as an item that is not kept, at any time before it
 *  was pulled, so that no withdrawal is passed over for want of knowing. */
function givenSince({ item, at, throughInbox }: Behind, given: Instant | null): number {
  if (item !== null) return msOf(item.received);
  if (given === null) return throughInbox ? 0 : msOf(at);
  return Math.min(msOf(at), msOf(given));
}

/** Every source who counts as the giver of an arrival, in groups that are one sender under several ids: the one stated,
 *  and one that an opened part of a team's copy says gave it. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function giversOf(state: SourcesState, { gave, beside }: Behind): readonly (readonly string[])[] {
  const known = new Set<string>();
  const stated = sourceOf(gave);
  return [...(stated === null ? [] : [stated]), ...beside].flatMap((giver) => {
    if (known.has(giver)) return [];
    const group = [giver, ...(senderHeld(state, giver)?.same ?? [])];
    for (const one of group) known.add(one);
    return [group];
  });
}

/** What a recorded withdrawal makes of an arrival; and of one that stands, the first day it was made on, or the last
 *  where the arrival was given after that. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
function recordedOf(state: SourcesState, behind: Behind, given: Instant | null, audience: Audience): WithdrawnTold {
  const groups = giversOf(state, behind);
  if (groups.length === 0) return without(behind.gave === "unstated" ? "unstated" : "none");
  const since = givenSince(behind, given);
  const said = groups.flatMap((group, at) =>
    group.flatMap((source) => new Consents(state, source).said(state, audience).map((one) => ({ ...one, group: at }))),
  );
  const taken = said.filter(({ gives, row }) => gives === "withdrawal" && Number(row.given_ms) >= since);
  if (taken.length === 0) return without("none");
  // A consent of somebody else ends nothing but what a member said it holds against.
  const standing = taken.filter(
    (one) =>
      !said.some(
        ({ by, row, gives, what, group }) =>
          gives === "consent" &&
          (group === one.group ? by.isAfter(row, one.row) : by.isSaidToHold(row, one.row)) &&
          (what === "name" || what === one.what),
      ),
  );
  if (standing.length === 0) return without("ended");
  const [first] = standing
    .map(({ row }) => String(msOf(String(row.first)) >= since ? row.first : row.given) as Instant)
    .sort((a, b) => msOf(a) - msOf(b)) as [Instant];
  return { withdrawn: "stands", day: state.given.localDay(first) };
}

const without = (withdrawn: Exclude<Withdrawn, "stands">): WithdrawnTold => ({ withdrawn, day: null });

// canon:f5684r — A consent covers one entry for one audience
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function withdrawnOf(
  sources: Sources,
  ctx: CallContext,
  of: { readonly document: Id<string>; readonly arrival: Id<string>; readonly given: Instant | null },
  audience: Audience,
): Outcome<WithdrawnTold, DocumentUnknown | ArrivalUnknown> {
  const state = SourcesState.of(sources);
  if (!new View(state, ctx).document(of.document)) return refuse("document_unknown");
  const named = arrivalBy(state, of.arrival);
  if (named === null) return refuse("arrival_unknown");
  if (named.document !== of.document) {
    // What one that is expunged was made from is known only where it was read in time, so a name isn't refused past one.
    const { origins, whole } = originOf(state, of.document, { untold: true });
    if (whole && !origins.includes(named.document)) return refuse("arrival_unknown");
  }
  const { behind } = named;
  if (behind === null) return accept(without("unstated"));
  const recorded = recordedOf(state, behind, of.given, audience);
  const isWaiting = recorded.withdrawn !== "stands" && isHeld(state, waitingSince(state), behind);
  return accept(isWaiting ? without("waits") : recorded);
}
