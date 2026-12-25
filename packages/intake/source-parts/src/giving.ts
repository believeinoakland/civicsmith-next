// The parts as they were made, given to whoever carries them, and let go of.
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { State } from "./state.ts";
import { copyHeld, doneWith, pageGiven, stands } from "./states.ts";
import { PAGE } from "./tables.ts";
import { accept, refuse } from "./values.ts";

export const partsMade: typeof C.partsMade = (handle, copy) => {
  const state = State.of(handle);
  const held = copyHeld(state, copy);
  if (held === null || !stands(state, held)) return null;
  return { making: held.making, pages: held.pages, locks: held.locks };
};

/** One time in two. */
const byChance = (state: State) => (): boolean => {
  const drawn = new Uint8Array(1);
  state.given.randomness.fill(drawn);
  return ((drawn[0] ?? 0) & 1) === 1;
};

export const partPage: typeof C.partPage = (handle, copy, making, part, page) => {
  const state = State.of(handle);
  const held = copyHeld(state, copy);
  if (held === null || held.making !== making || !stands(state, held)) return refuse("part_page_unknown");
  const row = state.row(
    sql`SELECT sealed FROM ${PAGE} WHERE copy = ${copy} AND making = ${making} AND part = ${part} AND page = ${page}`,
  );
  if (row === null) return refuse("part_page_unknown");
  state.write((tx) => pageGiven(tx, held, part, page, byChance(state)));
  return accept(row.sealed as Uint8Array);
};

export const endParts: typeof C.endParts = (handle, copy) => {
  State.of(handle).write((tx) => doneWith(tx, copy));
};
