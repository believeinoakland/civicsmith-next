// The numbers of a comparison of two large files, put away in storage while it lasts: none is a word of either file, and
// none is kept once the comparison has ended.
import { sql } from "@civicsmith/kernel-store";
import type { Shelf } from "./rows/compare.ts";
import { type FollowingState, runIn } from "./state.ts";
import { SHELF } from "./tables.ts";
import { HOUR } from "./values.ts";

/** Longer than the platform lets any comparison go on: what is older was left by one that was stopped. */
const LEFT_AFTER = HOUR;

/** A wait of no time, by the platform's own timers, which lets the object's other requests be answered. */
const pause = (): Promise<void> => {
  const { setTimeout } = globalThis as unknown as { setTimeout: (call: () => void, milliseconds: number) => unknown };
  return new Promise((resolve) => void setTimeout(resolve, 0));
};

/** Clears what a comparison that was stopped left. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function clearShelves(state: FollowingState): void {
  const before = state.now() - LEFT_AFTER;
  if (state.row(sql`SELECT 1 AS left FROM ${SHELF} WHERE at_ms < ${before} LIMIT 1`) !== null)
    state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${SHELF} WHERE at_ms < ${before}`));
}

/** Does a comparison with a shelf of its own, and clears it. */
export async function withShelf<T>(state: FollowingState, compare: (shelf: Shelf) => Promise<T>): Promise<T> {
  clearShelves(state);
  const comparison = state.newId("comparison");
  let isUsed = false;
  const shelf: Shelf = {
    put: (side, part, chunk, numbers) => {
      isUsed = true;
      const bytes = new Uint8Array(numbers.buffer, numbers.byteOffset, numbers.byteLength);
      state.write(null, (tx) =>
        runIn(
          tx,
          sql`INSERT INTO ${SHELF} (comparison, side, part, chunk, at_ms, numbers) VALUES (${comparison}, ${side}, ${part}, ${chunk}, ${state.now()}, ${bytes})`,
        ),
      );
    },
    take: (side, part, chunk) => {
      const held = state.row(
        sql`SELECT numbers FROM ${SHELF} WHERE comparison = ${comparison} AND side = ${side} AND part = ${part} AND chunk = ${chunk}`,
      );
      if (!(held?.numbers instanceof Uint8Array)) throw new TypeError("following: a comparison's numbers are gone");
      // Copied, since what the store answers need not begin where a number may.
      return new Float64Array(held.numbers.slice().buffer);
    },
    rest: pause,
  };
  try {
    return await compare(shelf);
  } finally {
    if (isUsed) state.write(null, (tx) => runIn(tx, sql`DELETE FROM ${SHELF} WHERE comparison = ${comparison}`));
  }
}
