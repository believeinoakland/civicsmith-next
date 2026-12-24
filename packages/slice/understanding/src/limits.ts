// The figures the contract states.
export const UNDERSTANDING_PAGE_MAX = 200;
export const TEXT_MAX = Object.freeze({ statement: 4000, reason: 2000, note: 100_000 } as const);
export const ABOUT_MAX = 50;
export const SIDE_BY_SIDE_MAX = 20;
export const AIMS_MAX = 50;
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
export const FALSE_ALARMS_MAX = "0.20";
// canon:92rbqw — A flag older than the policy age is a surfaced finding
export const UNJUDGED_DAYS = 30;
/** The most rows a feed answers at once. */
export const FEED_MOST = 500;
/** The most instances of one check shown with it, and the most closed causes answered with a question. */
export const SHOWN_MOST = 200;
/** The highest share of false alarms at which a check's results may be shown. */
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
export const GATE_MAX = 0.2;
export const DAY_MS = 86_400_000;
