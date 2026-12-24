// The bounds this package holds what members write and what its reads and consumers take to.
import type * as C from "../contract.ts";

export const PROJECTS_PAGE_MAX: typeof C.PROJECTS_PAGE_MAX = 200;
export const TEXT_MAX: typeof C.TEXT_MAX = Object.freeze({
  objective: 2000,
  name: 200,
  reason: 2000,
  falsifier: 2000,
  answer: 20000,
  account: 100000,
});
export const OBJECTIVE_MAX: typeof C.OBJECTIVE_MAX = Object.freeze({ about: 50, needs: 20 });
export const INSTANCES_MAX: typeof C.INSTANCES_MAX = 1000;
export const SELECTION_MAX: typeof C.SELECTION_MAX = Object.freeze({ held: 5000, atOnce: 500 });
export const MILESTONES_MAX: typeof C.MILESTONES_MAX = Object.freeze({ standing: 100, items: 100 });
export const MILESTONE_NEARS_DAYS: typeof C.MILESTONE_NEARS_DAYS = 7;

/** The most things a report names, and the most gaps kept as a project is closed. */
export const RESTS_MAX = 200;
export const GAPS_KEPT = 1000;

export const DAY_MS = 86_400_000;
/** How much of a bundle's acts one of its files holds, well under what the record holds inline. */
export const FILE_BYTES = 400_000;
/** The most facts one instance's amount is added up from. */
export const FACTS_MAX = 500;

/** How many projects one firing of a consumer deals with, and how much of a feed it reads for one. */
export const PROJECTS_A_FIRING = 20;
export const FEED_A_FIRING = 200;
