// Watches as plans rely on them: something followed here, an address watched by operations, a duty the team tracks, or a
// member's standing question; which links a watch has to plans; and when, why and of whom it is asked whether to keep
// it.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type OneWatchReader, watchReader } from "@civicsmith/slice-operations";
import { type InForceRead, obligationOf } from "@civicsmith/substrate-obligations";
import type { WatchAnswer, WatchLink, WatchLinkId, WatchRef } from "../contract.ts";
import { instantIn } from "./counting.ts";
import { hasEnded, stands, today } from "./schedule.ts";
import { followedRow, isPolicy, seesFollowed, seesProject } from "./sight.ts";
import { asked, type FollowingState } from "./state.ts";
import { LINK } from "./tables.ts";
import { at as instantAt, json, jsonOrNull, msOf, sooner, textOrNull } from "./values.ts";

export const refOf = (link: Row): WatchRef => ({ of: String(link.kind), id: String(link.watch) }) as WatchRef;

/** A link that was neither taken back nor lost its plan. */
const standing = (state: FollowingState, watch: WatchRef): readonly Row[] =>
  state.rows(
    sql`SELECT * FROM ${LINK} WHERE kind = ${watch.of} AND watch = ${watch.id} AND taken_back IS NULL ORDER BY n`,
  );

const planOf = (state: FollowingState, plan: string) =>
  asked(() => state.slots.plans?.standing(plan as Id<string>) ?? null);

const addresses = (state: FollowingState): OneWatchReader => watchReader(state.given.operating);

/** The project a watch is of itself, `null` for none. */
function ownProject(state: FollowingState, watch: WatchRef): string | null {
  if (watch.of === "follow") return textOrNull(followedRow(state, watch.id)?.project);
  return watch.of === "address" ? (addresses(state).standing(watch.id as Id<string>)?.project ?? null) : null;
}

/** Whether a plan still open, other than the one given, relies on a watch; or, with none given, any open plan. Which it
 *  is, and whose, is never told. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export const reliedOn = (state: FollowingState, watch: WatchRef, but: string | null): boolean =>
  standing(state, watch).some((link) => {
    if (link.plan === but) return false;
    return planOf(state, String(link.plan))?.closed === null;
  });

const isOutOfForce = (read: InForceRead): boolean => "answer" in read && read.answer.answer === "not_in_force";

/** How a watch stands as the call sees it, `null` where it is not held or the call may not see it: its last day, and
 *  whether it has ended. A duty's last day is the one its own link's answer gives. */
export function watchSeen(
  state: FollowingState,
  ctx: CallContext,
  watch: WatchRef,
): { readonly until: string | null; readonly ended: boolean } | null {
  const id = watch.id as Id<string>;
  switch (watch.of) {
    case "follow": {
      const row = followedRow(state, id);
      if (row === null || !seesFollowed(state, ctx, row)) return null;
      return { until: textOrNull(row.ended_day), ended: !stands(row) || hasEnded(state, row) };
    }
    case "address": {
      const reader = addresses(state);
      const held = reader.seen(ctx, id) ? reader.standing(id) : null;
      return held === null ? null : { until: held.until, ended: held.ended };
    }
    case "duty": {
      const day = today(state);
      const duty = obligationOf(state.given.obligations, ctx, id, day);
      if (!duty.ok) return null;
      return { until: null, ended: duty.value.withdrawn !== null || isOutOfForce(duty.value.inForce) };
    }
    case "question": {
      const question = asked(() => state.slots.questions?.read(ctx, id) ?? null);
      return question === null ? null : { until: question.until, ended: question.ended };
    }
  }
}

/** Since when a plan's member is asked about a link, and why: its plan closed, or every promise its matters rest on was
 *  met, whichever came first. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export function dueSince(state: FollowingState, link: Row): NonNullable<WatchLink["asked"]> | null {
  const held = planOf(state, String(link.plan));
  if (held === null) return null;
  const matters = jsonOrNull<readonly Id<string>[]>(link.matters);
  const met = asked(() => state.slots.plans?.met(String(link.plan) as Id<string>, matters) ?? null);
  const since = sooner(held.closed === null ? null : msOf(held.closed), met === null ? null : msOf(met));
  if (since === null) return null;
  const isMet = met !== null && msOf(met) === since;
  return { since: instantAt(since), because: isMet ? "promises_met" : "plan_closed" };
}

/** Whether a link's question is one that is ever asked, and still open: a policy's watch ends with the policy alone. */
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
function mayBeAsked(state: FollowingState, link: Row): boolean {
  if (link.taken_back !== null || link.answer !== null) return false;
  if (link.kind !== "follow") return true;
  const row = followedRow(state, String(link.watch));
  return row !== null && !isPolicy(row);
}

