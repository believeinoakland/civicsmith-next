// Asking a service that attests: a timestamp authority for a token over a digest, or a public archive for its own copy of
// an address. What it is asked says nothing of the team, the member or the document.
import {
  ARCHIVE_SAVE_BASE,
  archiveLocatorFrom,
  TSA_ACCEPT,
  TSA_CONTENT_TYPE,
  TSA_ENDPOINTS,
} from "@civicsmith/found-signatures";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type {
  AttestorAnswer,
  AttestorAsked,
  Fetching,
  IncomingAnswer,
  OutgoingRequest,
  PublicAddress,
  TimestampAddress,
} from "../contract.ts";
import { dropBody, whole } from "./body.ts";
import { ask } from "./exchange.ts";
import { headerOf } from "./headers.ts";
import { copyAt, filedAs, stampInstant } from "./memento.ts";
import { restOf } from "./outlet.ts";
import { Sends } from "./sends.ts";
import { FetchState } from "./state.ts";

/** How long a service may take to begin its answer; an archive copies the page before it answers. */
const TIMESTAMP_WAIT_MS = 15_000;
const SAVE_WAIT_MS = 90_000;
/** The most a timestamp's answer may hold: a token with its authority's certificates is a few thousand bytes. */
const TIMESTAMP_BYTES = 1024 * 1024;

type Answered = Pick<IncomingAnswer, "status" | "headers" | "body"> & { readonly at: Instant };

/** Sends one request, and answers what came back, until when the service is held, or that it did not answer. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
async function send(
  state: FetchState,
  request: OutgoingRequest,
  waitMs: number,
): Promise<Answered | Exclude<AttestorAnswer, { readonly answer: "answered" }>> {
  // A service is no source, so nothing is said of having asked one.
  const got = await ask(state, new Sends(state, false), request, waitMs);
  if ("ok" in got) {
    if (got.code === "host_held") return { answer: "held", until: got.until };
    if (got.code === "browser_down" || got.code === "browser_full")
      return { answer: "held", until: instantAt(restOf(got, state.now()), "millisecond") };
    return { answer: "not_reached", at: state.instant() };
  }
  const { status, headers, body } = got.answer;
  return { at: got.at, status, headers, body };
}

/** Sends an authority the request, which holds a digest and a number drawn for it, and reads its answer whole. */
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
async function askAuthority(state: FetchState, authority: string, request: Uint8Array): Promise<AttestorAnswer> {
  if (!TSA_ENDPOINTS.includes(authority))
    throw new TypeError("fetch: a timestamp is asked of a listed authority alone");
  const got = await send(
    state,
    {
      address: authority as TimestampAddress,
      method: "POST",
      headers: [
        { name: "content-type", value: TSA_CONTENT_TYPE },
        { name: "accept", value: TSA_ACCEPT },
      ],
      body: request,
    },
    TIMESTAMP_WAIT_MS,
  );
  if ("answer" in got) return got;
  const bytes = await whole(got.body, TIMESTAMP_BYTES);
  if (bytes !== null && "ok" in bytes)
    return { answer: "held", until: instantAt(restOf(bytes, state.now()), "millisecond") };
  return { answer: "answered", status: got.status, bytes, copy: null, at: got.at };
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

/** Asks the public archive to copy an address, naming nobody. */
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
async function askArchive(state: FetchState, address: PublicAddress): Promise<AttestorAnswer> {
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
  if ("answer" in got) return got;
  await dropBody(got.body);
  const { status, headers, at } = got;
  return { answer: "answered", status, bytes: null, copy: copyNamed(headers, address, at), at };
}

export const askAttestor = async (fetching: Fetching, asked: AttestorAsked): Promise<AttestorAnswer> => {
  const state = FetchState.of(fetching);
  return asked.of === "authority"
    ? askAuthority(state, asked.authority, asked.request)
    : askArchive(state, asked.address);
};
