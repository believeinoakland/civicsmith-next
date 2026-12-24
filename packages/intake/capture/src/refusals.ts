// What each refusal of fetch's means for a request: whether it ends it, or waits, and until when.
import type { FetchRefusal, NextStep, OrderCode, Tried } from "@civicsmith/intake-fetch";
import type * as C from "../contract.ts";
import { CAPTURE_LIMITS, LARGEST_FILE } from "./kinds.ts";
import { failedLook, notCaptured } from "./outcomes.ts";
import {
  change,
  endRequest,
  endWith,
  finishParts,
  isForAlarm,
  type Job,
  leave,
  rest,
  restTill,
  signedIn,
  type Turn,
  tried,
  triesOf,
  unattended,
} from "./settle.ts";
import type { RequestRow } from "./tables.ts";

const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** How often the same thing may go wrong at one piece of work before that ends. */
export const MOST = 3;

/** What a login that is given can be refused for, which another may mend. */
const OF_THE_LOGIN: ReadonlySet<OrderCode> = new Set<OrderCode>([
  "login_absent",
  "login_other_host",
  "not_remembered",
  "secret_other",
  "opening_over",
  "charge_unshown",
  "login_not_directed",
  "charge_members_act",
]);

/** Fetch refused the order itself: it asked nobody. What the login is refused for waits for another; a pause of all
 *  that is unattended ends some day, and so may another package's act get a new member; and else there is no right left
 *  to ask by, which ends the request, or what it still did for a page that is in. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export function orderRefused(job: Job, row: RequestRow, code: OrderCode): Turn {
  const { state, ctx } = job;
  job.refused = code;
  if (OF_THE_LOGIN.has(code)) {
    const to = { state: "needs_login", until_at: null, refusal: row.document === null ? code : null } as const;
    return rest(job, state.instant(), { to });
  }
  if (code === "unattended_paused") return rest(job, state.later(HOUR));
  if (code === "member_gone" && row.asked_by !== "run")
    return rest(job, state.later(HOUR), { to: { refusal: row.asked_by === "act" ? code : null } });
  change(job, (tx, now) => {
    if (now.document === null) endRequest(tx, state, now.n, { state: "refused", refusal: code }, unattended(ctx, now));
    else finishParts(tx, state, now, "fetch_failed");
  });
  return "rest";
}

/** The team's files can't be reached. The bytes are asked for again a little later, a few times; but a call that is
 *  signed in, or an act that has a cadence of its own, is told at once. What a run fetched signed in is kept already,
 *  and waits as any other. */
export function storeDown(job: Job, row: RequestRow): Turn {
  const atOnce = (signedIn(row) && !isForAlarm(row)) || row.asked_by === "act";
  if (atOnce || triesOf(row, "store") + 1 >= MOST) return endWith(job, notCaptured("files_unavailable"));
  return rest(job, job.state.later(10 * MINUTE), { to: { tries: tried(row, "store") } });
}

/** What goes with a refusal of fetch's: what else was tried, and what could be done next. */
type Explained = { readonly tried: readonly Tried[]; readonly next: readonly NextStep[] };
/** What a refusal comes to where it isn't one that waits: `null` for the order's own, which is no answer about the
 *  address. */
export function told(refused: FetchRefusal, { tried, next }: Explained): C.NotCaptured | null {
  switch (refused.code) {
    case "host_held":
      return notCaptured("host_held", { reason: refused.why, until: refused.until, tried, next });
    case "source_refused": {
      const { reason, status, until, unprotected } = refused;
      return notCaptured("source_refused", { reason, status, until, unprotected, tried, next });
    }
    // canon:drdgpk — Supply your own source login so a refused capture can succeed
    case "sign_in_asked":
      return notCaptured("source_refused", { reason: "login", unprotected: false, tried, next });
    case "source_failed":
      return notCaptured("source_failed", { reason: refused.reason, status: refused.status, tried, next });
    case "redirect_refused":
      return notCaptured("redirect_refused", { reason: refused.why, target: refused.target, tried, next });
    // Nothing was seen of it but its size, which is over the largest file of any kind: an archive's.
    // canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
    case "body_too_large":
      return notCaptured("over_limit_archive", {
        statedBytes: refused.statedBytes,
        limitBytes: Math.min(LARGEST_FILE, CAPTURE_LIMITS.archive),
        tried,
        next,
      });
    case "drive_not_a_document":
    case "drive_shell":
    case "private_address":
      return notCaptured(refused.code, { tried, next });
    // Told only as what stopped each time (`browserDown`).
    case "browser_down":
    case "browser_full":
      return notCaptured("browser_stopped", { tried, next });
    default:
      return null;
  }
}

/** The browser didn't carry a request. That says nothing of the source and is no failure of it: it is asked again within
 *  the hour. But one that stopped at this very work is asked so three times in all: `null` then, for the caller to say
 *  what is left. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function browserHeld(
  job: Job,
  row: RequestRow,
  refused: Extract<FetchRefusal, { readonly code: "browser_down" | "browser_full" }>,
): Turn | null {
  const { state } = job;
  if (refused.code === "browser_full") return restTill(job, refused.until, { browser: "browser_full" });
  const { fault } = refused;
  if (fault !== "stopped") {
    const lasts = fault === "absent" || fault === "not_installed" || fault === "other_build";
    return rest(job, state.later(lasts ? HOUR : 10 * MINUTE), { browser: "browser_down" });
  }
  const kind = `stopped_${row.step}`;
  if (triesOf(row, kind) + 1 >= MOST) return null;
  return rest(job, state.later(10 * MINUTE), { browser: "browser_down", to: { tries: tried(row, kind) } });
}

/** The source failed, and did not refuse: it is asked again an hour on, then a day on, and `null` the third time, for
 *  the caller to say what is left. An act counts its own failures, and nobody is there to ask again signed in: `null`
 *  at once. */
export function failedOnce(job: Job, row: RequestRow, answer: C.NotCaptured): Turn | null {
  const times = triesOf(row, "failed") + 1;
  if (signedIn(row) || row.asked_by === "act" || times >= MOST) return null;
  const failed = failedLook(job.state, job.ctx, row, answer);
  return rest(job, job.state.later(times === 1 ? HOUR : DAY), { to: { failed, tries: tried(row, "failed") } });
}

/** What fetch refused as the address itself was asked. */
export function fetchRefused(job: Job, row: RequestRow, refused: FetchRefusal & Explained): Turn {
  const answer = told(refused, refused);
  if (answer === null) return orderRefused(job, row, refused.code as OrderCode);
  switch (refused.code) {
    case "host_held":
      // An act counts its own failures, but this is none: where its own cadence asks, it waits as any other does. A member
      // who asks for it there is told at once.
      // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
      if (!signedIn(row) && (row.asked_by !== "act" || job.ctx.class === "scheduler"))
        return restTill(job, refused.until);
      break;
    case "browser_down":
    case "browser_full": {
      const held = browserHeld(job, row, refused);
      if (held !== null) return held;
      break;
    }
    case "source_failed": {
      // A call somebody waits for allows a source less time than it may need: that is no failure of it yet.
      if (!job.patient && refused.reason === "no_answer") return leave(job);
      const again = failedOnce(job, row, answer);
      if (again !== null) return again;
      break;
    }
  }
  return endWith(job, answer);
}
