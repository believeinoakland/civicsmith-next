// A project's life: where it stands (`lifeNow`, the one place that says whether it is open), its closing and its opening
// again, and the history of both. Authority's part is read from authority at each use, and never kept.

import { deactivateProject, type ProjectId, projectHistory, reactivateProject } from "@civicsmith/kernel-authority";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { gate, TEXT_MAX, type Written } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { type BodyOf, type Held, type Landed, type LeftHeld, namedByGap } from "./acts.ts";
import { actsOn, heldAt, type Indexed, rewriteAct, writeAct } from "./documents.ts";
import { type Eyes, eyesOf, owningOf } from "./eyes.ts";
import { leftNow } from "./left.ts";
import {
  isWaiting,
  LIFE,
  type LifeAct,
  type Lifecycle,
  type LifecycleAct,
  type LifeStands,
  landings,
  lifeSaid,
  lifeStands,
  lifeTold,
} from "./life-table.ts";
import { type Asked, pageOf } from "./pages.ts";
import type { State } from "./state.ts";
import { accept, refuse, type Text, textOf } from "./values.ts";
import { endWatching, watchHeld } from "./watching.ts";
import { workNow } from "./work.ts";

export type LifeNow = LifeStands & { readonly authority: Lifecycle };
const lifeAct = ({ n, act, did, word, ends, landed, by, at }: Indexed): LifeAct => ({
  ...{ n, act, by, at, ends, landed },
  did: did === "closed" ? "closed" : "reopened",
  as: word as C.ClosedAs | null,
});
const lifeActs = (state: State, project: Id<string>): readonly LifeAct[] => actsOn(state, project, "life").map(lifeAct);

/** Where a project's life stands, from what is kept here and what authority holds; `null` for an id that names no
 *  project. It asks no caller and applies no sight. */
// canon:tg3dnr — A project's states
export function lifeNow(state: State, project: Id<string>): LifeNow | null {
  const authority = state.given.lifecycle(project);
  if (authority === null) return null;
  return { ...lifeStands(lifeActs(state, project), authority), authority };
}
/** The closings and reopenings whose words still stand (`lifeSaid`), by their places. */
export function lifeSaidNow(state: State, project: Id<string>): ReadonlySet<number> {
  const authority = state.given.lifecycle(project);
  return authority === null ? new Set() : lifeSaid(lifeActs(state, project), authority);
}
/** Whether a life that stands so is open: one whose closing hasn't reached authority is, until it does. */
const OPEN: ReadonlySet<LifeStands["stands"]> = new Set(["open", "closing"]);
export function isOpen(state: State, project: Id<string>): boolean {
  const life = lifeNow(state, project);
  return life !== null && OPEN.has(life.stands);
}

// ---- as it is shown ----

/** What was left unknown at a closing, as a reader is given it. */
// canon:m3nb22 — A count is a disclosure
export function leftShown(eyes: Eyes, left: LeftHeld): C.LeftUnknown {
  const gaps = left.gaps.filter((gap) => eyes.shows(namedByGap(gap)));
  const isSeen = eyes.shows(left.from ?? []) && gaps.length === left.gaps.length;
  // What a condition could not be computed for is told to all alike: it rests on nothing that anybody could be kept from.
  const isTold = (isSeen && left.from !== null) || left.state === "cannot_be_computed";
  return { state: isTold ? left.state : "undetermined", gaps, more: left.more, withheld: left.withheld || !isSeen };
}
/** The project that took this one's place, where the reader may learn of it. */
function supersederShown(eyes: Eyes, project: Id<string> | null): Id<string> | null {
  return project !== null && eyes.state.given.fence(eyes.ctx, project) === "open" ? project : null;
}
function closedShown(eyes: Eyes, held: Held<"closed">, by = held.by, at = held.at): Extract<C.Life, { is: "closed" }> {
  const { body, act } = held;
  return {
    is: "closed",
    as: body.as,
    by,
    at,
    why: eyes.writtenOrNone(act, body.why),
    supersededBy: supersederShown(eyes, body.supersededBy),
    left: leftShown(eyes, body.left),
  };
}
/** Where the life stands, as a reader is given it. */
export function lifeShown(eyes: Eyes): C.Life {
  const { state, project } = eyes;
  const life = lifeNow(state, project);
  if (life === null || OPEN.has(life.stands)) return { is: "open" };
  const held = life.closing === null ? null : heldAt<"closed">(state, project, life.closing);
  const { by, at } = life.authority;
  if (life.stands === "closed" || by === null || at === null)
    return held === null ? { is: "open" } : closedShown(eyes, held);
  if (held !== null) return closedShown(eyes, held, by, at);
  return { is: "closed", as: "abandoned", by, at, why: null, supersededBy: null, left: null };
}

// ---- closing ----

