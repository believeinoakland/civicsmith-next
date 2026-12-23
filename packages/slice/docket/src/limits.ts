// The figures the contract states, and those of this package's own work.
import type { ArrivalBounds } from "@civicsmith/intake-sources";

export const DOCKET_PAGE_MAX = 200;
export const DOCKET_TEXT_MAX = Object.freeze({
  reason: 2000,
  summary: 600,
  says: 2000,
  name: 200,
  origin: 500,
  note: 2000,
} as const);
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export const SUBMISSION_BOUNDS: ArrivalBounds = Object.freeze({ perSender: 5, inAll: 60, minutes: 60 });
export const SUBMISSION_BYTES_MAX = 8_388_608;
/** The most rows a feed answers at once. */
export const FEED_MOST = 500;
/** One part of a file carried to the published record. A copy of this size or less goes within the call that signs its
 *  entry; a larger one goes on alone, a part at a time. */
export const CARRIED_AT_ONCE = 8_388_608;
/** How many newer copies of one cited document are compared, the last served first. */
export const NEWER_MOST = 20;
