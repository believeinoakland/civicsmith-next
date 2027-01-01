// The events that a case's owners leave out of its timeline: which of what they did bear on a claim of the case, so that
// it names them as left out, and what its owners are told of each event before they choose.

import { extentRelation } from "@civicsmith/found-passages";
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import type { LeftOutOfCase } from "@civicsmith/slice-case-document";
import type { CaseLeg } from "@civicsmith/slice-case-facts";
import { eventKnownAs } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { ChainMade } from "./chain.ts";
import type { EventHere, Making } from "./making.ts";
import { hasNameInside } from "./persons.ts";
import { asJson } from "./values.ts";

type Named = LeftOutOfCase["events"][number];
export type EventsTold = Extract<CaseNotice, { readonly notice: "timeline_events" }>["events"];

/** The events that the owners left out, as far as whoever composes the case may see them. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const eventsOut = ({ draft }: Pick<C.CaseAsked, "draft">): readonly Id<string>[] =>
  (draft.parts.timeline_out.words ?? []).flatMap(({ event }) => (typeof event === "string" ? [event] : []));

/** Those of them that are of an event still (`isEventLost`). */
export const eventsOutHere = (making: Making): readonly Id<string>[] =>
  eventsOut(making.asked).filter((event) => !making.isEventLost(event));

/** Whether a leg cites a document whole by which an event is held, or a place there that touches one by which it is. */
function touches(leg: CaseLeg, from: EventHere["from"]): boolean {
  if (!("passages" in leg)) return false;
  const { target, version, passages } = leg;
  const captures = new Set<string>(passages.map(({ capture }) => capture));
  if (version !== "undetermined") captures.add(version.capture);
  const its = from.filter(({ document, capture }) => document === target.document || captures.has(capture));
  if (its.length === 0 || passages.length === 0) return its.length > 0;
  return its.some((held) => passages.some(({ extent }) => extentRelation(extent, held.extent) !== "disjoint"));
}
/** What the case says of the events left out, and what its owners are told of each. `acts` are the events that the
 *  determinations of the case are of, `null` where that can't be told: then the owners are told of each that it bears on
 *  a claim, as they are while the chain is unread. Such a case can't be signed, and its copy for review, which says that
 *  the determinations aren't there, names those alone that are known to. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
// canon:1xppq4 — Case
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function eventsLeftOut(
  making: Making,
  { chain }: Pick<ChainMade, "chain">,
  acts: readonly string[] | null,
): { readonly named: readonly Named[]; readonly told: EventsTold } {
  const behind = new Set([...making.eventsBehind, ...(acts ?? [])].map(making.eventNow));
  const legs = chain?.flatMap((finding) => finding.legs) ?? [];
  const isKnown = ({ id, from }: EventHere): boolean => behind.has(id) || legs.some((leg) => touches(leg, from));
  const isUntold = acts === null || chain === null;
  const keyOf = (item: object): string => canonicalJson(asJson(item));
  const staying = new Set(making.events.flatMap(({ isOut, item }) => (isOut ? [] : [keyOf(item)])));
  const named = new Map<string, Named>();
  const knownAs = (id: Id<string>): Id<string> => eventKnownAs(making.state.given.time, making.ctx, id);
  // One left out goes by the id under which the draft holds it, by which it is put back, though it was merged since, and
  // by each where two were merged that are both left out; any other, and one held by an id that whoever composes the case
  // never knew, by the id that they know it by.
  const held = eventsOutHere(making).filter((out) => knownAs(out) === out);
  const told = making.events.map((one): EventsTold[number] => {
    const { id, item, plain, isOut } = one;
    const [event = knownAs(id), ...also] = held.filter((out) => making.eventNow(out) === id);
    const by = { event, ...(also.length > 0 && { also }) };
    const its = { ...by, item: asJson(item) as unknown as EventsTold[number]["item"], bears: isUntold || isKnown(one) };
    if (!isOut) return { ...its, stands: "in" };
    if (!its.bears) return { ...its, stands: "out" };
    // Of a name that is kept inside no word is given, and its kind has none.
    const said = hasNameInside(making.telling, [item.what]) ? { ...item, what: plain } : item;
    if (staying.has(keyOf(said))) return { ...its, stands: "alike" };
    if (isKnown(one)) named.set(keyOf(said), said);
    return { ...its, stands: "named" };
  });
  return { named: [...named.values()], told };
}