/** Whether a member who makes no call may see a project's things. */
const takesPart = (state: FollowingState, project: string | null, member: string): boolean =>
  project === null || asked(() => state.given.joined(project as Id<string>, member as Actor)) === true;

/** To whom a link's question is put. */
export type AskedOf =
  | { readonly to: "member"; readonly member: Actor }
  | { readonly to: "owners"; readonly project: Id<string> }
  | { readonly to: "administrators" };

/** Whom a link's question is put to: whoever linked the watch; once they have left the team or see the plan no longer,
 *  those owners of its project who may see the watch; and where none active may, the administrators. A standing
 *  question's is put to its own member alone. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export function askedOf(state: FollowingState, link: Row): AskedOf {
  const by = String(link.by) as Actor;
  if (link.kind === "question") return { to: "member", member: by };
  const project = textOrNull<Id<string>>(link.project);
  const isThere = asked(() => state.given.activeMember(by)) === true;
  if (isThere && takesPart(state, project, by)) return { to: "member", member: by };
  if (project !== null) {
    const own = ownProject(state, refOf(link));
    const owners = asked(() => state.given.owners(project))?.active ?? [];
    if (owners.some((owner) => takesPart(state, own, owner))) return { to: "owners", project };
  }
  return { to: "administrators" };
}

/** Whether the caller is one a question is put to. */
function isPutTo(state: FollowingState, ctx: CallContext, of: AskedOf): boolean {
  if (of.to === "member") return of.member === ctx.caller;
  if (of.to === "administrators") return state.given.custody().administrators.includes(ctx.caller);
  return (asked(() => state.given.owners(of.project))?.active ?? []).includes(ctx.caller);
}

/** Whether the call sees a link: its plan and its watch. */
export const seesLink = (state: FollowingState, ctx: CallContext, link: Row): boolean =>
  asked(() => state.slots.plans?.seen(ctx, String(link.plan) as Id<string>) ?? null) === true &&
  (link.project === null || seesProject(ctx, String(link.project))) &&
  watchSeen(state, ctx, refOf(link)) !== null;

/** What the caller is asked about a link now, `null` for nothing. */
export function askedNow(state: FollowingState, ctx: CallContext, link: Row): NonNullable<WatchLink["asked"]> | null {
  if (!mayBeAsked(state, link) || !isPutTo(state, ctx, askedOf(state, link))) return null;
  const watch = watchSeen(state, ctx, refOf(link));
  return watch === null || watch.ended ? null : dueSince(state, link);
}

export const linkOf = (state: FollowingState, ctx: CallContext, link: Row): WatchLink | null => {
  const watch = refOf(link);
  const seen = seesLink(state, ctx, link) ? watchSeen(state, ctx, watch) : null;
  if (seen === null) return null;
  const answer: WatchAnswer | null =
    link.answer === null
      ? null
      : {
          answer: json<WatchAnswer["answer"]>(link.answer),
          by: String(link.answered_by) as Actor,
          at: instantIn(link.answered_at) as Instant,
        };
  const kept = answer !== null && typeof answer.answer === "object" ? answer.answer.keep : null;
  const isRelied = reliedOn(state, watch, String(link.plan));
  return {
    link: String(link.id) as WatchLinkId,
    plan: String(link.plan) as Id<string>,
    matters: jsonOrNull<readonly Id<string>[]>(link.matters),
    watch,
    by: String(link.by) as Actor,
    at: instantIn(link.at),
    until: watch.of === "duty" ? kept : seen.until,
    ended: seen.ended,
    reliedOn: isRelied,
    asked: isRelied || seen.ended || !mayBeAsked(state, link) ? null : dueSince(state, link),
    answer,
  };
};

/** The links whose question is put to the caller now of one watch, or of any. */
export function linksAsked(state: FollowingState, ctx: CallContext, watch: WatchRef | null): readonly Row[] {
  const rows =
    watch === null
      ? state.rows(sql`SELECT * FROM ${LINK} WHERE taken_back IS NULL AND answer IS NULL ORDER BY n`)
      : standing(state, watch);
  return rows.filter((link) => seesLink(state, ctx, link) && askedNow(state, ctx, link) !== null);
}
