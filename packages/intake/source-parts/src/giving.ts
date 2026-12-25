// The parts as they were made, given to whoever carries them, and let go of.
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { expungedSoFar } from "./owners.ts";
import { State } from "./state.ts";
import { copyHeld, doneWith, isToSettle, pageGiven, settled, stands } from "./states.ts";
import { PAGE } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** One time in two. */
const byChance = (state: State): boolean => {
  const drawn = new Uint8Array(1);
  state.given.randomness.fill(drawn);
  return ((drawn[0] ?? 0) & 1) === 1;
};

export const partsMade: typeof C.partsMade = (handle, copy) => {
  const state = State.of(handle);
  const held = copyHeld(state, copy);
  if (held === null || !stands(held)) return null;
  if (isToSettle(held)) {
    // Chance and an expunging have their say at this one moment, so that neither is told from the other: a making that
    // stopped standing at any later one would tell of an expunging.
    // canon:m3nb22 — A count is a disclosure
    const drawn = byChance(state);
    const anew = held.expunged !== expungedSoFar(state) || drawn;
    state.write((tx) => settled(tx, held, anew));
    if (anew) return null;
  }
  return { making: held.making, pages: held.pages, locks: held.locks };
};

export const partPage: typeof C.partPage = (handle, copy, making, part, page) => {
  const state = State.of(handle);
  const held = copyHeld(state, copy);
  if (held === null || held.making !== making || !stands(held)) return refuse("part_page_unknown");
  const row = state.row(
    sql`SELECT sealed FROM ${PAGE} WHERE copy = ${copy} AND making = ${making} AND part = ${part} AND page = ${page}`,
  );
  if (row === null) return refuse("part_page_unknown");
  state.write((tx) => pageGiven(tx, held, part, page));
  return accept(row.sealed as Uint8Array);
};

export const endParts: typeof C.endParts = (handle, copy) => {
  State.of(handle).write((tx) => doneWith(tx, copy));
};
