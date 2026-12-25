// The packages whose tables leave locked, and what they answer of a member's sight.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type LockedRow, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { State } from "./state.ts";
import { OPENED, PUT_BACK } from "./tables.ts";
import { accept, refuse } from "./values.ts";

export const registerLockedOwner: typeof C.registerLockedOwner = (handle, owner) => {
  const { owners } = State.of(handle);
  if (owners.some((held) => held.owner === owner.owner)) return refuse("locked_owner_registered");
  owners.push(owner);
  return accept(true);
};
export const lockedOwners: typeof C.lockedOwners = (handle) => State.of(handle).owners.map(({ owner }) => owner);

/** What a row says beside its own key, by the columns that hold it. A mark that something was expunged says nothing. */
export const saidBy = ({ key, row }: LockedRow): readonly string[] =>
  Object.entries(row).flatMap(([name, held]) => (held === null || String(held) === key ? [] : [name]));

/** Whether the call may see something of a source, or may hold a part of a copy put back that says so and is closed. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export function seesSomething(state: State, ctx: CallContext): boolean {
  const closed = sql`SELECT 1 AS closed FROM ${PUT_BACK} p WHERE p.kind = 'complete' AND NOT EXISTS (SELECT 1 FROM ${OPENED} o WHERE o.copy = p.copy AND o.member = ${ctx.caller}) LIMIT 1`;
  const seen = state.owners.some((owner) => owner.seen(ctx).some((row) => saidBy(row).length > 0));
  return seen || state.row(closed) !== null;
}

/** How many rows each owner has ever expunged, as one text, which changes with any of them. */
export const expungedSoFar = (state: State): string =>
  JSON.stringify(state.owners.map(({ owner, expungings }) => [owner, expungings()]));
