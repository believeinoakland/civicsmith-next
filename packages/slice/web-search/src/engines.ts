// The engines of this release, the usual one first. This file is the one place that says which there are and which is
// usual; what each keeps and how it is asked is its adapter's.
import type { EngineId, SearchEngine } from "../contract.ts";
import type { EngineAdapter } from "./engines/adapter.ts";
import { brave } from "./engines/brave.ts";
import { exa } from "./engines/exa.ts";

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
const USUAL = exa;
const ADAPTERS: readonly EngineAdapter[] = Object.freeze([USUAL, brave]);

export const USUAL_ENGINE: EngineId = USUAL.row.engine;
export const SEARCH_ENGINES: readonly SearchEngine[] = Object.freeze(ADAPTERS.map(({ row }) => row));

export const adapterOf = (engine: string): EngineAdapter | null =>
  ADAPTERS.find(({ row }) => row.engine === engine) ?? null;
