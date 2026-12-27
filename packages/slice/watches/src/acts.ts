// The acts on a link between a watch and a plan, and the list of a plan's. An act asks what must be waited for first, and
// judges inside its transaction, since anything may have changed meanwhile.

import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { armFollowing, type FollowReliers, stopOrKeep } from "@civicsmith/slice-following";
import { setWatchEnd, type WatchReliers } from "@civicsmith/slice-operations";
import { OPERATIONS_PAGE_MAX, stopAct } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { answersNow, answersOf, answersStanding, claim, isCarried, release, settle } from "./answers.ts";
import { nameOf } from "./declare.ts";
import {
  type Answers,
  isAsked,
  type LinkRow,
  type LinkSeen,
  linkHeld,
  linkSeen,
  linksAsked,
  linksOfPlan,
  linksOfWatch,
  mayMove,
  reliedOn,
  relies,
  shownLink,
  stateOf,
} from "./links.ts";
import { contributeRefused, hasJoined, orderAfter, pageOf, runIn, type State, sessionRefused } from "./state.ts";
import { CARRYING, LINK } from "./tables.ts";
import { accept, limitOf, passOn, refuse } from "./values.ts";
import { watchOf } from "./watched.ts";

/** Takes a plan as a call names it, and answers how it stands, or `null` where the call may not see it, none is held or
 *  no reader of plans is registered. */
function planSeen(state: State, ctx: CallContext, asked: string) {
  const { plans } = state;
  const plan = asked as Id<string>;
  return plans?.seen(ctx, plan) === true ? plans.standing(plan) : null;
}

// ---- linking ----

export async function linkRun(
  state: State,
  ctx: CallContext,
  args: { readonly plan: string; readonly matters: readonly string[] | null; readonly watch: C.WatchRef },
) {
  const before = await answersOf(state, ctx, args.watch);
  return state.transact(ctx, (tx) => {
    const answers = answersNow(state, args.watch, before);
    const refused = contributeRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const plan = args.plan as Id<string>;
    const standing = planSeen(state, ctx, plan);
    if (standing === null) return refuse("plan_unknown");
    if (!hasJoined(state, ctx, standing.project)) return refuse("not_joined");
    const matters = args.matters === null ? null : ([...new Set(args.matters)] as Id<string>[]);
    const seen = new Set<string>(state.plans?.mattersSeen(ctx, plan));
    const unknown = matters?.filter((matter) => !seen.has(matter)) ?? [];
    if (unknown.length > 0) return refuse("matter_unknown", { items: unknown });
    const watched = watchOf(state, ctx, args.watch);
    if (watched === null) return refuse("watch_unknown");
    // One that serves matters hidden from the caller isn't told of: theirs is then a link of its own.
    const stood = linksOfWatch(state, args.watch)
      .filter((row) => row.plan === plan)
      .flatMap((row) => linkSeen(state, ctx, row) ?? [])[0];
    if (stood !== undefined) return accept({ link: shownLink(state, ctx, stood, answers), stood: true });
    if (standing.closed !== null) return refuse("plan_closed");
    if (watched.ended) return refuse("watch_over");
    const link = state.drawn() as C.WatchLinkId;
    const { of, id } = args.watch;
    const kept = matters === null ? null : JSON.stringify(matters);
    runIn(
      tx,
      sql`INSERT INTO ${LINK} (link, plan, project, matters, watch_of, watch_id, by_actor, at) VALUES (${link}, ${plan}, ${standing.project}, ${kept}, ${of}, ${id}, ${ctx.caller}, ${state.instant()})`,
    );
    const made = linkSeen(state, ctx, linkHeld(state, link) as LinkRow);
    if (made === null) throw new TypeError("watches: a link just made is not seen");
    return accept({ link: shownLink(state, ctx, made, answers), stood: false });
  });
}

