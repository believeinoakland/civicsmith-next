// What tells the maker of a lane's answer that its owner could not answer.
import type { Lane } from "../contract.ts";

/** A lane whose owner could not answer, by the owner's code. It is thrown while a lane is looked in and caught where
 *  the lane's answer is made, which says so; it leaves this package nowhere. */
export class LaneUnreadable extends Error {
  readonly lane: Lane;
  readonly why: string;

  constructor(lane: Lane, why: string) {
    super(`find: the lane ${lane} could not be read (${why})`);
    this.lane = lane;
    this.why = why;
  }
}
