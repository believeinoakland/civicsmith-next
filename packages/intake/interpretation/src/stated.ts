// What of a stated reading is asked each time it is shown: what it holds, and whether its document still has the words
// it was held to.
import { type Extent, readExtent } from "@civicsmith/found-passages";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { wordsOfUnits } from "./given.ts";
import { type State, unitsAt } from "./state.ts";
import { STATED, STATED_TEXT } from "./tables.ts";

/** The document's own words at a place now, a picture's among them where that is the place, and whether a machine read
 *  any of them; `null` where none are read there. */
export function wordsAt(
  state: State,
  ctx: CallContext,
  document: string,
  place: Extent,
): { readonly words: string; readonly machineRead: boolean } | null {
  const units = unitsAt(state, ctx, document, place);
  if (units === null) return null;
  const own = [...units].filter(({ says }) => says === "document");
  const words = wordsOfUnits(own);
  return words === "" ? null : { words, machineRead: own.some(({ machineRead }) => machineRead) };
}

/** What a stated reading holds, as the member stated it. */
export const holdsOf = (state: State, stated: string): C.ReadingContent =>
  JSON.parse(
    state
      .rows(sql`SELECT text FROM ${STATED_TEXT} WHERE stated = ${stated} ORDER BY part`)
      .map(({ text }) => String(text))
      .join(""),
  );

/** One name of a stated reading, by its number there, as a search of what documents name shows it. */
export function statedName(state: State, ctx: CallContext, stated: string, n: number) {
  const [row] = state.rows(
    sql`SELECT document, by_actor, at, machine_function FROM ${STATED} WHERE stated = ${stated}`,
  );
  const holds = row === undefined ? null : holdsOf(state, stated);
  const name = holds?.of === "names" ? holds.names[n] : undefined;
  if (row === undefined || name === undefined) return null;
  const read = readExtent(name.place);
  const place = read.ok ? read.extent : null;
  const there = place === null ? null : wordsAt(state, ctx, String(row.document), place);
  return {
    name,
    place,
    machineRead: there?.machineRead ?? false,
    stated: {
      reading: stated as C.StatedReadingId,
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      fromMachine: row.machine_function !== null,
      still: there === null ? null : there.words.includes(name.quote),
    },
  };
}
