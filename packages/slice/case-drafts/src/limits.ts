// The figures the contract states, and those that keep one call and one row within what the platform allows.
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
/** The most characters of a long text one row holds, so that whatever they are its bytes stay within a row's limit. */
export const PIECE = 400_000;
