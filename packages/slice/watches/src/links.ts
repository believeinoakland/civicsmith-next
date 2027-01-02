// A link between a watch and the plan that set it running: who may see it, who relies on the watch, whether its question
// is due, and whom it is put to. All of it is worked out at each reading; the acts are in `acts.ts`.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { Addressee } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { dutiesOutside } from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import { State, textOrNull } from "./state.ts";
import { ANSWER, LINK } from "./tables.ts";
import { type Watched, watchOf } from "./watched.ts";

/** The states of the table at `WatchLink`, and what a member's act does to each. That a link is `due` or `open` again is
 *  no act: `stateOf` works it out. */
export type LinkState = "open" | "due" | "answered" | "taken_back";
export const LINK_MOVES = Object.freeze({
  unlink: Object.freeze({ from: Object.freeze(["open", "due"] as const), to: "taken_back" }),
  answer: Object.freeze({ from: Object.freeze(["due"] as const), to: "answered" }),
} as const);
export const mayMove = (by: keyof typeof LINK_MOVES, from: LinkState): boolean =>
  (LINK_MOVES[by].from as readonly LinkState[]).includes(from);

/** One link as it is kept. */
export type LinkRow = {
  readonly n: number;
  readonly link: C.WatchLinkId;
  readonly plan: Id<string>;
  readonly matters: readonly Id<string>[] | null;
  readonly watch: C.WatchRef;
  readonly by: Actor;
  readonly at: Instant;
};
const rowOf = (row: Row): LinkRow => {
  const matters = textOrNull(row.matters);
  return {
    n: Number(row.n),
    link: String(row.link) as C.WatchLinkId,
    plan: String(row.plan) as Id<string>,
    matters: matters === null ? null : (JSON.parse(matters) as readonly Id<string>[]),
    watch: { of: String(row.watch_of), id: String(row.watch_id) } as C.WatchRef,
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
  };
};
/** The links that stand. One taken back counts for nothing, and only `linksSeen` still tells of it. */
export const linksOfPlan = (state: State, plan: string, before: number): readonly LinkRow[] =>
  state
    .rows(sql`SELECT * FROM ${LINK} WHERE plan = ${plan} AND taken_at IS NULL AND n < ${before} ORDER BY n DESC`)
    .map(rowOf);
export const linksOfWatch = (state: State, { of, id }: C.WatchRef): readonly LinkRow[] =>
  state
    .rows(sql`SELECT * FROM ${LINK} WHERE watch_of = ${of} AND watch_id = ${id} AND taken_at IS NULL ORDER BY n DESC`)
    .map(rowOf);
/** The links that stand and have no answer, in the order made. */
export const linksUnanswered = (state: State, after: number): readonly LinkRow[] =>
  state
    .rows(
      sql`SELECT * FROM ${LINK} l WHERE taken_at IS NULL AND n > ${after} AND NOT EXISTS (SELECT 1 FROM ${ANSWER} a WHERE a.link = l.link) ORDER BY n`,
    )
    .map(rowOf);
export function linkHeld(state: State, link: string): LinkRow | null {
  const [row] = state.rows(sql`SELECT * FROM ${LINK} WHERE link = ${link} AND taken_at IS NULL`);
  return row === undefined ? null : rowOf(row);
}

/** What was answered of each link that has an answer (`answers.ts`). */
export type Answers = ReadonlyMap<C.WatchLinkId, C.WatchAnswer>;

/** A link as a call that may see it finds it: `serves` are those of its matters that the call sees, `null` for all of
 *  the plan's. */
export type LinkSeen = LinkRow & {
  readonly serves: readonly Id<string>[] | null;
  readonly watched: Watched;
  readonly standing: PlanStanding;
};
type PlanStanding = NonNullable<ReturnType<C.PlanReader["standing"]>>;

/** The only way to a link for a call: one whose plan or watch it may not see, or that serves none but matters it may
 *  not see, is not there for it. */
// canon:m3nb22 — A count is a disclosure
export function linkSeen(state: State, ctx: CallContext, row: LinkRow): LinkSeen | null {
  const { plans } = state;
  if (plans === null || !plans.seen(ctx, row.plan)) return null;
  const standing = plans.standing(row.plan);
  if (standing === null) return null;
  const mine = row.matters === null ? null : new Set(plans.mattersSeen(ctx, row.plan));
  const serves = row.matters?.filter((matter) => mine?.has(matter)) ?? null;
  if (serves?.length === 0) return null;
  const watched = watchOf(state, ctx, row.watch);
  return watched === null ? null : { ...row, serves, watched, standing };
}

/** Those of the links that the call sees, one taken back judged as it was while it stood. */
export const linksSeen: typeof C.linksSeen = (watches, ctx, links) => {
  const state = State.of(watches);
  return links.filter((link) => {
    const [row] = state.rows(sql`SELECT * FROM ${LINK} WHERE link = ${link}`);
    return row !== undefined && linkSeen(state, ctx, rowOf(row)) !== null;
  });
};

/** Whether another open plan, or another project, that the call may see relies on the watch of a link: the project the
 *  watch is for; a link of another plan that is open; or the answer that keeps it for another until a day not passed. */
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export function reliedOn(state: State, ctx: CallContext, one: LinkSeen, answers: Answers): boolean {
  const { project } = one.watched;
  if (project !== null && project !== one.standing.project) return true;
  return linksOfWatch(state, one.watch).some((other) => other.plan !== one.plan && relies(state, ctx, other, answers));
}
/** Whether the plan of a link relies on its watch, as far as the call may see. */
export function relies(state: State, ctx: CallContext, row: LinkRow, answers: Answers): boolean {
  const seen = linkSeen(state, ctx, row);
  if (seen === null) return false;
  if (seen.standing.closed === null) return true;
  const said = answers.get(row.link)?.answer ?? "stop";
  return said !== "stop" && said.keep >= state.today().day;
}

