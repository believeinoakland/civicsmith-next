// Removing for good why a taking was asked for. That it was, by whom and when, stays.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { askHoldOf, type ExpungeGround, expunge } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { mayAct } from "./acts.ts";
import type { ArgsOf } from "./declare.ts";
import { hasPart, holdSeen, takingFor } from "./sight.ts";
import { type State, sessionRefused } from "./state.ts";
import { REASON } from "./tables.ts";
import { accept, refuse } from "./values.ts";

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.expungeFromTaking>) {
  const ground: ExpungeGround = args.ground;
  const judge = () => {
    const none = sessionRefused(ctx);
    if (none !== null) return refuse(none);
    const held = takingFor(state, ctx, args.taking);
    if (held === null) return refuse("taking_unknown");
    const hold = holdSeen(state, ctx, held.hold);
    if (!hasPart(ctx, held) && (hold === null || !mayAct(state, ctx, hold))) return refuse("not_yours_to_remove");
    if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
      return refuse("demand_kind_unlisted");
    return accept(held);
  };
  const first = judge();
  if (!first.ok) return first;
  const { taking, hold } = first.value;
  const over = { form: "bundle", bundle: hold as Id<string> } as const;
  return askHoldOf(state.given.store, { over, ground: ground.ground }, (answer) =>
    state.transact(ctx, (tx) => {
      const one = judge();
      if (!one.ok) return one;
      // What is gone already is passed over, so that the act can be repeated.
      if (one.value.reason === null) return accept({ expunged: true as const });
      const left = expunge(tx, REASON, { taking }, ground, ctx.caller, answer);
      if (left.ok) return accept({ expunged: true as const });
      const { code } = left;
      if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return refuse(code);
      throw new TypeError(`held-copies: an expunging was refused (${code})`);
    }),
  );
}
