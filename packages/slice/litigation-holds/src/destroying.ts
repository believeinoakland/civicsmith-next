// Destroying what is locked of something that is gone from sight, and only then proves unlawful to hold, or is under a
// court's order or a listed demand.
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { destroyLocked, type ExpungeGround } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { add, drawnId, type State, workRefused } from "./state.ts";
import { EXPUNGED } from "./tables.ts";
import { concerning, reasoned } from "./texts.ts";
import { accept, refuse } from "./values.ts";

/** The id of a project, an action, a case or a question, which is wider than a document or one thing: all that was ever
 *  locked for it would go on one member's word. It is told by its form alone, and nothing is looked up. */
const WIDE = /^(?:PROJ|ACTN|CASE|INQ)-/;

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function destroyRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.destroyLockedCopy>) {
  const none = workRefused(state, ctx);
  if (none !== null) return refuse(none);
  const ground: ExpungeGround = args.ground;
  const reason = reasoned(args.reason, "reason");
  if (!reason.ok) return reason;
  const isSaid =
    ground.ground === "court_order"
      ? ground.order.trim() !== ""
      : ground.ground !== "lawful_demand" || ground.demand.trim() !== "";
  if (!isSaid) return refuse("ground_incomplete");
  if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
    return refuse("demand_kind_unlisted");
  if (args.of.trim() === "" || WIDE.test(args.of)) return refuse("too_wide", concerning(args.of));
  state.transact(ctx, (tx) => {
    destroyLocked(tx, args.of, ground, ctx.caller);
    // That it was asked for stays, whether or not anything was locked.
    add(tx, EXPUNGED, {
      ...{ act: drawnId(state), thing: args.of, project: null, ground: ground.ground, reason: reason.value },
      ...{ by_actor: ctx.caller, at: state.instant(), hold: null },
    });
    return accept(true);
  });
  await arm(state.given.scheduler);
  return accept({ done: true as const });
}
