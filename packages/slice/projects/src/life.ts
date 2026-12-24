// Closing a project and opening it again. There is one closed state: `resolved` and `superseded` are kept here, and
// `abandoned` is authority's deactivation, of which only the owner's words and what was left unknown are kept here.
import {
  deactivateProject,
  type LifecycleEntry,
  type ProjectId,
  projectHistory,
  reactivateProject,
} from "@civicsmith/kernel-authority";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Act, isAct } from "./acts.ts";
import { keepAct } from "./books.ts";
import { goesOn } from "./goes-on.ts";
import { TEXT_MAX } from "./limits.ts";
import { leftIn, measure, seesGap } from "./measure.ts";
import { isNeedWithheld } from "./objective.ts";
import { accept, refuse } from "./outcome.ts";
import { pageOf } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { ownsAs, type Reading, readAs, seesInFull, whoAndWhen } from "./sight.ts";
import type { Shelf } from "./state.ts";
import { fitWatches } from "./watches.ts";
import type { Said } from "./words.ts";
import { type ActOf, abandoningHeld, closingHeld } from "./work.ts";
import { reasonOf, stirred, writing } from "./write.ts";

/** Whether a project is open, closed here, or deactivated, whatever was closed here besides. */
// canon:c8ww8a — Only owners deactivate and reactivate a project
export function standingOf(shelf: Shelf, acts: readonly Act[]): "open" | "closed" | "deactivated" {
  if (!shelf.state.given.activeProject(shelf.project)) return "deactivated";
  return closingHeld(acts) === null ? "open" : "closed";
}

/** What was left unknown, as far as the reader may see it. */
// canon:m3nb22 — A count is a disclosure
function leftShown(reading: Reading, left: C.LeftUnknown): C.LeftUnknown {
  const gaps = left.gaps.filter((gap) => seesGap(reading, gap));
  const isLess = gaps.length < left.gaps.length || isNeedWithheld(reading);
  return {
    gaps,
    more: left.more,
    state: isLess && left.state !== "cannot_be_computed" ? "undetermined" : left.state,
    withheld: left.withheld || isLess,
  };
}

type Closed = Extract<C.Life, { readonly is: "closed" }>;
function closedShown(reading: Reading, said: Said, act: ActOf<"closed">): Closed {
  const { supersededBy } = act;
  const { state, ctx } = reading;
  // canon:8q1yq0 — A fork does not disclose the original
  const isTold =
    supersededBy !== null && (seesInFull(ctx, supersededBy) || state.given.hidden(supersededBy)?.hidden === false);
  return {
    is: "closed",
    as: act.as,
    ...whoAndWhen(act),
    why: said.of(act, "why"),
    supersededBy: isTold ? supersededBy : null,
    left: leftShown(reading, act.left),
  };
}

type Turned = { readonly by: Actor; readonly at: Instant };
/** Authority's own last word on whether the project is deactivated, `null` where the call is not given its history. */
async function turnedOff({
  state,
  ctx,
  project,
}: Reading): Promise<{ readonly off: Turned; readonly on: Turned | null } | null> {
  const read = await call(state.given.ops, ctx, projectHistory, { project: project as ProjectId });
  if (!read.ok) return null;
  const turns = read.value.filter((one): one is LifecycleEntry => one.kind === "abandoned" || one.kind === "reopened");
  const last = turns.at(-1);
  if (last === undefined || last.kind !== "abandoned") return null;
  return { off: last, on: turns.findLast(({ kind }) => kind === "reopened") ?? null };
}

/** Where the project's life stands, for the call. */
// canon:tg3dnr — A project's states
// canon:1j31gn — An abandoned project never reads as a finished one
export async function lifeOf(reading: Reading): Promise<C.Life> {
  const { shelf } = reading;
  const { book } = reading.work();
  const acts = book?.acts ?? [];
  const standing = standingOf(shelf, acts);
  if (standing === "open") return { is: "open" };
  const said = reading.said(book?.id ?? "");
  const closing = closingHeld(acts);
  if (standing === "closed" && closing !== null) return closedShown(reading, said, closing);
  const turned = await turnedOff(reading);
  const written = abandoningHeld(acts);
  // What was written here before authority last opened the project again is of an earlier closing.
  const isOf = written !== null && (turned?.on == null || Date.parse(written.at) >= Date.parse(turned.on.at));
  const shown = isOf ? closedShown(reading, said, written) : null;
  return {
    is: "closed",
    as: "abandoned",
    by: turned?.off.by ?? shown?.by ?? null,
    at: turned?.off.at ?? shown?.at ?? null,
    why: shown?.why ?? null,
    supersededBy: null,
    left: shown?.left ?? null,
  };
}

