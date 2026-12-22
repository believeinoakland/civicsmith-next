// Whether the seals keep up: for whoever operates the copy, and, once a week is long without its proof, for
// administrators, who are told of neither the week nor a project.
import { declareOp, type Handler, type Op } from "@civicsmith/kernel-ops";
import { type SealWeek, weekSpan } from "@civicsmith/slice-seal-format";
import type { Network, NotAnAdministrator, SealHealth, SealLate, Unsealed, Untimestamped } from "../contract.ts";
import { feedsFor, oldestUngathered } from "./feeds.ts";
import { DAY, Kernel } from "./kernel.ts";
import { accept, must, refuse } from "./outcome.ts";
import { oldestUnstamped } from "./stamp.ts";
import { PACKAGE_NAME } from "./tables.ts";

export const SEAL_LATE_DAYS = 14;

/** Whether a week is long without its proof: from the first day of the month after its days ran out. Weeks that ended
 *  about a month apart turn late together, so when it is told does not say which week it was. */
// canon:m3nb22 — A count is a disclosure
function isLate(week: SealWeek, now: number): boolean {
  const ranOut = new Date(Date.parse(weekSpan(week).until) + SEAL_LATE_DAYS * DAY);
  return now >= Date.UTC(ranOut.getUTCFullYear(), ranOut.getUTCMonth() + 1, 1);
}

function healthOf(kernel: Kernel): SealHealth {
  const projects = kernel.start.projects();
  const sealing = kernel.wait("seal");
  const week =
    (kernel.mark("gathering") as SealWeek | null) ??
    [
      oldestUngathered(kernel, feedsFor(kernel, projects), kernel.closed()),
      sealing?.why === "projects_unread" ? sealing.week : null,
    ]
      .filter((one) => one !== null)
      .sort()[0] ??
    null;
  const unstamped = oldestUnstamped(kernel);
  return {
    unsealed: week === null ? null : { week, why: (sealing?.why ?? null) as Unsealed | null },
    untimestamped:
      unstamped === null
        ? null
        : { week: unstamped.week, why: (kernel.wait("timestamp")?.why ?? null) as Untimestamped | null },
    leftOut: kernel.mark("left_out") as SealWeek | null,
  };
}

export const sealHealth = (network: Network): SealHealth => healthOf(Kernel.of(network));

export const sealsBehind: Op<
  Record<never, never>,
  { readonly late: SealLate | null },
  NotAnAdministrator,
  "look"
> = must(
  declareOp({
    owner: PACKAGE_NAME,
    name: "seals_behind",
    classes: ["interface"],
    nature: "look",
    applies: "one",
    target: null,
    dryRun: false,
    parse: () => accept({}),
  }),
  "the op sealsBehind",
);

// canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
export const answerSealsBehind =
  (kernel: Kernel): Handler<Record<never, never>, { readonly late: SealLate | null }, NotAnAdministrator> =>
  async (ctx) => {
    if (!ctx.sight.administers) return refuse("not_an_administrator");
    const now = kernel.start.clock.now();
    // A sealed week is older than any not sealed.
    const { unsealed, untimestamped } = healthOf(kernel);
    if (untimestamped !== null && isLate(untimestamped.week, now))
      return accept({ late: { lacks: "timestamp", why: untimestamped.why } });
    if (unsealed !== null && isLate(unsealed.week, now)) return accept({ late: { lacks: "seal", why: unsealed.why } });
    return accept({ late: null });
  };
