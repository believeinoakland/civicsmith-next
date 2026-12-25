// The slate: what is due now, with all a member needs to do it by hand.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RequestFields } from "@civicsmith/slice-operations";
import {
  actRunning,
  actsInOrder,
  type NamedRequestId,
  type NotRunning,
  type OperationsPage,
  type PositionMalformed,
  type ProjectUnknown,
  type SweepId,
  type WatchId,
} from "@civicsmith/slice-standing-acts";
import type { DueAct, SweepFields } from "../contract.ts";
import { fieldsOf } from "./sight.ts";
import type { SweepsState } from "./state.ts";

const PAUSES: readonly NotRunning[] = ["fetching_paused", "pause_unread"];

// canon:t39epn — Due slate
// canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
export async function dueSlate(
  state: SweepsState,
  ctx: CallContext,
  { project, after, limit }: { readonly project: string | null; readonly after: string | null; readonly limit: number },
): Promise<Outcome<OperationsPage<DueAct>, ProjectUnknown | PositionMalformed>> {
  const { acts } = state.given;
  const asked = {
    kinds: ["watch", "request", "sweep"],
    project,
    among: null,
    order: "turn",
    after,
    limit,
  } as const;
  return actsInOrder(acts, ctx, asked, (act): DueAct | null => {
    const running = actRunning(acts, act);
    if (!running.due || running.next === null) return null;
    if (!running.runs && running.why.some((why) => !PAUSES.includes(why))) return null;
    const common = { due: running.next, project: act.project };
    if (act.kind === "request")
      return { ...common, of: "request", act: act.act as NamedRequestId, fields: fieldsOf<RequestFields>(act) };
    if (act.kind === "sweep")
      return { ...common, of: "sweep", act: act.act as SweepId, fields: fieldsOf<SweepFields>(act) };
    return { ...common, of: "watch", act: act.act as WatchId, address: act.called, against: act.over };
  });
}
