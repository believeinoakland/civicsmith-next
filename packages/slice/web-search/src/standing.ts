// How each engine stands, for the settings and for what is offered in place of one that could not search.
import type { EngineId, EngineStanding } from "../contract.ts";
import type { EngineAdapter } from "./engines/adapter.ts";
import { adapterOf, SEARCH_ENGINES } from "./engines.ts";
import type { Term } from "./platform.ts";
import type { SearchState } from "./state.ts";

/** The providers the installed keyholder serves, which may be of another build than this; `null` where it did not say,
 *  as while it cannot be reached or does not answer within the term. */
async function served(state: SearchState, term: Term): Promise<readonly string[] | null> {
  const { keyholder } = state.reach;
  if (keyholder === null) return [];
  if (term.isOver()) return null;
  const version = await term.within(keyholder.version(), null);
  if (version === null) return null;
  if (version.ok) return version.providers.filter(({ ways }) => ways.includes("entered")).map(({ id }) => id);
  return version.code === "keyholder-unreachable" ? null : [];
}

function standingOf(state: SearchState, adapter: EngineAdapter, providers: readonly string[] | null): EngineStanding {
  const { row, keyProvider } = adapter;
  if (keyProvider === null) {
    if (state.reach.hosting === null) return "not_set_up";
  } else {
    if (providers !== null && !providers.includes(keyProvider)) return "not_set_up";
    if ((state.key({ engine: row.engine })?.held ?? 0) === 0) return "key_needed";
  }
  return state.trouble(row.engine) ?? "ready";
}

/** Every engine's standing, in the order of the engines. */
export async function standings(state: SearchState, term: Term): Promise<ReadonlyMap<EngineId, EngineStanding>> {
  const providers = await served(state, term);
  const all = new Map<EngineId, EngineStanding>();
  for (const { engine } of SEARCH_ENGINES) {
    const adapter = adapterOf(engine);
    if (adapter !== null) all.set(engine, standingOf(state, adapter, providers));
  }
  return all;
}
