// How a body's records are asked for: its identifier in a legislative system that the active profiles say how to
// address, and the addresses its meetings, votes, matters and seats stand at. No place is named in code.
import { type LegislativeSystem, legislativeSystems } from "@civicsmith/found-jurisdictions";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { entityOf } from "@civicsmith/substrate-entities";
import type { FollowPeriod } from "../contract.ts";
import { asked, type FollowingState } from "./state.ts";

/** Where a body's records are: the system, and the body's own number there. */
export type BodyAt = { readonly system: LegislativeSystem; readonly number: string };

/** Where a body's records can be asked for, or `null` where the registry holds no identifier of its in a system the
 *  profiles say how to address. */
// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
export function bodyAt(state: FollowingState, ctx: CallContext, body: string): BodyAt | null {
  const held = entityOf(state.given.entities, ctx, body as Id<string>);
  if (!held.ok || held.value.kind !== "body") return null;
  for (const system of asked(() => legislativeSystems(state.given.view())) ?? [])
    for (const { entityKinds, space } of system.schemes) {
      if (!entityKinds.includes("body")) continue;
      const found = held.value.identifiers.find((one) => one.space === space && /^\d+$/.test(one.value));
      if (found !== undefined) return { system, number: found.value };
    }
  return null;
}

const API = "https://webapi.legistar.com/v1";
const place = ({ system }: BodyAt, rest: string): string => `${API}/${encodeURIComponent(system.client)}/${rest}`;

/** A list's filter to a body's rows whose date lies in a period; one that goes on has no upper bound, so that its
 *  address stays the same from day to day. */
const filter = (body: string, number: string, date: string, { from, until }: FollowPeriod): string => {
  const parts = [`${body} eq ${number}`, `${date} ge datetime'${from}'`];
  if (until !== null) parts.push(`${date} le datetime'${until}'`);
  return `$filter=${encodeURIComponent(parts.join(" and "))}`;
};

export const meetingsAddress = (at: BodyAt, period: FollowPeriod): string =>
  place(at, `events?${filter("EventBodyId", at.number, "EventDate", period)}`);
export const itemsAddress = (at: BodyAt, meeting: number): string => place(at, `events/${meeting}/eventitems`);
export const votesAddress = (at: BodyAt, item: number): string => place(at, `eventitems/${item}/votes`);
export const mattersAddress = (at: BodyAt, period: FollowPeriod): string =>
  place(at, `matters?${filter("MatterBodyId", at.number, "MatterIntroDate", period)}`);
export const matterAddress = (at: BodyAt, matter: number): string => place(at, `matters/${matter}`);
export const seatsAddress = (at: BodyAt): string => place(at, `bodies/${at.number}/officerecords`);
