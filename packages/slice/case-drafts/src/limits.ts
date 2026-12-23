// The figures the contract states, and those that keep one call and one row within what the platform allows.
import type { ArrivalBounds } from "@civicsmith/intake-sources";

export const DRAFT_LIMITS = Object.freeze({
  sentence: 2000,
  line: 300,
  comment: 2000,
  sentences: 500,
  cites: 50,
  findings: 200,
  entries: 500,
  liveGrants: 50,
  openProposals: 100,
});
export const DRAFTS_PAGE_MAX = 200;
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export const READING_BOUNDS: ArrivalBounds = Object.freeze({ perSender: 20, inAll: 100, minutes: 60 });

/** The most rows a feed is asked for at once, and the most pages of one feed a firing or a drawing reads. */
export const FEED_PAGE = 500;
export const FEED_PAGES = 40;
/** The most copies the consumer deals with in one firing. */
export const COPIES_A_FIRING = 100;
/** How long the consumer waits before it asks again whether evidence may be shown, where that could not be told. */
export const ASK_AGAIN = 60 * 60_000;
/** The most characters of a long text one row holds, so that whatever they are its bytes stay within a row's limit. */
export const PIECE = 400_000;