export type ClosingAsked = {
  readonly project: string;
  readonly as: C.ClosedAs;
  readonly why: string | null;
  readonly supersededBy: string | null;
};
type Reached =
  "arguments_malformed" | "not_a_session" | "project_absent" | "not_a_participant" | "not_joined" | "not_an_owner";
/** Has authority do its own act on the project. Where it was in that state already, somebody else's act came first,
 *  which is what was asked for. */
async function reached(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  to: "deactivated" | "active",
): Promise<null | { readonly ok: false; readonly code: Reached }> {
  const args = { project: project as ProjectId };
  const answer =
    to === "active"
      ? await state.ask(ctx, reactivateProject, args)
      : await state.ask(ctx, deactivateProject, { ...args, reason: null });
  if (answer.ok || answer.code === "lifecycle_unchanged") return null;
  return answer as { readonly ok: false; readonly code: Reached };
}
/** Authority's own history of the project's life, oldest first, for a member in their own session who has joined it;
 *  `null` for whoever authority gives none. */
async function authorityHistory({ state, ctx, project, gate }: Eyes): Promise<readonly LifecycleAct[] | null> {
  if (gate.reads !== "part" || ctx.class !== "interface" || ctx.away) return null;
  const history = await state.ask(ctx, projectHistory, { project: project as ProjectId });
  if (!history.ok) return null;
  return history.value.flatMap((one) =>
    one.kind === "abandoned" || one.kind === "reopened"
      ? [{ active: one.kind === "reopened", by: one.by, at: one.at }]
      : [],
  );
}
/** Notes on each act that landed with authority and was cut off before that was noted what it landed as, by which its
 *  words and gaps are that one's for good, whatever authority does after. */
// canon:5mwm51 — Recovery from interruption, and overlapping runs
async function noteLanded(eyes: Eyes): Promise<void> {
  const { state, ctx, project } = eyes;
  if (!lifeActs(state, project).some(isWaiting)) return;
  const history = await authorityHistory(eyes);
  state.transact(ctx, project, (tx) => {
    for (const [n, { by, at }] of landings(lifeActs(state, project), history ?? [])) landedAs(eyes, tx, n, { by, at });
    return accept(true);
  });
}
function landedAs({ state, ctx, project }: Eyes, tx: Transaction, n: number, landed: Landed): void {
  const did = lifeActs(state, project).find((one) => one.n === n)?.did ?? "closed";
  rewriteAct<"closed" | "reopened">(state, tx, ctx, project, { n, did }, (body) => ({ ...body, landed }));
}

/** Has a closing as abandoned that is written here land as authority's deactivation; where authority's own act came
 *  before it, the closing is kept beside that; and where another closing's did, this one closed nothing, and is refused.
 */
// canon:c8ww8a — Only owners deactivate and reactivate a project
async function landClosing(eyes: Eyes, n: number) {
  const { state, ctx, project } = eyes;
  const isLanded = (): boolean => lifeActs(state, project).some((one) => one.n === n && one.landed !== null);
  while (!isLanded()) {
    if (state.given.lifecycle(project)?.active === true) {
      const refused = await reached(state, ctx, project, "deactivated");
      if (refused !== null) return refused;
    }
    await noteLanded(eyes);
    const kept = state.transact(ctx, project, (tx) => {
      const { closing, authority } = lifeNow(state, project) ?? { closing: null, authority: null };
      // Opened again since by somebody else, it is still to be closed.
      if (isLanded() || authority === null || authority.active) return accept(true);
      if (closing !== null && closing.n !== n) return refuse("lifecycle_unchanged");
      const { by, at } = authority;
      if (by !== null && at !== null) landedAs(eyes, tx, n, { by, at });
      return accept(true);
    });
    if (!kept.ok) return kept;
  }
  return null;
}
const isSame = (held: Held<"closed">, by: string, why: Text | null): boolean =>
  held.by === by && (held.body.why?.words ?? null) === (why?.words ?? null);

