// The figures the contract states, and those that keep one call and one row within what the platform allows.
import type { ArrivalBounds } from "@civicsmith/intake-inbox";

// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export const READING_BOUNDS: ArrivalBounds = Object.freeze({ perSender: 20, inAll: 100, minutes: 60 });

/** The most rows a feed is asked for at once, and the most pages of one feed a firing or a drawing reads. */
export const FEED_PAGE = 500;
export const FEED_PAGES = 40;
/** The most copies the consumer deals with in one firing. */
export const COPIES_A_FIRING = 100;
/** How long the consumer waits before it asks again whether evidence may be shown, where that could not be told. */
export const ASK_AGAIN = 60 * 60_000;
/** How long the consumer waits between two looks at evidence of which a locked copy stays. */
export const LOOKED_AGAIN = 24 * 60 * 60_000;
/** The most characters of a long text one row holds, so that whatever they are its bytes stay within a row's limit. */
export const PIECE = 400_000;
/** The most links one call ends once a team's copy is put back. */
export const REBUILT_A_CALL = 100;
