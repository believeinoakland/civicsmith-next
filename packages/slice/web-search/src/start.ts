// Starting the package: its ops provided, and its handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import type { WebSearch, WebSearchStart } from "../contract.ts";
import { type Declared, OPS } from "./declare.ts";
import { accept } from "./outcome.ts";
import * as settings from "./settings.ts";
import { SearchState } from "./state.ts";

/** Starts the package with a term for an engine's answer, which the tests make short. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startWithin(
  term: number,
  start: WebSearchStart,
): Outcome<WebSearch, OpNotOwned | OpNameTaken | DryRunMismatch> {
  const state = new SearchState(start, term);
  const provide = <A, T extends JsonValue, Codes extends string, N extends "look" | "authored">(
    { op, parse }: Declared<A, T, Codes, N>,
    run: (state: SearchState, ctx: CallContext, args: A) => Promise<Outcome<T, Codes, object>>,
  ) =>
    provideOp(
      start.ops,
      op as Op<A, T, Codes, N>,
      async (ctx, given) => {
        const args = parse(given);
        // A parser's one refusal is among the codes of every op whose arguments can be malformed.
        return (args.ok ? await run(state, ctx, args.value) : args) as Outcome<T, Codes, OffendingItems>;
      },
      null,
      null,
    );
  const provisions = [
    provide(OPS.searchSettings, settings.searchSettings),
    provide(OPS.setTeamSearch, settings.setTeamSearch),
    provide(OPS.chooseSearch, settings.chooseSearch),
    provide(OPS.beginSearchKey, settings.beginSearchKey),
    provide(OPS.finishSearchKey, settings.finishSearchKey),
    provide(OPS.removeSearchKey, settings.removeSearchKey),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("web-search: an op's provision does not match its declaration (standing_check_mismatch)");
    return { ok: false, code: provided.code };
  }
  const held: object = state;
  return accept(held as WebSearch);
}

export const startWebSearch = (start: WebSearchStart) => startWithin(30_000, start);
