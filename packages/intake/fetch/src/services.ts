// Requests to a service in its own protocol, such as an AI provider's: paced as every request is, following no
// redirect, and answered with nothing a receipt could be made of.
import type { Accepted, Instant, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type {
  AddressNotHttps,
  AllowanceSpent,
  AppetiteMalformed,
  BodyTooLarge,
  BrowserRefusal,
  CoolingOff,
  FailureReason,
  FetchBounds,
  Fetching,
  HostHeld,
  HostMalformed,
  NotOwnHost,
  OutgoingRequest,
  OverLimit,
  OwnHost,
  PrivateAddress,
  PublicAddress,
  RequestsSpent,
  Service,
  ServiceAnswer,
  ServiceHeaderRefused,
  ServiceOtherHost,
  SourceFailed,
} from "../contract.ts";
import { hostName, hostOf, isUnprotected, ownHost } from "./address.ts";
import { Arriving, dropBody } from "./body.ts";
import { ask, askOwn, statedSize } from "./exchange.ts";
import { headerAllowed } from "./headers.ts";
import { accept, refuse } from "./outcome.ts";
import { Sends } from "./sends.ts";
import { type DeclaredService, FetchState } from "./state.ts";

/** Whether a host is whose the service was declared to be, now; `null` where the team's own cannot be read. */
const stillWhose = (state: FetchState, { host, whose }: Pick<DeclaredService, "host" | "whose">): boolean | null => {
  const own = ownHost(state.ownHosts, host);
  return own === null ? null : own === (whose === "own");
};

// canon:cwk1n8 — The governor names no host
export function declareService(
  fetching: Fetching,
  given: string,
  perMinute: number | null,
  whose: "outside" | "own",
): Outcome<Service, HostMalformed | AppetiteMalformed | OwnHost | NotOwnHost> {
  const state = FetchState.of(fetching);
  const host = hostName(given);
  if (host === null) return refuse("host_malformed");
  if (perMinute !== null && !(Number.isFinite(perMinute) && perMinute > 0)) return refuse("appetite_malformed");
  if (stillWhose(state, { host, whose }) !== true) return refuse(whose === "own" ? "not_own_host" : "own_host");
  const service = Object.freeze({});
  state.services.set(service, { host, perMinute, whose });
  if (perMinute !== null) state.serviceRates.set(host, Math.max(perMinute, state.serviceRates.get(host) ?? 0));
  return accept(service as Service);
}

// canon:fta7mj — There is one allowance and one cool-off per host for the whole instance, and admissions are serialized
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export async function callService(
  fetching: Fetching,
  service: Service,
  request: OutgoingRequest & { readonly address: PublicAddress },
  bounds: Pick<FetchBounds, "mostBytes" | "answerWithinMs">,
): Promise<
  | Accepted<ServiceAnswer>
  | Refused<ServiceOtherHost | ServiceHeaderRefused | AddressNotHttps | PrivateAddress | RequestsSpent>
  | BrowserRefusal
  | Refused<BodyTooLarge, OverLimit>
  | Refused<HostHeld, { readonly host: string; readonly why: CoolingOff | AllowanceSpent; readonly until: Instant }>
  | Refused<SourceFailed, { readonly reason: FailureReason; readonly status: number | null }>
> {
  const state = FetchState.of(fetching);
  const declared = state.services.get(service);
  if (declared === undefined) throw new TypeError("fetch: the service was not made by declareService");
  // A host that has become the team's own, or is no more, is not the one that was declared.
  if (hostOf(request.address) !== declared.host || stillWhose(state, declared) !== true)
    return refuse("service_other_host");
  if (isUnprotected(request.address)) return refuse("address_not_https");
  if (!request.headers.every(headerAllowed)) return refuse("service_header_refused");
  const pacing = { spends: { perMinute: declared.perMinute } };
  // canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
  // A service is no source, so nothing is said of having asked one.
  const asked = await (declared.whose === "own"
    ? askOwn(state, request, bounds.answerWithinMs, pacing)
    : ask(state, new Sends(state, false), request, bounds.answerWithinMs, pacing));
  if ("ok" in asked) return asked;
  const { answer } = asked;
  const stated = statedSize(answer);
  const limitBytes = bounds.mostBytes;
  if (stated !== null && stated > limitBytes) {
    await dropBody(answer.body);
    return refuse("body_too_large", { statedBytes: stated, limitBytes });
  }
  const { status, headers } = answer;
  return accept({ status, headers, body: new Arriving(answer.body, { begins: 0, limitBytes }) });
}