export async function closeRun(state: State, ctx: CallContext, asked: ClosingAsked) {
  const { as, supersededBy } = asked;
  const first = owningOf(state, ctx, asked.project);
  if (!first.ok) return first;
  const { project } = first.value;
  if (supersededBy !== null && (as !== "superseded" || supersededBy === project)) return refuse("arguments_malformed");
  if (supersededBy !== null) {
    const other = gate(state.given.stances, ctx, supersededBy);
    if (!other.ok || !other.value.acts.may) return refuse("thing_unknown", { items: [supersededBy as Id<string>] });
  }
  const why = asked.why === null ? accept(null) : textOf("why", asked.why, TEXT_MAX.reason);
  if (!why.ok) return why;
  const act = as === "abandoned" ? "abandon" : "close";
  const doneOf = () => {
    const life = lifeNow(state, project);
    return life === null ? "unchanged" : LIFE[life.stands][act];
  };
  await noteLanded(first.value);
  if (doneOf() !== "unchanged") {
    // The gaps are read before the closing is written, with the sight of the owner who closes it.
    const left = await leftNow(first.value);
    const written = state.transact(ctx, project, (tx) => {
      const owner = owningOf(state, ctx, project);
      if (!owner.ok) return owner;
      const life = lifeNow(state, project);
      const does = doneOf();
      // Another closing came first.
      if (life === null || does === "unchanged") return refuse("lifecycle_unchanged");
      const waits = does === "land" && life.closing !== null ? heldAt<"closed">(state, project, life.closing) : null;
      if (waits !== null && isSame(waits, ctx.caller, why.value)) return accept(waits.n);
      const { by, at } = life.authority;
      const body: BodyOf<"closed"> = {
        did: "closed",
        as,
        why: why.value,
        supersededBy: supersededBy as Id<string> | null,
        left,
        landed: does === "keep" && by !== null && at !== null ? { by, at } : null,
      };
      return accept(writeAct<"closed">(state, tx, ctx, project, body, { state: "closed" }).n);
    });
    if (!written.ok) return written;
    const refused = as === "abandoned" ? await landClosing(first.value, written.value) : null;
    if (refused !== null) return refused;
  } else {
    const isLeft = lifeNow(state, project)?.closing?.as === as && watchHeld(state, project) !== null;
    if (!isLeft) return refuse("lifecycle_unchanged");
  }
  // Last, so that none ends in a project that stays open.
  if (!isOpen(state, project)) endWatching(state, ctx, project);
  const eyes = owningOf(state, ctx, project);
  if (!eyes.ok) return eyes;
  return accept({ life: lifeShown(eyes.value), work: await workNow(eyes.value) });
}

// ---- opening again ----

export async function reopenRun(
  state: State,
  ctx: CallContext,
  asked: { readonly project: string; readonly reason: string },
) {
  const first = owningOf(state, ctx, asked.project);
  if (!first.ok) return first;
  const { project } = first.value;
  const why = textOf("reason", asked.reason, TEXT_MAX.reason);
  if (!why.ok) return why;
  // Whose closing this ends is noted before it is opened, or a later one by the same owner would borrow its words.
  await noteLanded(first.value);
  const written = state.transact(ctx, project, (tx) => {
    const owner = owningOf(state, ctx, project);
    if (!owner.ok) return owner;
    const life = lifeNow(state, project);
    if (life === null || LIFE[life.stands].reopen === "unchanged") return refuse("lifecycle_unchanged");
    const { reopening, authority } = life;
    const before = reopening === null ? null : heldAt<"reopened">(state, project, reopening);
    if (before !== null && before.by === ctx.caller && before.body.why.words === why.value.words)
      return accept({ n: before.n, isOpen: authority.active });
    const body = {
      did: "reopened",
      why: why.value,
      ends: authority.active ? null : authority.at,
      landed: null,
    } as const;
    const { n } = writeAct<"reopened">(state, tx, ctx, project, body, { state: "open" });
    return accept({ n, isOpen: authority.active });
  });
  if (!written.ok) return written;
  if (!written.value.isOpen) {
    const refused = await reached(state, ctx, project, "active");
    if (refused !== null) return refused;
    await noteLanded(first.value);
    const authority = state.given.lifecycle(project);
    // Somebody else opened it first, and this one opened nothing.
    if (authority !== null && !lifeTold(lifeActs(state, project), authority, null).has(written.value.n))
      return refuse("lifecycle_unchanged");
  }
  return accept({ life: lifeShown(first.value) });
}

// ---- the history ----

type Passed =
  | Extract<C.Life, { readonly is: "closed" }>
  | { readonly is: "reopened"; readonly by: Held["by"]; readonly at: Instant; readonly why: Written };
export async function projectLifeRun(state: State, ctx: CallContext, asked: { readonly project: string } & Asked) {
  const entry = eyesOf(state, ctx, asked.project);
  if (!entry.ok) return entry;
  const eyes = entry.value;
  const { project } = eyes;
  const own = lifeActs(state, project).some(isWaiting) ? await authorityHistory(eyes) : null;
  const authority = state.given.lifecycle(project) ?? { active: true, by: null, at: null };
  const told = lifeTold(lifeActs(state, project), authority, own);
  const acts = actsOn(state, project, "life").filter(({ n }) => told.has(n));
  const history = pageOf(eyes, acts, asked, (one): Passed => {
    if (one.did === "closed") {
      const held = heldAt<"closed">(state, project, one);
      const { by, at } = held.body.landed ?? told.get(one.n) ?? held;
      return closedShown(eyes, held, by, at);
    }
    const held = heldAt<"reopened">(state, project, one);
    return { is: "reopened", by: held.by, at: held.at, why: eyes.written(held.act, held.body.why) };
  });
  return history.ok ? accept({ life: lifeShown(eyes), history: history.value }) : history;
}
