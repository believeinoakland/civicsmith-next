// What each refusal of fetch's is to a request, of all that may happen to one (`life.ts`): what then becomes of it, and
// until when it waits, stands there.
import type { FetchRefusal, NextStep, OrderCode, PublicAddress, Tried } from "@civicsmith/intake-fetch";
import type * as C from "../contract.ts";
import { CAPTURE_LIMITS, LARGEST_FILE } from "./kinds.ts";
import { ENDED_IN_USE, type Given } from "./life.ts";
import { orderOf } from "./order.ts";
import { notCaptured, untoldLook } from "./outcomes.ts";
import { hostOf } from "./plan.ts";
import { happens, type Job, still, type Turn } from "./settle.ts";
import type { RequestRow } from "./tables.ts";

const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;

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

/** Fetch refused the order itself: it asked nobody, but where an opening ended as it was used. What the login is
 *  refused for waits for another; a pause of all that is unattended ends some day, and so may another package's act get
 *  a new member; and else there is no right left to ask by. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export function orderRefused(job: Job, row: RequestRow, code: OrderCode): Turn {
  job.refused = code;
  if (OF_THE_LOGIN.has(code)) return happens(job, "login_needed", { word: row.document === null ? code : null });
  const pauses = code === "member_gone" && row.asked_by !== "run";
  if (!pauses && code !== "unattended_paused") return happens(job, "order_refused", { word: code });
  return waits(job, job.state.later(HOUR), { word: pauses && row.asked_by === "act" ? code : null });
}
/** Puts a request off until what holds it back ends, which says nothing of its source. `held`: what the log is told that
 *  this attempt met, where it is the one to tell of (`attemptToTell`); none where nobody was to be asked at all. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
export function waits(
  job: Job,
  until: Given["held"]["until"],
  { held = null, ...also }: Partial<Omit<Given["held"], "met">> & { readonly held?: C.NotCaptured | null } = {},
): Turn {
  const { state, ctx } = job;
  const row = still(job);
  if (row === null) return "rest";
  return happens(job, "held", {
    until,
    browser: null,
    word: null,
    answer: null,
    inAlarm: ctx.class === "scheduler",
    met: held === null || row.document !== null ? null : untoldLook(state, ctx, row, held),
    ...also,
  });
}

/** The team's files can't be reached. */
export const storeDown = (job: Job): Turn => happens(job, "store_away", { answer: notCaptured("files_unavailable") });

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

/** Whether a call that fetch refused may have asked the source all the same. `address`: the one it was to ask first, of
 *  the document or of the page to be rendered. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function mayHaveAsked(
  refused: FetchRefusal | { readonly ok: false; readonly code: "visit_over" | "render_empty" },
  address: PublicAddress,
  tried: readonly Tried[] = [],
): boolean {
  // Where the publisher was held back, another of its routes may not have been. An archive is not the source.
  const byAnother = tried.some(({ route, outcome }) => route !== "archive" && !HELD_BACK.has(outcome));
  switch (refused.code) {
    // It is refused so too where a host is held that the source's own answer led to.
    case "host_held":
      return byAnother || refused.host !== hostOf(address).replace(/:\d+$/, "");
    case "browser_down":
      return byAnother || refused.fault === "stopped";
    case "browser_full":
      return byAnother;
    case "visit_over":
      return false;
    case "render_empty":
    case ENDED_IN_USE:
      return true;
    default:
      return told(refused, { tried, next: [] }) !== null;
  }
}
const HELD_BACK: ReadonlySet<Tried["outcome"]> = new Set(["host_held", "browser_down", "browser_full"]);

/** The browser didn't carry a request. That says nothing of the source and is no failure of it: it is asked again within
 *  the hour, for as long as that lasts. But one that stopped at this very work is asked so a few times in all: `answer`
 *  is what is then told. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function browserHeld(
  job: Job,
  refused: Extract<FetchRefusal, { readonly code: "browser_down" | "browser_full" }>,
  answer: C.NotCaptured,
): Turn {
  const held = notCaptured("capture_unfinished");
  if (refused.code === "browser_full") return waits(job, refused.until, { browser: "browser_full", held });
  const { fault } = refused;
  if (fault === "stopped") return happens(job, "browser_stopped", { answer });
  const lasts = fault === "absent" || fault === "not_installed" || fault === "other_build";
  return waits(job, job.state.later(lasts ? HOUR : 10 * MINUTE), { browser: "browser_down", held });
}

/** The source failed, and did not refuse: `failure` is what the log is told if it is never asked again, and `answer`
 *  what is told where this was the last time. */
export const failedOnce = (job: Job, row: RequestRow, failure: C.NotCaptured, answer = failure): Turn =>
  happens(job, "source_failed", { met: untoldLook(job.state, job.ctx, row, failure), answer });

/** What fetch refused as the address itself was asked. */
export function fetchRefused(job: Job, row: RequestRow, refused: FetchRefusal & Explained): Turn {
  job.answered ||= mayHaveAsked(refused, orderOf(row, job.signIn).address, refused.tried);
  const answer = told(refused, refused);
  if (answer === null) return orderRefused(job, row, refused.code as OrderCode);
  switch (refused.code) {
    // A member who asks for an act of another package's, or signed in, is told of it there and then.
    // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
    case "host_held":
      return waits(job, refused.until, { answer, held: answer });
    case "browser_down":
    case "browser_full":
      return browserHeld(job, refused, answer);
    case "source_failed":
      // A call somebody waits for allows a source less time than it may need: that is no failure of it yet.
      if (!job.patient && refused.reason === "no_answer") return happens(job, "leaves", {});
      return failedOnce(job, row, answer);
    default:
      return happens(job, "nothing_to_take", { answer });
  }
}