/** The link a call names, as it may see it. */
function linkAsked(state: State, ctx: CallContext, link: string): LinkSeen | null {
  const row = linkHeld(state, link);
  return row === null ? null : linkSeen(state, ctx, row);
}
const NO_ANSWERS: Answers = new Map();
/** The answers on the watch of a link that the call may see. */
async function answersFor(state: State, ctx: CallContext, link: string): Promise<Answers> {
  const seen = linkAsked(state, ctx, link);
  return seen === null ? NO_ANSWERS : answersOf(state, ctx, seen.watch);
}

export async function unlinkRun(state: State, ctx: CallContext, args: { readonly link: string }) {
  const before = await answersFor(state, ctx, args.link);
  return state.transact(ctx, (tx) => {
    const refused = contributeRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const one = linkAsked(state, ctx, args.link);
    if (one === null) return refuse("link_unknown");
    if (!hasJoined(state, ctx, one.standing.project)) return refuse("not_joined");
    // An answer that the watch's owner is carrying out now settles the link too.
    const answers = answersNow(state, one.watch, before);
    if (isCarried(state, one.link) || !mayMove("unlink", stateOf(state, ctx, one, answers)))
      return refuse("link_answered");
    runIn(tx, sql`UPDATE ${LINK} SET taken_by = ${ctx.caller}, taken_at = ${state.instant()} WHERE link = ${one.link}`);
    runIn(tx, sql`DELETE FROM ${CARRYING} WHERE link = ${one.link}`);
    return accept({ link: one.link });
  });
}

export async function planWatchesRun(
  state: State,
  ctx: CallContext,
  { plan, after, limit }: { readonly plan: string; readonly after: string | null; readonly limit: number },
) {
  if (planSeen(state, ctx, plan) === null) return refuse("plan_unknown");
  const list = `watches of ${plan}`;
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const most = limitOf(limit, OPERATIONS_PAGE_MAX);
  const found = linksOfPlan(state, plan, from.value)
    .flatMap((row) => linkSeen(state, ctx, row) ?? [])
    .slice(0, most + 1);
  const answers = new Map(
    await Promise.all(found.map(async (one) => [one, await answersOf(state, ctx, one.watch)] as const)),
  );
  return accept(pageOf(state, list, found, most, (one) => shownLink(state, ctx, one, answers.get(one) ?? NO_ANSWERS)));
}

// ---- the question ----

/** The links that an answer to the question of the one named settles, all of its watch, or why it isn't put to the
 *  caller. The watch being relied on is told only to whom the question would else be put. */
function linksToAnswer(state: State, ctx: CallContext, link: string, before: Answers) {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  const one = linkAsked(state, ctx, link);
  if (one === null) return refuse("link_unknown");
  const answers = answersNow(state, one.watch, before);
  if (!isAsked(state, ctx, one, answers) || isCarried(state, one.link)) return refuse("not_asked");
  if (reliedOn(state, ctx, one, answers)) return refuse("watch_relied_on");
  if (!mayMove("answer", stateOf(state, ctx, one, answers))) return refuse("not_asked");
  // One that another answer is settling now is that one's.
  const links = linksAsked(state, ctx, one.watch, answers).filter((other) => !isCarried(state, other.link));
  return accept({ one, links });
}
type Answering = { readonly link: string; readonly answer: { readonly keep: string } | "stop" };

export async function answerRun(state: State, ctx: CallContext, { link, answer }: Answering) {
  const answers = await answersFor(state, ctx, link);
  const first = linksToAnswer(state, ctx, link, answers);
  if (!first.ok) return first;
  const { watch } = first.value.one;
  const given = { answer, by: ctx.caller, at: state.instant() } as const;
  if (watch.of === "address" || watch.of === "question") {
    const refused = await carryOut(state, ctx, link, watch, given, answers);
    if (refused !== null) return refused;
  } else {
    const done = state.transact(ctx, (tx) => {
      const asked = linksToAnswer(state, ctx, link, answers);
      if (!asked.ok) return asked;
      if (watch.of === "duty") {
        // A duty is the team's and has no last day here: what the caller is told of it ends by their answer alone.
        if (answer !== "stop" && !(isCalendarDate(answer.keep) && answer.keep >= state.today().day))
          return refuse("day_refused");
      } else {
        const acted = stopOrKeep(state.given.following, tx, ctx, watch.id as Id<string>, answer);
        if (!acted.ok) return passOn(acted, nameOf("slice-following"));
      }
      settle(tx, asked.value.links, given);
      return accept(true);
    });
    if (!done.ok) return done;
    if (watch.of === "follow") await armFollowing(state.given.following);
  }
  const one = linkAsked(state, ctx, link);
  // Whoever stops a watch sees it still, unless what it is judged by was taken away meanwhile, as a document expunged.
  if (one === null) return refuse("link_unknown");
  return accept(shownLink(state, ctx, one, await answersOf(state, ctx, watch)));
}

