// Who may be told of what the feed tells, each change by its position in it.
import type { Id } from "@civicsmith/kernel-grammar";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { factSeen } from "./facts.ts";
import type { PeriodHeld } from "./norms.ts";
import { seenOnce } from "./seen-once.ts";
import { json, text } from "./shapes.ts";
import { NormsState } from "./state.ts";
import { CHANGE, NORM } from "./tables.ts";

/** Of each thing that a norm says of when it is in force, and that a call reads whole or not at all, the documents it
 *  rests on; one expunged since is named there still. */
function boundsOf(norm: Row): readonly (readonly string[])[] {
  const { start, end } = json<PeriodHeld>(norm.period);
  const { saysOfItself, currentThrough } = json<C.Copy>(norm.copy);
  const basis = norm.basis === null ? null : json<C.VersionBasis>(norm.basis);
  return [start, end, ...saysOfItself, currentThrough, basis].map(documentsIn);
}
/** Every document named anywhere in what a norm says. */
export const documentsIn = (said: unknown): readonly string[] =>
  typeof said !== "object" || said === null
    ? []
    : Object.entries(said).flatMap(([key, one]) =>
        key === "document" && typeof one === "string" ? [one] : documentsIn(one),
      );

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
export const normChangesSeen: typeof C.normChangesSeen = (norms, ctx, changes) => {
  const state = NormsState.of(norms).serve();
  const sees = seenOnce(state, ctx);
  const isSeen = (position: C.NormsPosition): boolean => {
    const [told] = state.rows(sql`SELECT * FROM ${CHANGE} WHERE position = ${position}`);
    if (told === undefined) return false;
    const subject = text(told.subject);
    if (told.fact_kind !== null) return factSeen(state, ctx, subject, sees) !== null;
    const norm = state.normRow(ctx, subject);
    if (norm === null) return false;
    if (told.did === "expunged")
      return json<readonly string[]>(told.expunged).some((gone) =>
        boundsOf(norm).some((bound) => bound.includes(gone) && bound.every(sees.document)),
      );
    // That one still limited was shared further, with its material, would tell of a project the call may not see.
    if (told.did === "released" && ctx.sight.projects !== "all")
      return wholeRestriction(state.record, norm.id as Id<string>) === null;
    if (told.did !== "superseded") return true;
    // What superseded it is part of the change, and may be hidden where the older norm is not.
    return state
      .rows(sql`SELECT id FROM ${NORM} WHERE supersedes = ${subject}`)
      .every(({ id }) => state.normRow(ctx, id) !== null);
  };
  return changes.map((position) => (isSeen(position) ? "seen" : "withheld"));
};
