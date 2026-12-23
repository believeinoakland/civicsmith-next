// The search a member makes themselves, in their own browser.

/** The page a member's browser is sent to. No program of ours asks for it: the site bars automated searches. */
const PAGE = "https://www.google.com/search?q=";

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export const ownBrowserSearch = (words: string): string =>
  // Half of a surrogate pair is no text and cannot stand in an address.
  `${PAGE}${encodeURIComponent(words.trim().replace(/\p{Surrogate}/gu, "\ufffd"))}`;
