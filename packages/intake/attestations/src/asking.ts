// Asking for an attestation: a trusted timestamp over a digest, of each authority in turn, or a public archive's own copy
// of an address. `intake/fetch` sends each request; what an answer is worth is read here.
import {
  ARCHIVE_SERVICE,
  checkTimestampNonce,
  parseTimestampResponse,
  TSA_ENDPOINTS,
  timestampInstant,
  timestampRequest,
} from "@civicsmith/found-signatures";
import { askAttestor, type PublicAddress } from "@civicsmith/intake-fetch";
import { type Instant, parseInstant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { AttestFailure } from "../contract.ts";
import type { AttestationsState } from "./state.ts";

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
export async function askTimestamp(state: AttestationsState, digest: Sha256Hex): Promise<Asking<Timestamped>> {
  const failures: Failure[] = [];
  let until: Instant | null = null;
  for (const service of TSA_ENDPOINTS) {
    const query = timestampRequest(digest, state.random(16));
    if (!query.ok) throw new TypeError(`attestations: a timestamp's request was refused (${query.code})`);
    const got = await askAttestor(state.fetching, { of: "authority", authority: service, request: query.der });
    if (got.answer === "held") {
      until = earlier(until, got.until);
      continue;
    }
    if (got.answer === "not_reached") {
      failures.push({ service, at: got.at, why: "not_reached" });
      continue;
    }
    const read = got.status === 200 ? readToken(got.bytes, digest, query.nonce) : "refused";
    if (typeof read !== "string") return { given: { service, at: got.at, ...read }, failures, until };
    failures.push({ service, at: got.at, why: read });
  }
  return { given: null, failures, until };
}

/** Asks a public archive to copy an address, naming nobody. */
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export async function askArchiveSave(state: AttestationsState, address: PublicAddress): Promise<Asking<Copied>> {
  const service = ARCHIVE_SERVICE;
  const got = await askAttestor(state.fetching, { of: "archive", address });
  if (got.answer === "held") return { given: null, failures: [], until: got.until };
  const fell = (why: AttestFailure): Asking<Copied> => ({
    given: null,
    failures: [{ service, at: got.at, why }],
    until: null,
  });
  if (got.answer === "not_reached") return fell("not_reached");
  if (got.status >= 400) return fell("refused");
  return got.copy === null
    ? fell("no_copy_named")
    : { given: { service, at: got.at, copy: got.copy }, failures: [], until: null };
}