/** Has the owner of an address or of a standing question carry an answer out, in a transaction of its own: the answer is
 *  written first, as being carried out, and stands once the owner has acted. Answers the owner's refusal, after which
 *  nothing is answered, or `null`. */
async function carryOut(
  state: State,
  ctx: CallContext,
  link: string,
  watch: C.WatchRef,
  given: C.WatchAnswer,
  answers: Answers,
) {
  const token = state.drawn();
  const claimed = state.transact(ctx, (tx) => {
    const asked = linksToAnswer(state, ctx, link, answers);
    if (asked.ok) claim(tx, state, asked.value.links, given, token);
    return asked;
  });
  if (!claimed.ok) return claimed;
  const acted = await byOwner(state, ctx, watch, given.answer);
  state.transact(ctx, (tx) => {
    release(tx, claimed.value.links, token, acted.ok ? given : null);
    return accept(true);
  });
  return acted.ok ? null : acted;
}
async function byOwner(state: State, ctx: CallContext, { of, id }: C.WatchRef, answer: C.WatchAnswer["answer"]) {
  const { ops } = state.given;
  if (of === "address") {
    const done =
      answer === "stop"
        ? await call(ops, ctx, stopAct, { act: id, reason: null })
        : await call(ops, ctx, setWatchEnd, { watch: id, until: answer.keep });
    if (done.ok) return accept(true);
    return passOn(done, nameOf(answer === "stop" ? "slice-standing-acts" : "slice-operations"));
  }
  const { questions } = state;
  if (questions === null) throw new TypeError("watches: a standing question is linked and nobody keeps them");
  const question = id as Id<string>;
  return answer === "stop" ? questions.stop(ctx, question) : questions.keep(ctx, question, answer.keep);
}

// ---- what `slice/following` and `slice/operations` ask ----

/** What `registerReliers` is filled with. What is followed is stopped and kept in this package's own transaction, so no
 *  answer on it is ever half done and nothing is waited for. */
export const reliersOf = (state: State): FollowReliers => {
  const asFollow = (id: string) => {
    const watch = { of: "follow", id } as const;
    return { watch, answers: answersStanding(state, watch) };
  };
  return {
    relied: (ctx, followed) =>
      followed.map((id) => {
        const { watch, answers } = asFollow(id);
        return linksOfWatch(state, watch).some((row) => relies(state, ctx, row, answers));
      }),
    asked: (ctx, followed) =>
      followed.map((id) => {
        const { watch, answers } = asFollow(id);
        return linksAsked(state, ctx, watch, answers).length > 0;
      }),
  };
};

/** What `registerWatchReliers` is filled with. An address is stopped and kept by its owner, in a transaction of its own,
 *  so an answer left half done is looked up first. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export const watchReliersOf =
  (state: State): WatchReliers =>
  (ctx, watches) =>
    Promise.all(
      watches.map(async (id) => {
        const watch = { of: "address", id } as const;
        // Most are linked to no plan, and nothing more is read of them.
        if (linksOfWatch(state, watch).length === 0) return false;
        const answers = await answersOf(state, ctx, watch);
        return linksOfWatch(state, watch).some((row) => relies(state, ctx, row, answers));
      }),
    );
