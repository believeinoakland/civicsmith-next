// What is read of holds: one, the lists, and what a release would free, each as the call may see it.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { actionOf, entriesOf } from "@civicsmith/slice-action";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { onFor } from "./acts.ts";
import { type ArgsOf, PAGE_MAX } from "./declare.ts";
import { type HeldHold, holdsHeld, idOf } from "./held.ts";
import { promptingDocuments, reaching } from "./reach.ts";
import { holdFor, holdShown, onAllowed, pressureFor } from "./sight.ts";
import { orderAt, positionAt, State } from "./state.ts";
import { concerning } from "./texts.ts";
import { accept, limitOf, refuse } from "./values.ts";

export const litigationHoldOf: typeof C.litigationHoldOf = (handle, ctx, id) => {
  const state = State.of(handle);
  const hold = holdFor(state, ctx, id, "look");
  return hold === null ? refuse("hold_not_found") : accept(holdShown(state, ctx, hold));
};

const newestFirst = (a: HeldHold, b: HeldHold): number => b.n - a.n;
const seenBy = (state: State, ctx: CallContext) => (hold: HeldHold) => onAllowed(state, ctx, hold.on, "look");

export const holdsOver: typeof C.holdsOver = (handle, ctx, { project, actions }) => {
  const state = State.of(handle);
  try {
    const found = new Map<string, { hold: HeldHold; actions: (typeof actions)[number][] }>();
    const reach = reaching(state);
    const take = (over: Id<string>, action: (typeof actions)[number] | null) => {
      for (const { hold } of reach(over)) {
        const one = found.get(hold.hold) ?? { hold, actions: [] };
        found.set(hold.hold, action === null ? one : { hold, actions: [...one.actions, action] });
      }
    };
    if (project !== null) take(project, null);
    for (const action of new Set(actions)) take(action, action);
    const sees = seenBy(state, ctx);
    return [...found.values()]
      .filter(({ hold }) => sees(hold))
      .sort((a, b) => newestFirst(a.hold, b.hold))
      .map((one) => ({ hold: holdShown(state, ctx, one.hold), actions: one.actions }));
  } catch {
    return null;
  }
};

// ---- the list ----

/** Whether a hold is on a thing, on what that belongs to, or on an entry of it. */
function isOver(asked: C.HoldOn, project: Id<string> | null, { on }: HeldHold): boolean {
  if ("project" in on && !("case" in on) && on.project === project) return true;
  if ("case" in on) return "case" in asked && on.case === asked.case;
  if ("entry" in asked) return "entry" in on ? on.entry === asked.entry : "action" in on && on.action === asked.action;
  return "action" in asked && "action" in on && on.action === asked.action;
}
/** Who placed a hold that stands on something this administrator may not see, each once and by name, so that nothing
 *  tells how many holds there are or in what order they came. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
const unseenBy = (state: State, ctx: CallContext) => {
  if (ctx.class !== "interface" || !ctx.sight.administers) return [];
  const sees = seenBy(state, ctx);
  return [
    ...new Set(
      holdsHeld(state, { standing: true })
        .filter((hold) => !sees(hold))
        .map(({ placed }) => placed.by),
    ),
  ].sort();
};
export async function holdsRun(
  state: State,
  ctx: CallContext,
  { on, released, after, limit }: ArgsOf<typeof C.litigationHolds>,
) {
  const of = on === null ? null : onFor(state, ctx, on, "look");
  if (of !== null && !of.ok) return of;
  const from = orderAt(state, "holds", after);
  if (!from.ok) return from;
  const before = from.value ?? Number.MAX_SAFE_INTEGER;
  const most = limitOf(limit, PAGE_MAX);
  const sees = seenBy(state, ctx);
  const found = holdsHeld(state, { standing: !released })
    .filter((hold) => hold.n < before && (of === null || isOver(of.value.on, of.value.project, hold)) && sees(hold))
    .sort(newestFirst);
  const page = found.slice(0, most);
  const last = page.at(-1);
  return accept({
    items: page.map((hold) => holdShown(state, ctx, hold)),
    next: found.length > most && last !== undefined ? positionAt(state, "holds", last.n) : null,
    unseen: unseenBy(state, ctx),
  });
}

// ---- before a release ----

/** What a hold on a project keeps of it, and so one on a case, since nothing can tell apart what the case may come to
 *  rest on. */
const OF_A_PROJECT = ["actions", "documents", "determinations", "project_work", "policies", "other"] as const;

/** What a release would free: each kind of which something is reached by this hold and by no other that stands and the
 *  call may see. It is asked of the one judge, for each thing the hold is on or names. */
export async function beforeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.beforeReleasing>) {
  const held = holdFor(state, ctx, args.hold, "look");
  if (held === null) return refuse("hold_not_found", concerning(args.hold));
  if (held.released !== null) return refuse("hold_released", concerning(args.hold));
  const sees = seenBy(state, ctx);
  const isOther = (hold: HeldHold) => hold.hold !== held.hold && sees(hold);
  const reach = reaching(state);
  const isFreed = (thing: string): boolean => !reach(thing).some(({ hold }) => isOther(hold));
  const seen = (documents: readonly string[]): readonly string[] => {
    const all = [...new Set(documents)] as Id<string>[];
    return thingsSeen(state.given.stances, ctx, all).flatMap((how, i) => (how === "seen" ? (all[i] ?? []) : []));
  };
  const { on, from, notices } = held;
  const frees: C.KeptByHold[] = [];
  if ("project" in on) {
    if (isFreed(on.project)) frees.push(...OF_A_PROJECT);
  } else {
    if (isFreed(on.action)) frees.push("actions");
    if (seen(documentsNamed(state, ctx, on.action)).some(isFreed)) frees.push("documents");
  }
  if (from !== null && pressureFor(state, ctx, from, "look") !== null)
    if ([idOf(from), ...seen(promptingDocuments(state, held))].some(isFreed)) frees.push("prompting");
  const sent = notices.flatMap(({ document }) => document ?? []);
  if (notices.length > 0 && [held.hold, ...seen(sent)].some(isFreed)) frees.push("notices");
  const isLast = !holdsHeld(state, { standing: true }).some(isOther);
  if (isLast) frees.push("no_project");
  return accept({ hold: holdShown(state, ctx, held), frees, freesInbox: isLast });
}
/** The documents an action names to the call: what it rests on, and what holds its letters and receipts. */
function documentsNamed(state: State, ctx: CallContext, action: string): readonly string[] {
  const { actions } = state.given;
  const [held, letters] = [actionOf(actions, ctx, action), entriesOf(actions, ctx, action)];
  const rests = held.ok ? held.value.rests.flatMap(({ on }) => ("document" in on ? on.document : [])) : [];
  const sent = (letters.ok ? letters.value : []).flatMap(({ held, receipt }) => [held, receipt?.held ?? null]);
  return [...rests, ...sent.flatMap((it) => (it !== null && "document" in it ? (it.document ?? []) : []))];
}
