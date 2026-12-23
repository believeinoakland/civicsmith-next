// The figures the contract states.
export const SURFACED_WAITS_DAYS = 30;
export const INQUIRY_PAGE_MAX = 200;
export const TEXT_MAX = Object.freeze({
  question: 500,
  note: 500,
  statement: 500,
  description: 500,
  claim: 2000,
  falsifier: 2000,
  reason: 2000,
});
export const SUBJECTS_MAX = 50;
export const LEGS_MAX = 500;
export const VERSIONS_MAX = 200;
/** The most instances one surfacing names, and the newest a question's origin answers. */
export const INSTANCES_MAX = 200;
/** The most questions of a division. */
export const PARTS_MAX = 20;
/** The most narrower parts one answer gives. */
export const NARROWER_MAX = 50;
/** The most rows a feed or an internal read answers at once. */
export const FEED_MOST = 500;
export const DAY_MS = 86_400_000;
