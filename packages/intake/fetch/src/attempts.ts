// What the team's own asking says of an address, and the feed of every route asked for a document.
import { normalizeAddress } from "@civicsmith/found-html-capture";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type {
  Attempt,
  AttemptOutcome,
  AttemptPosition,
  FallbackFigures,
  Fetching,
  FetchRefusal,
  PublicAddress,
  Reachability,
  Through,
} from "../contract.ts";
import { nextNumber } from "./numbers.ts";
import { positive } from "./pace.ts";
import { FetchState, runIn } from "./state.ts";
import { ATTEMPT, REACH } from "./tables.ts";

/** The most attempts a page of the feed answers. */
const PAGE_MOST = 1000;

/** The form two addresses are compared in. */
export const keyOf = (address: string): string => normalizeAddress(address);

export type Came = Pick<Attempt, "outcome" | "reason" | "movedTo">;

/** How a refusal reads in the feed, or `null` where nothing was asked. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:jdn93k — A refusal by a source is recorded as a refusal
export function cameOf(refusal: FetchRefusal): Came | null {
  const came = (outcome: AttemptOutcome, reason: Attempt["reason"], movedTo: string | null = null): Came => ({
    outcome,
    reason,
    movedTo,
  });
  switch (refusal.code) {
    case "source_refused":
      return came("refused", refusal.reason);
    case "source_failed":
      return came("failed", refusal.reason);
    case "drive_shell":
      return came("refused", "drive_shell");
    case "body_too_large":
      return came("not_taken", "body_too_large");
    case "host_held":
      return came("held", refusal.why);
    case "browser_down":
    case "browser_full":
      return came("held", refusal.code);
    case "private_address":
      return came("failed", refusal.code);
    case "redirect_refused":
      return came(
        refusal.why === "own_host" || refusal.why === "address_not_covered" ? "not_taken" : "failed",
        "redirect_refused",
        refusal.target,
      );
    default:
      return null;
  }
}

/** Records how one route asked for a document came out and, where the publisher itself was asked, what that adds to
 *  how reachable the address is. */
// canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
export function recordAttempt(
  state: FetchState,
  address: PublicAddress,
  route: Through["route"],
  { outcome, reason, movedTo }: Came,
): void {
  const at = state.instant();
  const key = keyOf(address);
  state.write(null, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${ATTEMPT} (position, key, address, route, outcome, reason, moved_to, at) VALUES (${nextNumber(tx, ATTEMPT)}, ${key}, ${address}, ${route}, ${outcome}, ${reason}, ${movedTo}, ${at})`,
    );
    if (route !== "publisher" && route !== "drive") return;
    if (outcome === "served" || outcome === "unchanged")
      runIn(
        tx,
        sql`INSERT INTO ${REACH} (key, failures, first_failure, held, last_served) VALUES (${key}, 0, NULL, 0, ${at}) ON CONFLICT (key) DO UPDATE SET failures = 0, first_failure = NULL, held = 0, last_served = excluded.last_served`,
      );
    else {
      const failure = outcome === "refused" || outcome === "failed" ? 1 : 0;
      const held = outcome === "held" ? 1 : 0;
      runIn(
        tx,
        sql`INSERT INTO ${REACH} (key, failures, first_failure, held, last_served) VALUES (${key}, ${failure}, ${failure === 1 ? at : null}, ${held}, NULL) ON CONFLICT (key) DO UPDATE SET failures = failures + ${failure}, first_failure = COALESCE(first_failure, excluded.first_failure), held = held + ${held}`,
      );
    }
  });
}

const DAY = 86_400_000;

// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export function fallbackFigures(fetching: Fetching): FallbackFigures {
  const { settings } = FetchState.of(fetching);
  return {
    afterFailures: positive(settings.fallbackAfterFailures) ?? 3,
    afterFewerFailures: positive(settings.fallbackAfterFewerFailures) ?? 2,
    afterDays: positive(settings.fallbackAfterDays) ?? 14,
  };
}

function fallbackDue(
  { afterFailures, afterFewerFailures, afterDays }: FallbackFigures,
  now: number,
  row: Row,
): boolean {
  const failures = Number(row.failures);
  if (failures >= afterFailures) return true;
  if (failures < afterFewerFailures) return false;
  return now - Date.parse(String(row.first_failure)) >= afterDays * DAY;
}

const instantOrNull = (value: Row[string] | undefined): Instant | null =>
  value === null || value === undefined ? null : (String(value) as Instant);

export function reachabilityOf(fetching: Fetching, address: PublicAddress): Reachability | null {
  const state = FetchState.of(fetching);
  const row = state.row(sql`SELECT * FROM ${REACH} WHERE key = ${keyOf(address)}`);
  if (row === null) return null;
  return {
    failures: Number(row.failures),
    firstFailure: instantOrNull(row.first_failure),
    held: Number(row.held),
    lastServed: instantOrNull(row.last_served),
    fallbackDue: fallbackDue(fallbackFigures(fetching), state.now(), row),
  };
}

export function attemptsAfter(
  fetching: Fetching,
  after: AttemptPosition | null,
  limit: number,
): { readonly attempts: readonly Attempt[]; readonly next: AttemptPosition | null } {
  const most = Number.isInteger(limit) && limit > 0 ? Math.min(limit, PAGE_MOST) : 0;
  const attempts = FetchState.of(fetching)
    .rows(sql`SELECT * FROM ${ATTEMPT} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${most}`)
    .map(
      (row): Attempt => ({
        position: Number(row.position) as AttemptPosition,
        address: String(row.address) as PublicAddress,
        route: String(row.route) as Attempt["route"],
        outcome: String(row.outcome) as AttemptOutcome,
        reason: row.reason === null ? null : (String(row.reason) as Attempt["reason"]),
        movedTo: row.moved_to === null ? null : String(row.moved_to),
        at: String(row.at) as Instant,
      }),
    );
  return { attempts, next: attempts.at(-1)?.position ?? after };
}
