// A search, by the engine that serves whoever it is made for.
import { instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { EngineId, NotSearched, SearchCode, SearchWords, WebResult, WebSearch } from "../contract.ts";
import { ABSENT, type Came, UNREACHED } from "./engines/adapter.ts";
import { adapterOf } from "./engines.ts";
import { accept, refuse } from "./outcome.ts";
import { inTerm, type Term } from "./platform.ts";
import { standings } from "./standing.ts";
import { type EngineKey, SearchState, type Trouble } from "./state.ts";

const CODES = {
  no_credit: "search_no_credit",
  unready: "engine_unready",
  refused: "search_refused",
  unreached: "search_unreached",
} as const satisfies Record<Exclude<Came["came"], "results">, SearchCode>;

/** What is to be kept of how a search came out, `undefined` for nothing: a failure to reach an engine, a refusal of one
 *  search, and what this copy lacks say nothing new of how the engine stands. */
function troubleOf(came: Came): Trouble | null | undefined {
  if (came.came === "results") return null;
  if (came.came === "no_credit") return "no_credit";
  if (came.came !== "unready" || came.because === "absent") return undefined;
  return came.because === "key" ? "key_refused" : "set_up_refused";
}

const isSameKey = (one: EngineKey | null, other: EngineKey | null): boolean =>
  one?.connection === other?.connection && one?.held === other?.held;

/** Every engine that stands ready, in the order of the engines. */
const readyWithin = async (term: Term, state: SearchState): Promise<readonly EngineId[]> =>
  [...(await standings(state, term))].flatMap(([engine, standing]) => (standing === "ready" ? [engine] : []));

export const enginesReady = (search: WebSearch) => {
  const state = SearchState.of(search);
  return inTerm(state.term, (term) => readyWithin(term, state));
};

export const searchFor = (search: WebSearch, asked: { readonly member: Actor | null; readonly words: SearchWords }) => {
  const state = SearchState.of(search);
  return inTerm(state.term, (term) => searchWithin(term, state, asked));
};

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
async function searchWithin(
  term: Term,
  state: SearchState,
  { member, words }: { readonly member: Actor | null; readonly words: SearchWords },
): Promise<Outcome<{ readonly engine: EngineId; readonly results: readonly WebResult[] }, SearchCode, NotSearched>> {
  const { engine } = state.serving(member);
  // A choice may name an engine of another release's.
  const adapter = adapterOf(engine);
  const key = state.key({ engine });
  const connection = key !== null && key.held > 0 ? key.connection : null;
  const came =
    adapter === null
      ? ABSENT
      : await term.within(
          // What the way there throws may quote what was sent, so none of it goes on.
          // canon:p762cz — Logs carry codes, keys, ids and measured numbers only
          adapter.search(state.reach, words, connection, state.nowMs(), term.isOver).catch(() => UNREACHED),
          UNREACHED,
        );
  const trouble = troubleOf(came);
  // What was said to one key says nothing of another put in use while the search was under way.
  if (trouble !== undefined && isSameKey(key, state.key({ engine }))) state.noteTrouble(engine, trouble);
  if (came.came === "results") return accept({ engine, results: came.results });
  const others = (await readyWithin(term, state)).filter((other) => other !== engine);
  const askAgain = came.came === "refused" && came.askAgain !== null ? instantAt(came.askAgain, "millisecond") : null;
  // canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
  return refuse(CODES[came.came], { engine, askAgain, others });
}

export const searchServing = (search: WebSearch, member: Actor | null) => SearchState.of(search).serving(member);
