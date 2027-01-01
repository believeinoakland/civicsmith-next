// An action shown whole, listed, counted and in its history, with its dates and whether a litigation hold reaches it.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import {
  ACTION_PAGE_MAX,
  type ActionBrief,
  type ActionHeld,
  type ActionId,
  type ActionsBy,
  type ActionUnknown,
  actionsHeld,
  deedsOf,
  type EntryShown,
} from "@civicsmith/slice-action";
import { determinationWhole } from "@civicsmith/slice-determinations";
import { holdsOver } from "@civicsmith/slice-litigation-holds";
import type * as C from "../contract.ts";
import { goesOn, inOrder, projectRefused } from "./dates.ts";
import { PAGE_MAX } from "./declare.ts";
import { Eyes } from "./eyes.ts";
import { removalTo } from "./gone.ts";
import { clockById } from "./held.ts";
import { isPassingTold } from "./passed.ts";
import { clockHeld, clockShown } from "./shown.ts";
import { placeAfter, positionAt, type State } from "./state.ts";
import { DEED, PROPOSAL } from "./tables.ts";
import { accept, limitOf, refuse, textOf } from "./values.ts";

// ---- what a list shows of an action ----

/** The dated entry that comes next or passed longest ago: the first of those still running. One with no day stands after
 *  every other, so it is answered only where none has a day, and never passed over as if there were no date. */
// canon:8ghvb1 — Undetermined is a first-class answer
async function nextOf(eyes: Eyes, action: ActionId): Promise<C.ClockShown | null> {
  const first = inOrder(eyes, [action]).find(({ reading: { stands } }) =>
    ["pending", "possibly_overdue", "overdue", "undetermined"].includes(stands),
  );
  return first === undefined ? null : clockShown(eyes, first.date);
}
/** Which of some actions a hold that the call may see reaches, or `null` where that can't be told. */
function heldOf(state: State, ctx: CallContext, actions: readonly ActionId[]): (action: ActionId) => boolean | null {
  const over = holdsOver(state.given.holds, ctx, { project: null, actions });
  return (action) => (over === null ? null : over.some((one) => one.actions.includes(action)));
}

export async function actionsRun(
  state: State,
  ctx: CallContext,
  { after, limit, ...by }: ActionsBy & { readonly after: string | null; readonly limit: number },
) {
  const page = actionsHeld(state.given.actions, ctx, by, after, limitOf(limit, PAGE_MAX));
  if (!page.ok) return page;
  const eyes = new Eyes(state, ctx);
  const held = heldOf(
    state,
    ctx,
    page.value.items.map((one) => one.action),
  );
  const items: C.ActionListed[] = [];
  for (const one of page.value.items)
    items.push({ ...one, next: await nextOf(eyes, one.action), held: held(one.action) });
  return accept({ items, next: page.value.next });
}

// ---- the page of one ----

/** What everything prepared from an action discloses, whole: of another team's finding, whose it is and their stake. One
 *  that can't be read just now is said to be withheld, so that it is never passed over in silence. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export async function disclosed(
  state: State,
  ctx: CallContext,
  held: ActionHeld["discloses"],
): Promise<{ readonly discloses: readonly C.Disclosure[]; readonly unread: boolean }> {
  const discloses: C.Disclosure[] = [];
  let unread = false;
  for (const one of held) {
    if (one.discloses !== "another_team") {
      discloses.push(one);
      continue;
    }
    const whole = await determinationWhole(state.given.determinations, ctx, one.determination);
    const accepted = whole.ok ? whole.value.rests.filter((rests) => rests.from === "accepted") : [];
    if (accepted.length === 0) unread = true;
    for (const rests of accepted)
      discloses.push({ discloses: "another_team", rests } as Extract<C.Disclosure, { discloses: "another_team" }>);
  }
  return { discloses, unread };
}

export async function actionWhole(
  state: State,
  ctx: CallContext,
  id: unknown,
): Promise<Outcome<C.ActionShown, ActionUnknown>> {
  const eyes = new Eyes(state, ctx);
  const action = typeof id === "string" ? eyes.action(id) : null;
  if (action === null) return refuse("action_unknown");
  const { discloses, unread } = await disclosed(state, ctx, action.discloses);
  return accept({
    ...action,
    discloses,
    withheld: action.withheld || unread,
    next: await nextOf(eyes, action.action),
    held: heldOf(state, ctx, [action.action])(action.action),
  });
}
export async function readActionRun(state: State, ctx: CallContext, { action }: { readonly action: string }) {
  const one = await actionWhole(state, ctx, action);
  return one.ok ? accept({ action: one.value }) : one;
}

export function clockOf(state: State, ctx: CallContext, id: unknown): Outcome<C.ClockHeld, C.ClockUnknown> {
  const date = typeof id === "string" ? clockById(state, id) : null;
  const held = date === null ? null : clockHeld(new Eyes(state, ctx), date);
  return held === null ? refuse("clock_unknown") : accept(held);
}
export function courseOf(
  state: State,
  ctx: CallContext,
  id: unknown,
): Outcome<{ readonly entries: readonly EntryShown[]; readonly dates: readonly C.ClockHeld[] }, ActionUnknown> {
  const eyes = new Eyes(state, ctx);
  if (typeof id !== "string" || eyes.action(id) === null) return refuse("action_unknown");
  return accept({
    entries: eyes.entries(id),
    dates: inOrder(eyes, [id]).flatMap(({ date }) => clockHeld(eyes, date) ?? []),
  });
}

// ---- how they stand together ----

/** Every action the call may see of a project, or of any. */
export function everyAction(state: State, ctx: CallContext, project: string | null): readonly ActionBrief[] {
  const by = { project, kind: null, state: null, move: null, to: null, restsOn: null, basisMoved: false };
  const all: ActionBrief[] = [];
  let after: string | null = null;
  do {
    const page = actionsHeld(state.given.actions, ctx, by, after, ACTION_PAGE_MAX);
    if (!page.ok) throw new TypeError(`action-dates: a page of actions was refused (${page.code})`);
    all.push(...page.value.items);
    after = page.value.next;
  } while (after !== null);
  return all;
}
// canon:m3nb22 — A count is a disclosure
export async function actionsAtAGlanceRun(
  state: State,
  ctx: CallContext,
  { project }: { readonly project: string | null },
) {
  const refused = projectRefused(state, ctx, project);
  if (refused !== null) return refuse(refused);
  const eyes = new Eyes(state, ctx);
  const open = everyAction(state, ctx, project).filter((one) => goesOn(eyes, one.action));
  const pending = { them: 0, us: 0, undetermined: 0 };
  for (const { date, reading } of inOrder(
    eyes,
    open.map((one) => one.action),
  ))
    if (reading.stands === "pending" || reading.stands === "possibly_overdue") pending[date.owedBy] += 1;
  const last = (action: string) => eyes.entries(action).findLast((one) => one.stands);
  return accept({
    pending,
    ours: open.filter((one) => one.move === "ours").length,
    theirs: open.filter((one) => one.move === "theirs").length,
    replied: open.filter((one) => last(one.action)?.is === "received").length,
  });
}

