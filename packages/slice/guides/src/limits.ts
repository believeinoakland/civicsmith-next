// The sizes guides holds what a team writes to.
import type { GUIDE_LIMITS as Limits } from "../contract.ts";

export const GUIDE_LIMITS: typeof Limits = Object.freeze({
  items: 50,
  label: 80,
  lookFor: 500,
  where: 200,
  route: 500,
  expect: 500,
  citation: 200,
  outcomes: 20,
  outcome: 40,
  kindName: 80,
  review: 2000,
  reason: 500,
  file: 200_000,
});

/** The most items a page holds, and the most kinds of document asked about at once. */
export const PAGE_MAX = 200;
export const KINDS_MAX = 20;

/** The reviews shown beside a guide. */
export const REVIEWS_SHOWN = 20;

/** A page ends once what it holds, as JSON, passes this many characters, since 200 guides at their limits, each with the
 *  reviews shown beside it, would not fit in the memory a storage object has. */
export const PAGE_TEXT = 4_000_000;