// canon:tg3dnr — A project's states
// canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
export const closeRun: RunOf<typeof C.closeProject> = async (state, ctx, args) => {
  const owned = ownsAs(state, ctx, args.project);
  if (!owned.ok) return owned;
  const { as, supersededBy } = args;
  const why = args.why === null ? null : reasonOf(args.why, TEXT_MAX.reason);
  if (args.why !== null && why === null) return refuse("text_malformed");
  if (supersededBy !== null) {
    const position = state.given.position(ctx, supersededBy as Id<string>);
    const isJoined = position === "joined" || position === "owner";
    if (as !== "superseded" || supersededBy === args.project || !isJoined)
      return refuse("thing_unknown", { items: [supersededBy as Id<string>] });
  }
  const measured = await measure(owned.value, owned.value.work().work);
  const turned = state.given.activeProject(owned.value.project) ? null : await turnedOff(owned.value);

  const now = ownsAs(state, ctx, args.project);
  if (!now.ok) return now;
  const reading = now.value;
  const { shelf } = reading;
  const { book, work } = reading.work();
  const acts = book?.acts ?? [];
  const standing = standingOf(shelf, acts);
  const abandoned = abandoningHeld(acts);
  // One deactivated by authority's own act has kept no gaps, and its watches go on: both are made good, once.
  const isDone =
    abandoned !== null &&
    (turned?.on == null || Date.parse(abandoned.at) >= Date.parse(turned.on.at)) &&
    work.watched === null;
  if (standing === "closed" || (standing === "deactivated" && (as !== "abandoned" || isDone)))
    return refuse("lifecycle_unchanged");
  if (work.watched !== null) fitWatches(reading, []);
  // A closing cut short before authority heard of it is written again, and the later one is the one that stands.
  const written = writing(reading, (tx) =>
    accept(
      keepAct(
        shelf,
        tx,
        ctx,
        book ?? { kind: "work" },
        {
          did: "closed",
          as,
          supersededBy: supersededBy as Id<string> | null,
          left: leftIn(measured, isNeedWithheld(reading)),
        },
        { why },
        { did: "closed" },
      ),
    ),
  );
  if (!written.ok) return written;
  if (as === "abandoned" && standing !== "deactivated") {
    // The owner's words stay here alone, where they can be expunged.
    const done = await call(state.given.ops, ctx, deactivateProject, {
      project: reading.project as ProjectId,
      reason: null,
    });
    if (!done.ok && done.code !== "lifecycle_unchanged")
      throw new TypeError(`projects: authority refused a deactivation (${done.code})`);
  }
  const again = reading.again();
  return accept(await stirred(reading, { life: await lifeOf(again), work: await goesOn(again) }));
};

export const reopenRun: RunOf<typeof C.reopenProject> = async (state, ctx, args) => {
  const owned = ownsAs(state, ctx, args.project);
  if (!owned.ok) return owned;
  const reading = owned.value;
  const { shelf } = reading;
  const why = reasonOf(args.reason, TEXT_MAX.reason);
  if (why === null) return refuse("text_malformed");
  const { book } = reading.work();
  const acts = book?.acts ?? [];
  const standing = standingOf(shelf, acts);
  if (standing === "open") return refuse("lifecycle_unchanged");
  if (standing === "deactivated") {
    const done = await call(state.given.ops, ctx, reactivateProject, { project: reading.project as ProjectId });
    if (!done.ok && done.code !== "lifecycle_unchanged")
      throw new TypeError(`projects: authority refused a reactivation (${done.code})`);
  }
  const written = writing(reading, (tx) => {
    const now = reading.again().work().book;
    return accept(keepAct(shelf, tx, ctx, now ?? { kind: "work" }, { did: "reopened" }, { why }, { did: "reopened" }));
  });
  if (!written.ok) return written;
  return accept(await stirred(reading, { life: await lifeOf(reading.again()) }));
};

export const lifeRun: RunOf<typeof C.projectLife> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const { book } = reading.work();
  const said = reading.said(book?.id ?? "");
  const all = (book?.acts ?? []).filter((act) => isAct(act, "closed") || isAct(act, "reopened")).reverse();
  const page = pageOf(["life", args.project], all, ({ act }) => act, args.after, args.limit);
  if (!page.ok) return page;
  const items = page.value.items.map((act) =>
    isAct(act, "closed")
      ? closedShown(reading, said, act)
      : ({ is: "reopened", ...whoAndWhen(act), why: said.of(act, "why") } as const),
  );
  const withheld = items.some((one) => one.is === "closed" && one.left?.withheld === true);
  return accept({
    life: await lifeOf(reading),
    history: { items, next: page.value.next, withheld, sourceWithheld: false },
  });
};
