// What sweeps answers the packages below it: what a sweep may fetch, and who may see one.
import type { Mandate } from "@civicsmith/intake-fetch";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { actFetches, actRunning } from "@civicsmith/slice-standing-acts";
import type { SweepFields } from "../contract.ts";
import { isClosed, isUnder } from "./address.ts";
import { fieldsOf, heldSweep, seenSweep } from "./sight.ts";
import type { SweepsState } from "./state.ts";

/** What a sweep authorizes now, which is only in the scheduler's call: while it runs, or for what was asked for as it
 *  did. The pause is fetch's to ask, by the gate. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:f5meeh — Fetching is governed by policy, never by the caller
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
export const sweepMandate =
  (state: SweepsState) =>
  (ctx: CallContext, sweep: Id<string>): Mandate | null => {
    const act = heldSweep(state, sweep);
    if (act === null || ctx.away || ctx.class !== "scheduler") return null;
    const { scope } = fieldsOf<SweepFields>(act);
    const mandate = (member: Actor): Mandate => ({
      member,
      covers: (address) => isUnder(address, scope) && !isClosed(state, address),
      finishes: false,
      directsLogin: () => false,
    });
    if (actRunning(state.given.acts, act).runs) return mandate(act.behind.member);
    const goesOn = actFetches(state.hold, act.act);
    return goesOn === null ? null : mandate(goesOn);
  };

export const sweepSeen =
  (state: SweepsState) =>
  (ctx: CallContext, sweep: Id<string>): boolean =>
    ctx.class === "scheduler" || ctx.class === "operator"
      ? heldSweep(state, sweep) !== null
      : seenSweep(state, ctx, sweep) !== null;
