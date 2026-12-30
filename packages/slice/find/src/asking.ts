// What a search is asked, read once: the query by all its parts and by any, where it looks, and in which lanes.

import { isCalendarDate } from "@civicsmith/found-civil-time";
import { parseQuery, type QueryLeaf, type QuerySort, type QueryWarning, type Tree } from "@civicsmith/found-query";
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { Lane, SearchAsk, SearchRefused, Within } from "../contract.ts";
import type { Call } from "./call.ts";
import { type Ready, readied } from "./lanes.ts";
import { widened } from "./offices.ts";
import { accept, refuse } from "./outcome.ts";
import { isTooLarge, joinsOwned, TOO_LARGE } from "./plan.ts";
import { type Scope, scopeOf } from "./scope.ts";
import { DOCUMENTS_NAMED_MAX, QUERY_MAX } from "./values.ts";

/** What is asked by one reading of the query: its tree, `null` where nothing in it selects. */
export type Asking = {
  readonly tree: Tree<QueryLeaf> | null;
  readonly sort: QuerySort | null;
  readonly warnings: readonly QueryWarning[];
  readonly scope: Scope;
  readonly on: SearchAsk["on"];
};

export type AskReadOnce = {
  readonly lanes: readonly Lane[];
  readonly scope: Scope;
  /** What every lane asked is asked by one reading. */
  readonly by: (join: "all" | "any") => { readonly asking: Asking; readonly ready: readonly Ready[] } | null;
  /** Whether a wider reading may be run where all the parts find nothing. */
  readonly widens: boolean;
};

const daysFit = (on: SearchAsk["on"]): boolean =>
  on === null || (isCalendarDate(on.from) && isCalendarDate(on.to) && on.from <= on.to);

/** Whether what is named to look in is no longer than may be named. */
export const namesFit = (within: Within): boolean =>
  within.in !== "documents" || within.documents.length <= DOCUMENTS_NAMED_MAX;

// canon:xympyj — One grammar, and one compiler that turns it into every statement a search runs
export function readAsk(call: Call, ask: SearchAsk): Outcome<AskReadOnce, SearchRefused> {
  const { words } = call;
  if (ask.query.length > QUERY_MAX) return refuse("query_too_long");
  if (!daysFit(ask.on) || !namesFit(ask.within)) return refuse("arguments_malformed");
  const known = words.lanes.map(({ lane }) => lane);
  const wanted = ask.lanes;
  if (wanted !== null && !wanted.every((one) => known.some((lane) => lane === one))) return refuse("lane_unknown");
  const lanes = wanted === null ? known : known.filter((lane) => wanted.includes(lane));
  const all = parseQuery(ask.query, words.read);
  if (isTooLarge(all.tree)) return refuse(TOO_LARGE);
  if (joinsOwned(words, all.tree)) return refuse("join_unsupported");
  const looked = scopeOf(call, ask.within, ask.only);
  if (!looked.ok) return looked as Outcome<never, Exclude<SearchRefused, ArgumentsMalformed> | ArgumentsMalformed>;
  const scope = looked.value;
  const by: AskReadOnce["by"] = (join) => {
    const { tree, sort, warnings } = join === "all" ? all : parseQuery(ask.query, words.read, "any");
    const asking: Asking = { tree: tree && widened(call, tree), sort, warnings, scope, on: ask.on };
    const ready: Ready[] = [];
    for (const lane of lanes) {
      const one = readied(call, asking, lane);
      if (one === TOO_LARGE) return null;
      ready.push(one);
    }
    return { asking, ready };
  };
  // canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
  return accept({ lanes, scope, by, widens: ask.join === null && all.widenable });
}