// ---- its history ----

const HISTORY = "history";
/** What was done to the action and what was done to its dates are kept apart, each in the order of its instant and then
 *  of its act, by which the two are read as one. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export async function actionHistoryRun(
  state: State,
  ctx: CallContext,
  { action, after, limit }: { readonly action: string; readonly after: string | null; readonly limit: number },
) {
  const eyes = new Eyes(state, ctx);
  if (eyes.action(action) === null) return refuse("action_unknown");
  const list = `${HISTORY} ${action}`;
  const from = placeAfter(state, list, after);
  if (!from.ok) return from;
  const most = limitOf(limit, PAGE_MAX);
  const [at = "", act = ""] = from.value?.split("|") ?? [];
  const before = from.value === null ? null : { at: at as C.ActionAct["at"], act };
  const theirs = deedsOf(state.given.actions, ctx, action, before, most);
  if (!theirs.ok) return theirs;
  const doneBefore = (place: { readonly at: C.ActionAct["at"]; readonly act: string } | null) => {
    const next = deedsOf(state.given.actions, ctx, action, place, 1);
    return next.ok && next.value.length > 0;
  };
  // Of one instant, those of the action stand as they were given, by the order done, and the two kinds by their ids.
  const given = new Map(theirs.value.map(({ act }, at) => [act as string, at]));
  const later = (a: C.ActionAct, b: C.ActionAct): number => {
    if (a.at !== b.at) return a.at < b.at ? 1 : -1;
    const [one, other] = [given.get(a.act), given.get(b.act)];
    return one !== undefined && other !== undefined ? one - other : a.act < b.act ? 1 : -1;
  };
  const acts: C.ActionAct[] = [
    ...theirs.value.map(({ act, did, what, by, at, wrote, entry }) => ({ act, did, what, by, at, wrote, on: entry })),
    ...datesDone(eyes, action, before),
  ].sort(later);
  const items = acts.slice(0, most);
  const last = items.at(-1);
  // A page filled by the action's own acts alone may be the last there is.
  const more = acts.length > most || (theirs.value.length === most && doneBefore(theirs.value.at(-1) ?? null));
  return accept({ items, next: last !== undefined && more ? positionAt(state, list, `${last.at}|${last.act}`) : null });
}
/** What was done to an action's dates, before an act, as the call is told of it: of a line that it isn't, nothing says so. */
function datesDone(
  eyes: Eyes,
  action: string,
  before: { readonly at: string; readonly act: string } | null,
): readonly C.ActionAct[] {
  const { state } = eyes;
  const telling = removalTo(state, eyes.ctx);
  return state
    .rows(
      sql`SELECT d.act, d.clock, d.did, d.by_actor, d.at, d.wrote, d.project, d.proposal, d.aside_by, d.day, d.day_by, p.by_actor AS made_by, p.at AS made_at, p.machine FROM ${DEED} d LEFT JOIN ${PROPOSAL} p ON p.proposal = d.proposal WHERE d.action = ${action}`,
    )
    .filter(
      (row) => before === null || (row.at === before.at ? String(row.act) < before.act : String(row.at) < before.at),
    )
    .flatMap((row) => {
      const told = telling(row);
      const on = textOf(row.clock) as C.ClockId | null;
      if (told === null) return [];
      if (row.did === "date_passed") {
        const date = on === null ? null : clockById(state, on);
        if (date === null || !isPassingTold(eyes, date, row)) return [];
      }
      const at = { action: action as ActionId, project: eyes.action(action)?.project ?? null };
      const [act, slot] = [String(row.act), textOf(row.wrote)];
      return [
        {
          act,
          did: row.did as C.ActionAct["did"],
          what: null,
          by: row.by_actor as Actor | null,
          at: row.at as C.ActionAct["at"],
          wrote: slot === null || told === "act" ? null : eyes.written(at, { act, slot }).written,
          on,
        },
      ];
    });
}
