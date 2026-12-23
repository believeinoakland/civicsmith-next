// The slate: what is due now, with all a member needs to do it by hand.
import type { InformationId } from "@civicsmith/intake-capture";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type {
  DueAct,
  NamedRequestId,
  NotRunning,
  OperationsPage,
  PositionMalformed,
  RequestFields,
  SweepFields,
  SweepId,
  WatchId,
} from "../contract.ts";
import { fieldsOf } from "./acting.ts";
import { listActs } from "./listing.ts";
import type { WatchFields } from "./looking.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { dueOf, whyNot } from "./schedule.ts";
import type { OperationsState } from "./state.ts";
import { at, textOrNull } from "./values.ts";

const PAUSES: readonly NotRunning[] = ["fetching_paused", "pause_unread"];

// canon:t39epn — Due slate
// canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
export async function dueSlate(
  state: OperationsState,
  ctx: CallContext,
  { after, limit }: { readonly after: string | null; readonly limit: number },
): Promise<Outcome<OperationsPage<DueAct>, PositionMalformed>> {
  const listing = { kinds: ["watch", "request", "sweep"], project: null, keys: [], after, limit } as const;
  const page = listActs(state, ctx, listing, (row): DueAct | null => {
    const due = dueOf(state, row);
    if (due === null || due > state.now()) return null;
    if (whyNot(state, row).some((why) => !PAUSES.includes(why))) return null;
    const common = { due: at(due), project: textOrNull<Id<string>>(row.project) };
    if (row.kind === "request")
      return { ...common, of: "request", act: String(row.act) as NamedRequestId, fields: fieldsOf<RequestFields>(row) };
    if (row.kind === "sweep")
      return { ...common, of: "sweep", act: String(row.act) as SweepId, fields: fieldsOf<SweepFields>(row) };
    return {
      ...common,
      of: "watch",
      act: String(row.act) as WatchId,
      address: fieldsOf<WatchFields>(row).address,
      against: textOrNull(row.against) as InformationId | null,
    };
  });
  return page.ok ? accept({ ...page.value, paused: pauseNow(state) }) : refuse("position_malformed");
}
