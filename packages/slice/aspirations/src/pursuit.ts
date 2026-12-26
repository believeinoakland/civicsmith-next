// What pursuing an aspiration left: its own acts, what was done on the goals under it, and what other packages keep of
// the projects whose objectives serve those, or have served one.
import { compareInstants, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { decisionsBy, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "@civicsmith/slice-understanding";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { goalOfRow, linksOf } from "./goals.ts";
import { actsOn, aspirationSeen, aspirationUnknown, seesAct } from "./held.ts";
import {
  type Act,
  actHeld,
  actOf,
  actRefused,
  mayLearn,
  orderAfter,
  placeRefused,
  positionAt,
  State,
  sessionRefused,
  write,
  writtenBy,
  writtenIf,
} from "./state.ts";
import { ACT, GOAL } from "./tables.ts";
import { accept, limitOf, must, once, refuse, textOf } from "./values.ts";

// ---- a dead end ----

/** One is met in the project named, or else in the project whose own the aspiration is. */
// canon:3dvba9 — Retiring an aspiration states what it taught; a dead end carries the member's note
export async function deadEndRun(state: State, ctx: CallContext, args: ArgsOf<"recordDeadEnd">) {
  const done = state.transact(ctx, (tx) => {
    const session = sessionRefused(ctx);
    if (session !== null) return refuse(session);
    const held = aspirationSeen(state, ctx, args.aspiration);
    if (held === null) return aspirationUnknown(args.aspiration);
    if (held.member !== null && held.member !== ctx.caller)
      return refuse("not_your_aspiration", { items: [held.aspiration] });
    // One of a member's own aspiration is theirs to record, whether or not they hold contribute.
    const refused = held.member === null ? actRefused(state, ctx) : null;
    if (refused !== null) return refuse(refused);
    const project = args.project ?? held.project;
    const place = project === null ? null : placeRefused(state, ctx, project);
    if (place !== null) return place;
    const note = textOf("note", args.note, TEXT_MAX.reason);
    if (!note.ok) return note;
    const act = write(state, tx, ctx, {
      did: "dead_end",
      thing: held.aspiration,
      project,
      texts: { note: note.value },
    });
    const kept = actHeld(state, act);
    const entry = entryOf(state, must(kept === null ? refuse("act_missing") : accept(kept), "a dead end"));
    return accept({ entry, elsewhere: held.project !== null && held.project !== project });
  });
  if (!done.ok) return done;
  if (done.value.elsewhere) await arm(state.given.scheduler);
  return accept({ entry: done.value.entry });
}

// ---- the record ----

/** What an act here left, as the record tells it. */
function entryOf(state: State, act: Act): C.PursuitEntry {
  const { at, by, project } = act;
  const goal = act.thing as C.GoalId;
  const said = (name: "statement" | "taught") => writtenBy(state, act.act, name);
  switch (act.did) {
    case "declared":
    case "revised":
      return { at, by, project, what: act.did, said: said("statement"), why: writtenIf(state, act, "why") };
    case "retired":
      return { at, by, project, what: "retired", said: said("taught"), why: null };
    case "dead_end":
      return { at, by, project, what: "dead_end", note: writtenBy(state, act.act, "note") };
    case "goal_declared":
      return { at, by, project, what: "goal_opened", goal };
    case "goal_closed":
      return { at, by, project, what: "goal_closed", goal };
    case "linked":
      return { at, by, project, what: "objective_linked", goal };
    case "unlinked":
      return { at, by, project, what: "objective_unlinked", goal };
    default:
      throw new TypeError(`aspirations: an act that leaves nothing in a pursuit (${act.did})`);
  }
}
const FOUND = { adopted: "finding_adopted", deferred: "finding_deferred", set_aside: "finding_set_aside" } as const;
const LEFT: readonly Act["did"][] = ["declared", "revised", "retired", "dead_end"];
const LEFT_ON_GOALS: readonly Act["did"][] = ["goal_declared", "goal_closed", "linked", "unlinked"];

/** Reads on, newest first, before an instant, until there is as much as was asked or nothing more. No reader parts
 *  what is of one instant, so nothing lies between two of its answers. */
function readOn<T extends { readonly at: Instant }>(
  before: Instant | null,
  needed: number,
  ask: (before: Instant | null, limit: number) => readonly T[],
): readonly T[] {
  const found: T[] = [];
  let from = before;
  while (found.length < needed) {
    const some = ask(from, Math.min(needed - found.length, UNDERSTANDING_PAGE_MAX));
    const last = some.at(-1);
    if (last === undefined) break;
    found.push(...some);
    from = last.at;
  }
  return found;
}
async function sourceOn(
  before: Instant | null,
  needed: number,
  ask: (before: Instant | null, limit: number) => ReturnType<C.PursuitSource>,
): Promise<readonly C.PursuitEntry[] | null> {
  const found: C.PursuitEntry[] = [];
  let from = before;
  while (found.length < needed) {
    const some = await ask(from, Math.min(needed - found.length, UNDERSTANDING_PAGE_MAX));
    if (some === null) return null;
    const last = some.at(-1);
    if (last === undefined) break;
    found.push(...some);
    from = last.at;
  }
  return found;
}

// canon:7wj7d7 — An aspiration keeps a pursuit record, dead ends included, that survives its retirement
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export async function pursuitRun(state: State, ctx: CallContext, args: ArgsOf<"pursuit">) {
  const held = aspirationSeen(state, ctx, args.aspiration);
  if (held === null) return aspirationUnknown(args.aspiration);
  const { aspiration } = held;
  const list = JSON.stringify(["pursuit", aspiration]);
  // A position holds an instant, in milliseconds, and how many of that instant were given.
  const after = args.after === null ? null : orderAfter(state, list, args.after, 2);
  if (after !== null && !after.ok) return after;
  const [until, given] = after === null ? [null, 0] : [after.value[0] ?? 0, after.value[1] ?? 0];
  const limit = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  // What is of the last instant given is read whole again, and what of it was given is passed over.
  const before = until === null ? null : instantAt(until + 1, "millisecond");
  const needed = limit + given + 1;

  const goals = state.rows(sql`SELECT * FROM ${GOAL} WHERE under = ${aspiration}`).map(goalOfRow);
  const links = goals.flatMap(({ goal }) => linksOf(state, goal));
  // Whoever serves a goal under it now, or has served one.
  const projects = once(links.flatMap((link) => (link.project === null ? [] : [link.project]))).filter((project) =>
    mayLearn(state, ctx, project),
  );
  const onGoals = goals.flatMap(({ goal }) =>
    state.rows(sql`SELECT * FROM ${ACT} WHERE thing = ${goal} ORDER BY n DESC`).map(actOf),
  );
  const own = [
    ...actsOn(state, aspiration).filter((act) => LEFT.includes(act.did)),
    ...onGoals.filter((act) => LEFT_ON_GOALS.includes(act.did)),
  ]
    .filter((act) => (before === null || compareInstants(act.at, before) < 0) && seesAct(state, ctx, act))
    .sort((a, b) => b.n - a.n);
  const decided = readOn(before, needed, (from, most) =>
    decisionsBy(state.given.understanding, ctx, projects, from, most),
  ).map(({ at, by, project, did, finding }): C.PursuitEntry => ({ at, by, project, what: FOUND[did], finding }));

  const unread: string[] = [];
  const told: C.PursuitEntry[] = [];
  for (const [name, source] of state.sources) {
    const some = await sourceOn(before, needed, (from, most) =>
      source(ctx, { aspiration, projects, before: from, limit: most }),
    );
    if (some === null) unread.push(name);
    else told.push(...some);
  }
  // Each part comes newest first, and a sort keeps the order of what is of one instant.
  const found = [...own.map((act) => entryOf(state, act)), ...decided, ...told].sort((a, b) =>
    compareInstants(b.at, a.at),
  );
  const items = found.slice(given, given + limit);
  const last = items.at(-1);
  if (last === undefined || found.length <= given + limit) return accept({ items, next: null, unread });
  const at = Date.parse(last.at);
  const ofIt = found.slice(0, given + limit).filter((entry) => Date.parse(entry.at) === at).length;
  return accept({ items, next: positionAt(state, list, [at, ofIt]), unread });
}

export const registerPursuitSource: typeof C.registerPursuitSource = (handle, name, source) => {
  const { sources } = State.of(handle);
  if (sources.has(name)) return refuse("source_taken");
  sources.set(name, source);
  return accept(true);
};
