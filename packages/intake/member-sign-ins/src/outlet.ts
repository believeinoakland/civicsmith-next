// The team's own browser, as this package asks it: each of its refusals as `intake/fetch` tells it, and when to ask again.
import type { Unanswered } from "@civicsmith/fleet-browser";
import type { BrowserFault, BrowserRefusal, SecretOther } from "@civicsmith/intake-fetch";
import { type Instant, instantAt, parseInstant, type Refused } from "@civicsmith/kernel-grammar";
import { refuse } from "./outcome.ts";
import type { MemberSignInsState } from "./state.ts";

const FAULTS = {
  "browser-absent": "absent",
  "browser-unreachable": "unreachable",
  "browser-not-started": "not_started",
  "browser-stopped": "stopped",
  "answer-unreadable": "other_build",
  "request-unknown": "other_build",
  "not-installed": "not_installed",
} as const satisfies Record<Exclude<Unanswered["code"], "browser-full">, BrowserFault>;

/** An instant the browser states, or the present where it states none that can be read. */
export function instantOf(state: MemberSignInsState, stated: string): Instant {
  const read = parseInstant(stated);
  return read.ok ? read.value : state.instant();
}

/** How long a browser that is full without saying until when is left. */
const FULL_MS = 60_000;

/** Why the browser carried nothing. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function browserRefusal(state: MemberSignInsState, got: Unanswered): BrowserRefusal {
  if (got.code !== "browser-full") return refuse("browser_down", { fault: FAULTS[got.code] });
  const until = parseInstant(got.until);
  return refuse("browser_full", {
    until: until.ok ? until.value : instantAt(state.now() + FULL_MS, "millisecond"),
  });
}

/** The same of a request that carries a member's secret: one that is no secret in the browser's eyes opens nothing. */
export const secretRefusal = (state: MemberSignInsState, got: Unanswered): BrowserRefusal | Refused<SecretOther> =>
  got.code === "request-unknown" && (got.field === "secret" || got.field === "from" || got.field === "to")
    ? refuse("secret_other")
    : browserRefusal(state, got);

/** How long to leave a browser that could not be asked: one that lasts as it is longer than one that may be over. */
export const restOf = (refusal: BrowserRefusal, now: number): number => {
  if (refusal.code === "browser_full") return Date.parse(refusal.until);
  const lasts = refusal.fault === "absent" || refusal.fault === "not_installed" || refusal.fault === "other_build";
  return now + (lasts ? 6 * 60 : 5) * 60_000;
};