/** Since when a link's question is due and why, but for who relies on the watch and who is asked; `null` while it isn't.
 *  Of a plan that is closed and whose promises are met, what came first is told. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:7fvqxm — Every policy the team holds whose text came from a public address is watched with no member's act
export function dueOf(state: State, one: LinkSeen, answers: Answers): C.WatchLink["asked"] {
  if (one.watched.policy || one.watched.ended || answers.has(one.link)) return null;
  const { closed } = one.standing;
  const met = state.plans?.met(one.plan, one.matters) ?? null;
  if (closed !== null && (met === null || compareInstants(closed, met) <= 0))
    return { since: closed, because: "plan_closed" };
  return met === null ? null : { since: met, because: "promises_met" };
}

/** Whether a member may see a link that the call sees. The caller's own call tells; of any other it is judged by the
 *  projects by which its plan, its matters and its watch are seen, and told to nobody; a duty's owner says whether
 *  somebody who sees none but those projects sees it, and one of which that can't be told counts as not seen. What a
 *  policy or a duty is limited to is a confidence, so that one is seen by whoever has joined one of the projects. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:cpep47 — Administrators and the founder see every discoverable project in full
function maySee(state: State, ctx: CallContext, member: Actor, one: LinkSeen): boolean {
  const { activeMember, custody, hidden, joined } = state.given;
  if (!activeMember(member)) return false;
  if (one.watched.only !== null) return one.watched.only === member;
  if (ctx.class === "interface" && member === ctx.caller) return true;
  const { administrators, founder } = custody();
  const hasCustody = member === founder || administrators.includes(member);
  const inSight = (project: Id<string>): boolean =>
    joined(project, member) || (hasCustody && hidden(project)?.hidden === false);
  const hasJoined = (project: Id<string>): boolean => joined(project, member);
  const byOne = (projects: readonly Id<string>[] | null, by = inSight): boolean =>
    projects === null || projects.some(by);
  const { project, matters } = one.standing;
  return (
    byOne(project === null ? null : [project]) &&
    byOne(one.watched.seenBy, one.watched.policy ? hasJoined : inSight) &&
    (one.matters === null || matters.some(({ matter, seenBy }) => one.matters?.includes(matter) && byOne(seenBy))) &&
    (one.watch.of !== "duty" || dutySeen(state, one.watch.id as Id<string>, hasJoined))
  );
}
/** Whether somebody sees a duty who has joined the projects told of and no other. */
function dutySeen(state: State, duty: Id<string>, hasJoined: (project: Id<string>) => boolean): boolean {
  const { everyProject, obligations, whole } = state.given;
  const projects = everyProject();
  const outside = dutiesOutside(obligations, whole);
  const within = projects.filter((project) => !hasJoined(project));
  return outside({ documents: [], within, projects })(duty) === "apart";
}
/** Whom a link's question is put to, and as whom an item that asks it names them. */
export type Asked = { readonly members: readonly Actor[]; readonly as: Addressee };
/** Whom a link's question is put to: the member who linked the watch; else the owners of the plan's project; else the
 *  administrators; each as far as they may see it. A standing question's is its own member's alone. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export function askedOf(state: State, ctx: CallContext, one: LinkSeen): Asked {
  const may = (member: Actor): boolean => maySee(state, ctx, member, one);
  if (may(one.by)) return { members: [one.by], as: { to: "member", member: one.by } };
  const { project } = one.standing;
  if (one.watched.only === null && project !== null) {
    const owners = (state.given.owners(project)?.active ?? []).filter(may);
    if (owners.length > 0) return { members: owners, as: { to: "owners", project } };
  }
  const { administrators } = state.given.custody();
  const left = one.watched.only === null ? administrators : [];
  return { members: left.filter(may), as: { to: "administrators" } };
}
/** Whether a link's question is put to the caller now, were nobody else to rely on its watch. */
export const isAsked = (state: State, ctx: CallContext, one: LinkSeen, answers: Answers): boolean =>
  ctx.class === "interface" &&
  dueOf(state, one, answers) !== null &&
  askedOf(state, ctx, one).members.includes(ctx.caller);
/** The links of a watch whose question is due to the caller, which one answer settles. */
export const linksAsked = (state: State, ctx: CallContext, watch: C.WatchRef, answers: Answers): readonly LinkSeen[] =>
  linksOfWatch(state, watch)
    .flatMap((row) => linkSeen(state, ctx, row) ?? [])
    .filter((one) => isAsked(state, ctx, one, answers) && !reliedOn(state, ctx, one, answers));

export const stateOf = (state: State, ctx: CallContext, one: LinkSeen, answers: Answers): LinkState =>
  answers.has(one.link) ? "answered" : shownLink(state, ctx, one, answers).asked === null ? "open" : "due";

/** A link as it is told to the call. */
export function shownLink(state: State, ctx: CallContext, one: LinkSeen, answers: Answers): C.WatchLink {
  const relied = reliedOn(state, ctx, one, answers);
  const due = relied ? null : dueOf(state, one, answers);
  const answer = answers.get(one.link) ?? null;
  const kept = answer === null || answer.answer === "stop" ? null : answer.answer.keep;
  return {
    link: one.link,
    plan: one.plan,
    matters: one.serves,
    watch: one.watch,
    by: one.by,
    at: one.at,
    until: one.watch.of === "duty" ? kept : one.watched.until,
    ended: one.watched.ended,
    reliedOn: relied,
    asked: due !== null && askedOf(state, ctx, one).members.length > 0 ? due : null,
    answer,
  };
}
