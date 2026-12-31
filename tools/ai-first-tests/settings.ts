// What the first tests may ask and spend. The one place that says it, for the money guard and for the small world.

/** Each by its name at the gateway. */
export type Provider = "openai" | "anthropic" | "google-ai-studio";
/** Prices in dollars for a million tokens. `cache_write` is what a token costs that is also written to the provider's cache,
 *  and `cache_write_long` where it is kept there for long: the dearest a token sent can cost. */
export type Prices = {
  readonly [M in "input" | "cache_read" | "cache_write" | "cache_write_long" | "output"]: string;
};
export type Model = {
  readonly provider: Provider;
  readonly prices: Prices;
  /** The prices of all of a call that sends more tokens than `above`, those from the cache among them. `null` where a call
   *  costs no more for being long. */
  readonly long: { readonly above: number; readonly prices: Prices } | null;
};

/** The models that may be asked, each run asking one. Read the page again before a model's first real call.
 *  - OpenAI's as https://developers.openai.com/api/docs/pricing had them on 28 December 2026 (standard; "30m write" and
 *    "12h write"; long above 272,000 tokens).
 *  - Anthropic's as https://platform.claude.com/docs/en/about-claude/pricing had them the same day (writes for 5 minutes
 *    and for 1 hour; long above 100,000 tokens). `claude-sonnet-5-6` as the same page had it on 30 December 2026: a long
 *    call costs no more.
 *  - Google's as https://aistudio.google.com/docs/pricing had them the same day (paid, standard; what the AI thinks is
 *    charged as output; no price for a long call). It names no price for writing to the cache, but says that from
 *    12 January 2027 that costs 1.25 times the input on every Gemini 4 model. Whether `gemini-helium` is one isn't said,
 *    so it is counted as one, and from now on. */
export const MODELS: { readonly [id: string]: Model } = {
  "gpt-6-luna": {
    provider: "openai",
    prices: { input: "0.10", cache_read: "0.01", cache_write: "0.125", cache_write_long: "0.25", output: "0.50" },
    long: {
      above: 272_000,
      prices: { input: "0.20", cache_read: "0.02", cache_write: "0.25", cache_write_long: "0.50", output: "0.75" },
    },
  },
  "gpt-6.1-terra": {
    provider: "openai",
    prices: { input: "1.00", cache_read: "0.05", cache_write: "1.25", cache_write_long: "2.50", output: "5.00" },
    long: {
      above: 272_000,
      prices: { input: "2.00", cache_read: "0.10", cache_write: "2.50", cache_write_long: "5.00", output: "7.50" },
    },
  },
  "gpt-6.2-sol": {
    provider: "openai",
    prices: { input: "2.00", cache_read: "0.10", cache_write: "2.50", cache_write_long: "5.00", output: "10.00" },
    long: {
      above: 272_000,
      prices: { input: "4.00", cache_read: "0.20", cache_write: "5.00", cache_write_long: "10.00", output: "15.00" },
    },
  },
  "claude-haiku-5-5": {
    provider: "anthropic",
    prices: { input: "0.10", cache_read: "0.01", cache_write: "0.125", cache_write_long: "0.20", output: "0.50" },
    long: {
      above: 100_000,
      prices: { input: "0.50", cache_read: "0.05", cache_write: "0.625", cache_write_long: "1.00", output: "2.50" },
    },
  },
  // Asked through Claude Code alone (`--claude-code`), by a subscription. The prices are reckoned from the cost that Claude
  // Code states of a call at list prices (31 December 2026), and what is read from the cache isn't known by that.
  "claude-opus-5-6": {
    provider: "anthropic",
    prices: { input: "4.00", cache_read: "4.00", cache_write: "5.00", cache_write_long: "8.00", output: "20.00" },
    long: null,
  },
  "claude-sonnet-5-6": {
    provider: "anthropic",
    prices: { input: "2.00", cache_read: "0.10", cache_write: "2.50", cache_write_long: "4.00", output: "10.00" },
    long: null,
  },
  "gemini-3.5-flash-lite": {
    provider: "google-ai-studio",
    prices: { input: "0.30", cache_read: "0.03", cache_write: "0.30", cache_write_long: "0.30", output: "2.50" },
    long: null,
  },
  "gemini-helium": {
    provider: "google-ai-studio",
    prices: { input: "1.50", cache_read: "0.075", cache_write: "1.875", cache_write_long: "1.875", output: "7.50" },
    long: null,
  },
};
export function modelOf(id: string): Model {
  const model = Object.hasOwn(MODELS, id) ? MODELS[id] : undefined;
  if (model === undefined) throw new Error(`${id} is none of the models that may be asked: ${Object.keys(MODELS).join(", ")}`);
  return model;
}
/** The one model asked where a run names no other, and in the small world. */
export const MODEL = "gpt-6-luna";
export const PRICES = modelOf(MODEL).prices;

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
/** So many calls of one item that may have been charged and brought no answer are enough. */
export const VAIN_OF_ITEM = 3;
/** The longest a real call may take. */
export const CALL_MS = 2 * 60_000;

/** The code with which a program ends that did its work, and something asked for is missing all the same. */
export const INCOMPLETE = 4;

/** A run's own ceiling, as `--most=<dollars>` gives it. It can lower the one that holds, and never raise it. */
export function lowered(ceiling: number, dollars: string | undefined): number {
  if (dollars === undefined) return ceiling;
  const most = Number(dollars) * DOLLAR;
  if (!(most > 0)) throw new Error("--most is to be an amount in dollars");
  return Math.min(ceiling, Math.floor(most));
}

export const inDollars = (billionths: number): string => `$${(billionths / DOLLAR).toFixed(6)}`;
