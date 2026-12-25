// What other packages ask here: how a follow or a policy's watch stands and whether a call sees it, which bodies are
// followed over which days, and what a member stands behind; and the answer to a question about a follow, carried out in
// the transaction of the package that asked it.
import { localDay } from "@civicsmith/found-civil-time";
import { instantAt } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { setEndIn, stopIn } from "./acts.ts";
import { projectsSeeing } from "./slot.ts";
import { type KeptFollow, keptOf, keptRows, State, seenBy, sees, standsNow } from "./state.ts";
import { ENTRY, FOLLOWED } from "./tables.ts";
import { accept, refuse } from "./values.ts";

export const registerReliers: typeof C.registerReliers = (following, reliers) => {
  const state = State.of(following);
  if (state.reliers !== null) return refuse("slot_filled");
  state.reliers = reliers;
  return accept(true);
};

export const watchStands: typeof C.watchStands = (following, id) => {
  const state = State.of(following);
  const [kept = null] = keptOf(state, [id]);
  if (kept === null) return null;
  return {
    state: standsNow(state, kept),
    project: kept.kind === "follow" ? kept.project : null,
    seenBy: projectsSeeing(state, kept),
    until: kept.until?.day ?? null,
    policy: kept.kind === "policy",
  };
};
export const followSeen: typeof C.followSeen = (following, ctx, id) => seenBy(State.of(following), ctx, id) !== null;

// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export const stopOrKeep: typeof C.stopOrKeep = (following, tx, ctx, follow, answer) => {
  const state = State.of(following);
  const joined = state.join(tx);
  const done =
    answer === "stop" ? stopIn(state, joined, ctx, follow, null) : setEndIn(state, joined, ctx, follow, answer.keep);
  return done.ok ? accept(true) : done;
};

/** Days from one to another, both included; `null` for no end on that side. */
type Days = { readonly from: string | null; readonly until: string | null };
const DAY = 24 * 60 * 60 * 1000;
const nextTo = (day: string, days: 1 | -1): string => new Date(Date.parse(day) + days * DAY).toISOString().slice(0, 10);
const earlier = (a: string | null, b: string | null): string | null => (a === null || (b !== null && b < a) ? b : a);

/** The last day for which a follow counts, `null` where it goes on: its own last day once that has passed, and the day
 *  before the one on which it was stopped. */
function countsUntil(state: State, kept: KeptFollow): string | null {
  const stands = standsNow(state, kept);
  if (stands === "ended") return kept.until?.day ?? null;
  if (stands !== "stopped") return null;
  const [row] = state.rows(
    sql`SELECT at FROM ${ENTRY} WHERE followed = ${kept.id} AND did = 'stopped' ORDER BY n DESC LIMIT 1`,
  );
  const day = localDay(instantAt(Date.parse(String(row?.at)), "second"), state.zone());
  if (typeof day !== "string") throw new TypeError(`following: the day of a stop was refused (${day.refused})`);
  return nextTo(day, -1);
}
/** The days for which a follow follows a body, or a proceeding, whose id it is about; `null` where it follows neither. */
function daysOf(state: State, kept: KeptFollow): Days | null {
  const { reads } = kept;
  if (reads.of === "body")
    return { from: reads.period.from, until: earlier(reads.period.until, countsUntil(state, kept)) };
  return reads.of === "register" && reads.about?.of === "proceeding"
    ? { from: null, until: countsUntil(state, kept) }
    : null;
}
/** Whether days together hold every one asked. */
function areCovered(days: readonly Days[], from: string, to: string): boolean {
  let open: string = from;
  for (;;) {
    const last = days.reduce<Days | null>((furthest, one) => {
      const holds = (one.from === null || one.from <= open) && (one.until === null || one.until >= open);
      return holds && (furthest === null || earlier(furthest.until, one.until) === furthest.until) ? one : furthest;
    }, null);
    if (last === null) return false;
    if (last.until === null || last.until >= to) return true;
    open = nextTo(last.until, 1);
  }
}

// canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
// canon:m3nb22 — A count is a disclosure
export const followReader: typeof C.followReader = (following) => {
  const state = State.of(following);
  return (ctx, body, from, to) => {
    const about = keptRows(state, sql`SELECT * FROM ${FOLLOWED} WHERE kind = 'follow' AND about = ${body}`);
    const days = about.flatMap((kept) => {
      if (kept.kind !== "follow" || !(ctx.class === "scheduler" || sees(state, ctx, kept))) return [];
      return daysOf(state, kept) ?? [];
    });
    return accept(areCovered(days, from, to));
  };
};

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const standingBehind: typeof C.standingBehind = (following) => {
  const state = State.of(following);
  return async (member) =>
    keptRows(state, sql`SELECT * FROM ${FOLLOWED} WHERE member = ${member} AND state = 'standing' ORDER BY id`)
      .filter((kept) => standsNow(state, kept) === "standing")
      .flatMap((kept) => {
        const projects = kept.kind === "follow" ? [kept.project] : (projectsSeeing(state, kept) ?? [null]);
        return projects.map((project) => ({ ref: kept.id, project }));
      });
};
