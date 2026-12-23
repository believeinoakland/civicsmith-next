// A search, by the engine that serves whoever it is made for.
import { instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { EngineId, NotSearched, SearchCode, SearchWords, WebResult, WebSearch } from "../contract.ts";
import { type Came, NOT_SET_UP, UNREACHED } from "./engines/adapter.ts";
import { adapterOf } from "./engines.ts";
import { accept, refuse } from "./outcome.ts";
import { within } from "./platform.ts";
import { standings } from "./standing.ts";
import { SearchState } from "./state.ts";

const CODES = {
  no_credit: "search_no_credit",
  unready: "engine_unready",
  refused: "search_refused",
  unreached: "search_unreached",
} as const satisfies Record<Exclude<Came["came"], "results">, SearchCode>;

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export async function searchFor(
  search: WebSearch,
  { member, words }: { readonly member: Actor | null; readonly words: SearchWords },
): Promise<Outcome<{ readonly engine: EngineId; readonly results: readonly WebResult[] }, SearchCode, NotSearched>> {
  const state = SearchState.of(search);
  const { engine } = state.serving(member);
  // A choice may name an engine of another release's.
  const adapter = adapterOf(engine);
  const key = state.key({ engine });
  const connection = key?.isHeld === true ? key.connection : null;
  const came =
    adapter === null
      ? NOT_SET_UP
      : await within(
          state.term,
          // What the way there throws may quote what was sent, so none of it goes on.
          // canon:p762cz — Logs carry codes, keys, ids and measured numbers only
          adapter.search(state.reach, words, connection, state.nowMs()).catch(() => UNREACHED),
          UNREACHED,
        );
  if (came.came === "results") {
    state.noteTrouble(engine, null);
    return accept({ engine, results: came.results });
  }
  // A key given while the search was under way is not the one refused.
  if (came.came === "unready" && came.isKeyRefused && state.key({ engine })?.begunMs === key?.begunMs)
    state.noteTrouble(engine, "key_refused");
  if (came.came === "no_credit") state.noteTrouble(engine, "no_credit");
  const others = [...(await standings(state))].flatMap(([other, standing]) =>
    other !== engine && standing === "ready" ? [other] : [],
  );
  const askAgain = came.came === "refused" && came.askAgain !== null ? instantAt(came.askAgain, "millisecond") : null;
  // canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
  return refuse(CODES[came.came], { engine, askAgain, others });
}

export const searchServing = (search: WebSearch, member: Actor | null) => SearchState.of(search).serving(member);
