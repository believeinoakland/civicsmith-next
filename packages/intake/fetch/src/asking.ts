// Asking an outside service for an attestation: a trusted timestamp over a digest, or a public archive's own copy of
// an address. What it is asked says nothing of the team, the member or the document.
import {
  ARCHIVE_SAVE_BASE,
  ARCHIVE_SERVICE,
  archiveLocatorFrom,
  checkTimestampNonce,
  parseTimestampResponse,
  TSA_ACCEPT,
  TSA_CONTENT_TYPE,
  TSA_ENDPOINTS,
  timestampInstant,
  timestampRequest,
} from "@civicsmith/found-signatures";
import { type Instant, instantAt, parseInstant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { AttestFailure, IncomingAnswer, OutgoingRequest, PublicAddress, TimestampAddress } from "../contract.ts";
import { dropBody, whole } from "./body.ts";
import { ask } from "./exchange.ts";
import { headerOf } from "./headers.ts";
import { copyAt, filedAs, stampInstant } from "./memento.ts";
import { restOf } from "./outlet.ts";
import { Sends } from "./sends.ts";
import type { FetchState } from "./state.ts";

/** How long a service may take to begin its answer; an archive copies the page before it answers. */
const TIMESTAMP_WAIT_MS = 15_000;
const SAVE_WAIT_MS = 90_000;
/** The most a timestamp's answer may hold: a token with its authority's certificates is a few thousand bytes. */
const TIMESTAMP_BYTES = 1024 * 1024;

export type Timestamped = {
  readonly service: string;
  readonly at: Instant;
  readonly states: Instant | null;
  readonly token: Uint8Array;
};
export type Copied = { readonly service: string; readonly at: Instant; readonly copy: string };
export type Failure = { readonly service: string; readonly at: Instant; readonly why: AttestFailure };

/** What asking came to: what was given, or `null`; each service that was asked and gave nothing; and, where some were
 *  held by the team's own pace or could not be reached for want of its browser, until when the first of them is. */
export type Asking<T> = {
  readonly given: T | null;
  readonly failures: readonly Failure[];
  readonly until: Instant | null;
};

type Answered = Pick<IncomingAnswer, "status" | "headers" | "body"> & { readonly at: Instant };

/** Sends one request, and answers what came back, until when the service is held, or that it did not answer. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
async function send(
  state: FetchState,
  request: OutgoingRequest,
  waitMs: number,
): Promise<Answered | { readonly heldUntil: Instant } | { readonly unreachedAt: Instant }> {
  // A service is no source, so nothing is said of having asked one.
  const got = await ask(state, new Sends(state, false), request, waitMs);
  if ("ok" in got) {
    if (got.code === "host_held") return { heldUntil: got.until };
    if (got.code === "browser_down" || got.code === "browser_full")
      return { heldUntil: instantAt(restOf(got, state.now()), "millisecond") };
    return { unreachedAt: state.instant() };
  }
  const { status, headers, body } = got.answer;
  return { at: got.at, status, headers, body };
}

const earlier = (a: Instant | null, b: Instant): Instant => (a !== null && Date.parse(a) <= Date.parse(b) ? a : b);

/** Reads an authority's answer: the token, over the very digest and for the very request, or why it is none. */
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
function readToken(
  bytes: Uint8Array | null,
  digest: Sha256Hex,
  nonce: Uint8Array,
): { readonly token: Uint8Array; readonly states: Instant | null } | AttestFailure {
  if (bytes === null) return "unreadable";
  const parsed = parseTimestampResponse(bytes, digest);
  if (!parsed.ok) {
    if (parsed.code === "rejected" || parsed.code === "no-token") return "refused";
    return parsed.code === "not-bound" ? "other_bytes" : "unreadable";
  }
  const echoed = checkTimestampNonce(parsed.token, nonce);
  if (!echoed.ok) return echoed.code === "wrong-nonce" ? "other_request" : "unreadable";
  const stated = timestampInstant(parsed.token);
  const states = stated.ok ? parseInstant(stated.states) : null;
  return { token: parsed.token, states: states?.ok === true ? states.value : null };
}

/** Asks each authority in turn until one gives a timestamp over the digest, which is all it is sent. */
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
export async function askTimestamp(state: FetchState, digest: Sha256Hex): Promise<Asking<Timestamped>> {
  const failures: Failure[] = [];
  let until: Instant | null = null;
  for (const service of TSA_ENDPOINTS) {
    const query = timestampRequest(digest, state.random(16));
    if (!query.ok) throw new TypeError(`fetch: a timestamp's request was refused (${query.code})`);
    const got = await send(
      state,
      {
        address: service as TimestampAddress,
        method: "POST",
        headers: [
          { name: "content-type", value: TSA_CONTENT_TYPE },
          { name: "accept", value: TSA_ACCEPT },
        ],
        body: query.der,
      },
      TIMESTAMP_WAIT_MS,
    );
    if ("heldUntil" in got) {
      until = earlier(until, got.heldUntil);
      continue;
    }
    if ("unreachedAt" in got) {
      failures.push({ service, at: got.unreachedAt, why: "not_reached" });
      continue;
    }
    const bytes = await whole(got.body, TIMESTAMP_BYTES);
    if (bytes !== null && "ok" in bytes) {
      until = earlier(until, instantAt(restOf(bytes, state.now()), "millisecond"));
      continue;
    }
    const read = got.status === 200 ? readToken(bytes, digest, query.nonce) : "refused";
    if (typeof read !== "string") return { given: { service, at: got.at, ...read }, failures, until };
    failures.push({ service, at: got.at, why: read });
  }
  return { given: null, failures, until };
}

/** How far from the asking a copy's own instant may be: an archive asked twice in a short while names the copy it made
 *  the first time. */
const SAVED_WITHIN_MS = 60 * 60_000;

/** The copy an archive's answer names, where it is one of that address and of that time; `null` for any other, which
 *  shows nothing of the capture. */
// canon:yevgcz — Co-attestation
function copyNamed(headers: IncomingAnswer["headers"], address: PublicAddress, at: Instant): string | null {
  const named = archiveLocatorFrom({ headers: { get: (name) => headerOf(headers, name) }, url: "" });
  const copy = named === null ? null : copyAt(named);
  const made = copy === null ? null : stampInstant(copy.stamp);
  if (copy === null || made === null || filedAs(copy.original) !== filedAs(address)) return null;
  return Math.abs(Date.parse(made) - Date.parse(at)) <= SAVED_WITHIN_MS ? named : null;
}

/** Asks a public archive to copy an address, naming nobody. */
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export async function askArchiveSave(state: FetchState, address: PublicAddress): Promise<Asking<Copied>> {
  const service = ARCHIVE_SERVICE;
  const got = await send(
    state,
    {
      address: `${ARCHIVE_SAVE_BASE}${address}` as PublicAddress,
      method: "GET",
      headers: [{ name: "accept", value: "*/*" }],
      body: null,
    },
    SAVE_WAIT_MS,
  );
  if ("heldUntil" in got) return { given: null, failures: [], until: got.heldUntil };
  const fell = (why: AttestFailure, at: Instant): Asking<Copied> => ({
    given: null,
    failures: [{ service, at, why }],
    until: null,
  });
  if ("unreachedAt" in got) return fell("not_reached", got.unreachedAt);
  await dropBody(got.body);
  if (got.status >= 400) return fell("refused", got.at);
  const copy = copyNamed(got.headers, address, got.at);
  return copy === null
    ? fell("no_copy_named", got.at)
    : { given: { service, at: got.at, copy }, failures: [], until: null };
}
