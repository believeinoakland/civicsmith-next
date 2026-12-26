// What members did on the cures of a breach, picked out of what `slice/determinations` tells of its changes, for the
// weekly list of members' work.
import type { DeterminationsChanged, DeterminationsPosition } from "@civicsmith/slice-determinations";
import type { RowsWorked } from "@civicsmith/slice-network";

/** What members did on the cures of a breach, by the project it was determined in: only a member's own act links or ends
 *  one, and changes no record by it. All else that this feed tells is a change of the record, which tells it itself, or
 *  nobody's act. A line outlives the determination, so it is named by its place in the feed and not by that. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const curesWorked =
  (changes: (after: DeterminationsPosition | null, limit: number) => readonly DeterminationsChanged[]): RowsWorked =>
  (after, limit) =>
    changes(after as DeterminationsPosition | null, limit).map(({ at, did, position, project }) => ({
      position,
      row: `${did}/${position}`,
      project,
      at,
      byMember: did === "cured" || did === "cure_ended",
    }));
