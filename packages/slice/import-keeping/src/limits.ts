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
/** The longest text one row holds, in UTF-16 units: a row holds 2 MB, and a unit takes at most three bytes. */
export const PIECE_UNITS = 600_000;
/** How many paths a gap names of the files that did not come. */
export const PATHS_SHOWN = 20;

/** How long a claim on a piece of work stands: longer than the platform lets one run last. */
// canon:amzw46 — A claim carries its time and expires by itself
export const CLAIM_MS = 20 * MINUTE_MS;
/** How long one run works before it leaves the rest to the next. */
export const RUN_MS = 20_000;
/** The most pieces of work one run does: the platform's clock stands still while nothing is awaited. */
export const RUN_PIECES = 40;
