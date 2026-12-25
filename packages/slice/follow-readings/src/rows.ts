// What the rows of two versions show, where rows are read of what is followed.
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";

/** What setting the rows of two versions against each other comes to: how the change is judged, and what they differ in,
 *  or why they could not be compared. */
export type RowsJudged = { readonly judged: C.FollowJudged; readonly rows: NonNullable<C.FollowReading["rows"]> };

/** Compares two versions served at one address by their rows, both files being released; or answers `null` where neither
 *  holds rows that are read here, and the two are then judged by their text. */
export async function judgeRows(
  _state: State,
  _ctx: CallContext,
  _one: C.Followed,
  _versions: { readonly address: string; readonly before: string; readonly document: string },
): Promise<RowsJudged | null> {
  return null;
}
