// What stands in for `slice/litigation-holds` until its code stands: its contract, and which actions a hold reaches, as
// a test says.
import type * as C from "@civicsmith/slice-litigation-holds";

export * from "@civicsmith/slice-litigation-holds";

/** The actions a hold reaches, or `null` where that can't be told. */
export type Reached = { actions: readonly string[] | null };
export const standIn = (reached: Reached): C.LitigationHolds => reached as unknown as C.LitigationHolds;
export const holdsOver: typeof C.holdsOver = (holds, _ctx, { actions }) => {
  const { actions: reached } = holds as unknown as Reached;
  if (reached === null) return null;
  const covered = actions.filter((one) => reached.includes(one));
  return covered.length === 0 ? [] : [{ hold: {} as C.LitigationHold, actions: covered }];
};
