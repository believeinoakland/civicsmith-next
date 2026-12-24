// The figures the contract states, and those that keep one call and one row within what the platform allows.

export const CASE_PREPARATION_TEXT_MAX = Object.freeze({ reason: 2000, name: 200 } as const);
export const CASE_PREPARATION_PAGE_MAX = 200;
export const READY_AT_ONCE = 10;
export const PARTS_AT_ONCE = 40;

/** The most rows a feed is asked for at once, and the most pages of one feed one judging reads. A feed longer than that
 *  leaves the case undetermined until the consumer, which keeps its place, has read on. */
export const FEED_PAGE = 500;
export const FEED_PAGES = 40;
/** The most prepared cases the consumer deals with in one firing. */
export const CASES_A_FIRING = 20;
/** The most characters of a long text one row holds, so that whatever they are its bytes stay within a row's limit. */
export const PIECE = 400_000;
/** How many things the packages below are asked of at once, each of which takes at most so many. */
export const ASKED_AT_ONCE = 200;
/** The most bytes of a page's reused part that are read again, and how long its source may take to begin. */
export const PART_BYTES = 8 * 1024 * 1024;
export const PART_WITHIN_MS = 10_000;
