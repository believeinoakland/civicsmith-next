// Asking one address through capture, under an act: what came of it, by which route and where it led; and what every
// refusal of the source, of our own pacing and of the order itself is told as.

import { type CopyServed, documentFacts, type InformationId, transportOf } from "@civicsmith/intake-capture";
import {
  type AddressCode,
  type Attempt,
  type AttemptPosition,
  askHost,
  attemptsAfter,
  type OrderCode,
  type PublicAddress,
  readPublicAddress,
  type SourceReason,
} from "@civicsmith/intake-fetch";
import {
  type CaptureRequest,
  captureUnder,
  type NotCaptured,
  requestsUnder,
  type StandingOrder,
} from "@civicsmith/intake-gathering";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type ActId, addressKey } from "@civicsmith/slice-standing-acts";
import type { Found, FoundNotFollowed, FoundNotTaken, Look } from "../contract.ts";
import { type OperationsState, runIn, setReached } from "./state.ts";
import { OPEN } from "./tables.ts";
import { jsonOrNull, msOf, written } from "./values.ts";

/** The act a fetch is directed by: a watch directs as a request does. */
export const directing = (act: ActId, kind: "request" | "sweep"): StandingOrder["directedBy"] => ({
  directed: "act",
  kind,
  act,
});

/** What asking an address came to. `document`: a version was met, and its judgment follows; `servedAt` is when the source
 *  served it or, for an archive's copy, when the archive took it, `null` where nothing says. `found`: nothing was, and
 *  why. `open`: the capture goes on by itself; `found` says what is known meanwhile, and `document` a version still to
 *  come is not. */
export type Came = {
  readonly movedTo: string | null;
  readonly route: Look["route"];
} & (
  | {
      readonly came: "document";
      readonly document: InformationId;
      readonly isNew: boolean;
      readonly servedAt: Instant | null;
    }
  | { readonly came: "found"; readonly found: Found }
  | { readonly came: "open"; readonly found: Found; readonly request: string; readonly until: number | null }
);

/** The order was let out by nobody: nothing was sent, for a reason of its own. */
export type NotOrdered = { readonly came: "refused"; readonly code: OrderCode | AddressCode };

// ---- what each route tried came to ----

const ATTEMPTS = "attempts";
const FEED_PAGE = 500;

/** Reads fetch's feed of attempts to its end, answering those since it was last read. */
function attemptsSince(state: OperationsState): readonly Attempt[] {
  const all: Attempt[] = [];
  let after = state.reached(ATTEMPTS);
  for (;;) {
    const { attempts, next } = attemptsAfter(
      state.given.fetching,
      after === 0 ? null : (after as AttemptPosition),
      FEED_PAGE,
    );
    if (attempts.length === 0 || next === null) break;
    all.push(...attempts);
    after = Number(next);
  }
  if (all.length > 0) state.write(null, (tx) => setReached(tx, ATTEMPTS, after));
  return all;
}

type Asked = Pick<StandingOrder, "address" | "archives">;

/** What was tried for an address since the feed was last read, by the routes the order allowed. */
const triedFor = (state: OperationsState, { address, archives }: Asked): readonly Attempt[] => {
  const key = addressKey(address);
  return attemptsSince(state).filter(
    (one) => addressKey(one.address) === key && (one.route !== "archive" || archives === "may"),
  );
};

/** Where a redirect led, `null` where the document stands at the address asked. */
const movedTo = (address: string, led: string | null | undefined): string | null =>
  led == null || addressKey(led) === addressKey(address) ? null : led;

// ---- what a refusal is told as ----

const ADDRESS_CODES: readonly string[] = [
  "address_malformed",
  "address_not_https",
  "address_not_public",
  "private_address",
];

/** A host whose name leads to a private network is no public one. */
const addressCode = (code: string): AddressCode =>
  code === "private_address" ? "address_not_public" : (code as AddressCode);

/** What a capture that brought nothing in found. */
// canon:jdn93k — A refusal by a source is recorded as a refusal
// canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
function foundIn({ why, reason, status, until }: NotCaptured, now: Instant): Found {
  switch (why) {
    case "host_held":
      return {
        found: "held_back",
        why: reason === "cooling_off" ? "cooling_off" : "allowance_spent",
        until: until ?? now,
      };
    case "source_refused":
      return reason === "not_found" && (status === 404 || status === 410)
        ? { found: "removed", status, first: now, confirmed: false }
        : { found: "refused", reason: (reason ?? "other") as SourceReason, status };
    case "source_failed":
      return { found: "unreachable", reason: (reason ?? "no_answer") as SourceReason, status };
    case "redirect_refused": {
      const refused = String(reason);
      const isAddress = ADDRESS_CODES.includes(refused);
      return { found: "not_followed", why: isAddress ? addressCode(refused) : (refused as FoundNotFollowed["why"]) };
    }
    case "private_address":
      return { found: "not_sent", why: addressCode(why) };
    // canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
    case "application_shell":
      return { found: "indeterminate", why: "not_rendered" };
    // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
    case "browser_stopped":
    case "capture_stopped":
      return { found: "indeterminate", why };
    default:
      return { found: "not_taken", why: why as FoundNotTaken["why"] };
  }
}

