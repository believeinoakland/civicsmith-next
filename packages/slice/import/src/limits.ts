// What bounds a page here.

/** The most a page's items may take together, in characters of their JSON, before the rest is left to the next. */
export const PAGE_CHARS = 4_000_000;
/** The most rows a feed answers at once. */
export const FEED_MOST = 500;
/** How many gaps a finding shows without being asked for the rest. */
export const GAPS_SHOWN = 20;
/** How many of the documents a reason rests on are told beside it. */
export const MATERIALS_SHOWN = 20;
