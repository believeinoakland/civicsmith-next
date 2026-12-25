// What of the contract of `slice/sweeps` is still on paper: a sweep read by its id, and the slate of one project. The rest
// is the package's own `contract.ts`. `dueSlate` there takes no project yet, and this one replaces it; both come once
// `slice/operations` has `readWatch` and `readNamedRequest`, with the screens of `ui/intake` that use them.

import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { Op } from "@civicsmith/kernel-ops";
import type {
  ActUnknown,
  OperationsPage,
  PositionMalformed,
  ProjectUnknown,
} from "@civicsmith/slice-standing-acts";
import type { DueAct, Sweep } from "@civicsmith/slice-sweeps";

// ---- sweeps ----

/** Takes a sweep's id, and answers the sweep as `sweeps` would, or `act_unknown`, alike for one not held and one the
 *  call may not see. Admitted to a member's session and to the assistant. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
// canon:yw3b6b — A hidden project answers as an id that names nothing
export declare const readSweep: Op<{ readonly sweep: string }, Sweep, ArgumentsMalformed | ActUnknown, "look">;

// ---- what is due ----

/** Takes a project (`null` for any), a position (or `null`) and a limit, and answers what is due now, the longest due
 *  first, as the call may see it: the slate an edge writes to a file. Admitted to a member's session and to the
 *  assistant. */
// canon:t39epn — Due slate
// canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
// canon:hnwasj — Pause unattended fetching and read its due slate
export declare const dueSlate: Op<
  { readonly project: string | null; readonly after: string | null; readonly limit: number },
  OperationsPage<DueAct>,
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
>;
