// Starting fetch: the archive's figure stated, every op provided, and its handle made.
import { ownFacts } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  call,
  type Nature,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import type { Fetching, FetchStart } from "../contract.ts";
import { keepBrowserOf } from "./browsers.ts";
import * as D from "./declare.ts";
import { ARCHIVE } from "./memento.ts";
import { accept, must, refuse } from "./outcome.ts";
import { hostPacesRun, setAppetite, stateAppetite } from "./pace.ts";
import { FetchState } from "./state.ts";

/** Whether the call may set a host's figure: the founder's own session's, or the operator's credential's. */
// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
// canon:tw15x6 — Administrators do not run the copy
async function figureOf(state: FetchState, ctx: CallContext): Promise<"founder" | "operator" | null> {
  if (ctx.class === "operator") return "operator";
  const facts = await call(state.ops, ctx, ownFacts, {});
  return facts.ok && facts.value.founder ? "founder" : null;
}

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startFetch(start: FetchStart): Outcome<Fetching, OpNotOwned | OpNameTaken> {
  const state = new FetchState(start);
  const held: object = state;
  const fetching = held as Fetching;
  must(stateAppetite(fetching, ARCHIVE.name, ARCHIVE.perMinute), "the archive's figure");

  type Run<A, T extends JsonValue, C extends string> = (
    ctx: CallContext,
    args: A,
  ) => Promise<Outcome<T, C, OffendingItems>>;
  const provide = <A, T extends JsonValue, C extends string, N extends Nature>(op: Op<A, T, C, N>, run: Run<A, T, C>) =>
    provideOp(state.ops, op, run, null, null);

  const provisions = [
    provide(D.hostPaces, async () => accept(hostPacesRun(state))),
    provide(D.setHostAppetite, async (ctx, { host, perMinute }) => {
      const by = await figureOf(state, ctx);
      if (by === null) return refuse("not_the_founder");
      const set = setAppetite(state, host, perMinute, by);
      if (!set.ok) return set;
      const pace = state.write(ctx.caller, set.value);
      keepBrowserOf(state, ctx);
      return accept(pace);
    }),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    if (provided.code === "op_not_owned" || provided.code === "op_name_taken") return refuse(provided.code);
    throw new TypeError(`fetch: an op's provision does not match its declaration (${provided.code})`);
  }
  return accept(fetching);
}
