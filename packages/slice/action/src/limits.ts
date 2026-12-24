// The figures the contract states.
export const ACTION_PAGE_MAX = 200;
export const ACTION_TEXT_MAX = Object.freeze({ long: 2000, note: 500, name: 200 });
export const ACTION_MAX = Object.freeze({
  copied: 20,
  partners: 20,
  laws: 12,
  rests: 50,
  seeks: 12,
  claims: 50,
});
/** The most rows a feed answers at once. */
export const FEED_MOST = 500;
export const DAY_MS = 86_400_000;
export const HOUR_MS = 3_600_000;
