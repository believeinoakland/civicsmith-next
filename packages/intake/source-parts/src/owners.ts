// The packages whose tables leave locked, and what they answer of a member's sight.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { State } from "./state.ts";
import { saysSomething } from "./staying-out.ts";
import { OPENED, PART_PAGE, PUT_BACK } from "./tables.ts";
import { accept, refuse } from "./values.ts";

export const registerLockedOwner: typeof C.registerLockedOwner = (handle, owner) => {
  const { owners } = State.of(handle);
  if (owners.some((held) => held.owner === owner.owner)) return refuse("locked_owner_registered");
  owners.push(owner);
  return accept(true);
};
export const lockedOwners: typeof C.lockedOwners = (handle) => State.of(handle).owners.map(({ owner }) => owner);

/** Whether the call may see something that leaves locked, or may hold a part of a copy put back that says so, is kept
 *  here and is closed. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export function seesSomething(state: State, ctx: CallContext): boolean {
  const closed = sql`SELECT 1 AS closed FROM ${PUT_BACK} p WHERE EXISTS (SELECT 1 FROM ${PART_PAGE} g WHERE g.copy = p.copy) AND NOT EXISTS (SELECT 1 FROM ${OPENED} o WHERE o.copy = p.copy AND o.member = ${ctx.caller}) LIMIT 1`;
  const seen = state.owners.some((owner) => owner.seesAny?.(ctx) ?? owner.seen(ctx).some(saysSomething));
  return seen || state.row(closed) !== null;
}

/** How many rows each owner has ever expunged, as one text, which changes with any of them. */
export const expungedSoFar = (state: State): string =>
  JSON.stringify(state.owners.map(({ owner, expungings }) => [owner, expungings()]));
