// The figures the contract states.
export const CONTRADICTION_PAGE_MAX = 50;
export const TEXT_MAX = Object.freeze({
  reason: 2000,
  explanation: 2000,
  said: 200,
  question: 500,
  asking: 500,
  response: 2000,
} as const);
export const PAIRS_MAX = 50;
export const MARKED_MAX = 200;
/** The most marks answered for one side. */
export const MARKS_MOST = 20;
/** The most places a side is said to lie at in a project's work. */
export const PLACES_MOST = 20;
/** The most conflicts one page of what a case must disclose holds. */
export const DISCLOSED_MOST = 200;
/** The longest way to be reached, in characters. */
export const REACH_MOST = 254;
/** The most rows a feed answers at once. */
export const FEED_MOST = 500;
// canon:nb602r — The over-strictness threshold is zero and provisional, and a corpus of real documents is the binding gap
export const FALSE_CONFLICTS_MAX = 0;
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export const RESPECTS_NAMED_MIN: number | null = null;
export const DAY_MS = 86_400_000;