/** What is known while a capture goes on by itself: our own pacing holds it, its source failed and is asked again, or
 *  it is under way. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
function foundMeanwhile(
  state: OperationsState,
  address: PublicAddress,
  until: Instant | null,
  tried: readonly Attempt[],
): Found {
  const last = tried.filter(({ route }) => route !== "archive").at(-1);
  if (last?.outcome === "failed" && until !== null)
    return { found: "unreachable", reason: failureOf(last), status: null };
  if (until !== null) {
    const host = askHost(state.given.fetching, address);
    if (!host.admitted) return { found: "held_back", why: host.why, until: host.until };
  }
  return { found: "waiting", for: "capture", since: state.instant() };
}

const FAILURES: readonly string[] = ["unreachable", "no_answer", "source_error", "empty"];
type Failure = "unreachable" | "no_answer" | "source_error" | "empty";
const failureOf = ({ reason }: Attempt): Failure =>
  reason !== null && FAILURES.includes(reason) ? (reason as Failure) : "unreachable";

// ---- asking ----

/** Asks an address under an act, and says what came of it. */
export async function askUnder(
  state: OperationsState,
  ctx: CallContext,
  order: StandingOrder,
): Promise<Came | NotOrdered> {
  const address = readPublicAddress(order.address);
  if (!address.ok) return { came: "refused", code: address.code };
  attemptsSince(state);
  const answer = await captureUnder(state.given.gathering, ctx, order);
  const tried = triedFor(state, order);
  if (!answer.ok) return { came: "refused", code: answer.code };
  const outcome = answer.value;
  const served = tried.findLast(({ outcome: how }) => how === "served" || how === "unchanged");
  const led = served ?? tried.at(-1);
  if (outcome.outcome === "going_on")
    return {
      came: "open",
      request: outcome.request,
      until: outcome.until === null ? null : msOf(outcome.until),
      found: foundMeanwhile(state, address.value, outcome.until, tried),
      movedTo: movedTo(order.address, led?.movedTo),
      route: null,
    };
  if (outcome.outcome === "not_captured")
    return {
      came: "found",
      found: foundIn(outcome, state.instant()),
      movedTo: outcome.target ?? movedTo(order.address, led?.movedTo),
      route: null,
    };
  return {
    came: "document",
    document: outcome.document,
    isNew: outcome.outcome === "captured",
    movedTo: movedTo(order.address, led?.movedTo),
    // canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
    route: outcome.served?.route ?? served?.route ?? "publisher",
    servedAt: outcome.served?.at ?? null,
  };
}

/** How a copy met since an instant came, by the latest fetch of its document, where nothing else tells it. */
function servedSince(
  state: OperationsState,
  ctx: CallContext,
  document: InformationId,
  since: number,
): CopyServed | null {
  const fetches = transportOf(state.given.capturing, ctx, document);
  const last = fetches.ok ? fetches.value.findLast(({ at }) => msOf(at) >= since) : undefined;
  if (last === undefined) return null;
  const { through, servedFrom, redirects, at } = last;
  return {
    route: through.route,
    from: servedFrom,
    redirected: redirects.length > 0,
    at: through.route === "archive" ? through.archivedAt : at,
  };
}

/** Keeps with a capture that went on by itself how its copy came, as its end tells once. */
export const noteServed = (tx: Transaction, request: string, served: CopyServed): void =>
  void runIn(tx, sql`UPDATE ${OPEN} SET served = ${written(served)} WHERE request = ${request}`);
export const servedOf = (open: Row): CopyServed | null => jsonOrNull<CopyServed>(open.served);

/** What a capture that went on by itself has come to, or `null` while it goes on. `told` is how its copy came, as its end
 *  told it, `null` where that end was not read. */
export function endOf(
  state: OperationsState,
  ctx: CallContext,
  request: CaptureRequest,
  asked: number,
  told: CopyServed | null,
): Came | null {
  const { document, refusal, address } = request;
  if (document !== null) {
    const [facts = null] = documentFacts(state.given.capturing, [document]);
    const isNew = facts !== null && msOf(facts.entered) >= asked;
    const served = told ?? servedSince(state, ctx, document, asked);
    return {
      came: "document",
      document,
      isNew,
      // An archive's own address is nowhere that the document moved to.
      movedTo: served?.redirected === true && served.route !== "archive" ? movedTo(address, served.from) : null,
      route: served?.route ?? "publisher",
      servedAt: served?.at ?? null,
    };
  }
  if (request.state !== "refused" && request.state !== "withdrawn" && request.state !== "expired") return null;
  if (refusal === null || typeof refusal === "string")
    return {
      came: "found",
      found: { found: "not_sent", why: refusal ?? "act_not_in_force" },
      movedTo: null,
      route: null,
    };
  return { came: "found", found: foundIn(refusal, state.instant()), movedTo: refusal.target, route: null };
}

/** The request an act made for an address since an instant, where a run was stopped before it could note it. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function requestSince(
  state: OperationsState,
  directedBy: StandingOrder["directedBy"],
  address: string,
  since: number,
): CaptureRequest | null {
  const page = requestsUnder(state.given.gathering, directedBy, null, 200);
  if (!page.ok) return null;
  const key = addressKey(address);
  return page.value.items.find((one) => addressKey(one.address) === key && msOf(one.asked) >= since) ?? null;
}

/** A request an act made, by its id. */
export function requestOf(
  state: OperationsState,
  directedBy: StandingOrder["directedBy"],
  request: string,
): CaptureRequest | null {
  for (let after: string | null = null; ; ) {
    const page = requestsUnder(state.given.gathering, directedBy, after, 200);
    if (!page.ok) return null;
    const found = page.value.items.find((one) => one.request === request);
    if (found !== undefined || page.value.next === null) return found ?? null;
    after = page.value.next;
  }
}
