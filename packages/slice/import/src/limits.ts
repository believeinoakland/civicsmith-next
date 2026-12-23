// The figures the contract states, and those that bound one run of a consumer.
export const IMPORT_PAGE_MAX = 200;
export const IMPORT_LIMITS = Object.freeze({
  pieceBytes: 8_388_608,
  files: 1_000,
  heldBytes: 33_554_432,
  textChars: 2_000,
  waitDays: 7,
} as const);

export const MINUTE_MS = 60_000;
export const DAY_MS = 86_400_000;
/** The most a page's items may take together, in characters of their JSON, before the rest is left to the next. */
export const PAGE_CHARS = 4_000_000;
/** The longest text one row holds, in UTF-16 units: a row holds 2 MB, and a unit takes at most three bytes. */
export const PIECE_UNITS = 600_000;
/** The most rows a feed answers at once. */
export const FEED_MOST = 500;
/** How many paths a gap names of the files that did not come. */
export const PATHS_SHOWN = 20;
/** How many gaps a finding shows without being asked for the rest. */
export const GAPS_SHOWN = 20;
/** How long a bringing in that has ended stays in the list. */
export const ENDED_SHOWN_MS = 30 * DAY_MS;

/** How long a claim on a piece of work stands: longer than the platform lets one run last. */
// canon:amzw46 — A claim carries its time and expires by itself
export const CLAIM_MS = 20 * MINUTE_MS;
/** How long one run works before it leaves the rest to the next. */
export const RUN_MS = 20_000;
/** The most pieces of work one run does: the platform's clock stands still while nothing is awaited. */
export const RUN_PIECES = 40;
/** How often a source that gave no answer is asked again before that is taken for its answer, and the first wait. */
export const TRIES = 4;
export const RETRY_MS = 5 * MINUTE_MS;
/** How long an answer to a request may take to begin. */
export const ANSWER_MS = 60_000;

/** A watched docket is read once a day, and is told of as unread past two days. */
export const DOCKET_CADENCE_MS = DAY_MS;
export const DOCKET_UNREAD_MS = 2 * DAY_MS;
