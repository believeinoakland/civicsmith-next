// The contract's functions over the handle they are given.
import type * as C from "../contract.ts";
import { judgeBasis } from "./basis.ts";
import { Eyes } from "./eyes.ts";
import * as page from "./page.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const judgeClockBasis: typeof C.judgeClockBasis = (dates, ctx, basis) =>
  judgeBasis(new Eyes(State.of(dates), ctx), basis);
export const actionWhole: typeof C.actionWhole = (dates, ctx, id) => page.actionWhole(State.of(dates), ctx, id);
export const clockOf: typeof C.clockOf = (dates, ctx, id) => page.clockOf(State.of(dates), ctx, id);
export const courseOf: typeof C.courseOf = (dates, ctx, action) => page.courseOf(State.of(dates), ctx, action);

export const registerReplyFollower: typeof C.registerReplyFollower = (dates, follower) => {
  const state = State.of(dates);
  if (state.follower !== null) return refuse("slot_filled");
  state.follower = follower;
  return accept(true);
};
