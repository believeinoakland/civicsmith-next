// What the first tests may ask and spend. The one place that says it, for the money guard and for the small world.

/** The one model that may be asked. */
export const MODEL = "gpt-6-luna";
/** Its prices in dollars for a million tokens, as https://developers.openai.com/api/docs/pricing had them on 27 December
 *  2026. `written` is what a token costs that is also written to the provider's cache for long: the dearest a token sent
 *  can cost. Read the page again before the first real call. */
export const PRICES = { input: "0.10", cache_read: "0.01", cache_write: "0.125", cache_write_long: "0.25", output: "0.50" };

const DOLLAR = 1_000_000_000;
/** Ceilings of the guard, in billionths of a dollar: for one step, and for all calls ever written in one ledger. */
export const CEILINGS = { step: 0.05 * DOLLAR, all: 1 * DOLLAR };
/** The ceiling over all calls of one budget test. */
export const BUDGET_TEST = 0.1 * DOLLAR;
/** The most one call may be asked to write, and the most bytes it may send: far below where a request costs more for
 *  being long. */
export const MOST_WRITTEN = 2_000;
/** The most the assistant's desk lets one call of a run write. The guard lets that by to a stand-in alone. */
export const DESK_WRITES = 16_000;
export const MOST_BYTES = 60_000;
/** The same for a trial of the test that every AI must pass: its long texts, and its pages as pictures. */
export const TRIAL_BYTES = 4_000_000;
/** The ceiling over one trial. */
export const TRIAL = 1 * DOLLAR;
/** The same over a set with more than one item of a form. */
export const FULL_TRIAL = 2 * DOLLAR;
export const TRIAL_WRITES = 16_384;
/** The tokens a picture is weighed at, as `fleet/ai-tester` weighs it. */
export const PICTURE = 30_000;
/** The longest a real call may take. */
export const CALL_MS = 2 * 60_000;

export const inDollars = (billionths: number): string => `$${(billionths / DOLLAR).toFixed(6)}`;
