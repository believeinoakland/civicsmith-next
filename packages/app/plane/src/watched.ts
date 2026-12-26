// Whether an address was watched without change, where more than one package looks at addresses for the whole team.
import type { WatchedReader } from "@civicsmith/intake-review";

/** One reader made of several. A change that any of them saw stands, whatever the others looked at and found the same. */
// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
export const watchedByAny =
  (...readers: readonly WatchedReader[]): WatchedReader =>
  (...asked) => {
    const said = readers.map((read) => read(...asked));
    return said.includes(false) ? false : said.includes(true) ? true : null;
  };
