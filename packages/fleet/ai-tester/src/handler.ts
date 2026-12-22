// The Worker's side of the wire: it judges a request before any container is woken, and hands it to the test's object.

import type { TesterVersion } from "../contract.ts";
import { isSealKey, readAsked, serviceOf } from "./asked.ts";
import type { Holder, Hosts } from "./holder.ts";
import { ANSWERED_BY, type Given, isFields, isTestId, PATHS, TESTER } from "./wire.ts";

/** What the tester is installed with. */
export type Settings = {
  /** Reaches the object that holds a test, or `null` where no container was installed. */
  readonly test: ((id: string) => { fetch(request: Request): Promise<Response> }) | null;
  /** Whether it is bound to the keyholder. */
  readonly hasKeyholder: boolean;
  readonly service: string | undefined;
  readonly resultsKey: string | undefined;
  readonly build: string | undefined;
};

/** What a test's object is told on being started, beside what its container is. */
export type Start = { readonly given: Given; readonly hosts: Hosts };

const HEADERS = { "content-type": "application/json", [ANSWERED_BY]: TESTER };
const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: HEADERS });

async function bodyOf(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

async function start(settings: Settings, body: unknown): Promise<Response> {
  const read = readAsked(body);
  if (!read.ok) return json(read);
  const { asked, address } = read;
  if (settings.test === null) return json({ ok: false, code: "tester_unavailable" });
  if (asked.withKey && !settings.hasKeyholder) return json({ ok: false, code: "key_route_unavailable" });
  const service = serviceOf(settings.service);
  const sealTo = settings.resultsKey !== undefined && isSealKey(settings.resultsKey) ? settings.resultsKey : null;
  const hosts: Hosts = { ai: address.hostname, service: service === null ? null : new URL(service).hostname };
  const started: Start = { given: { asked, service, sealTo }, hosts };
  return passed(settings.test(asked.test), PATHS.start, started);
}

/** An answer of the test's object, or none of ours where it gave none. */
const passed = (test: { fetch(request: Request): Promise<Response> }, path: string, body: unknown): Promise<Response> =>
  test.fetch(new Request(`https://${TESTER}${path}`, { method: "POST", body: JSON.stringify(body) }));

export async function handle(settings: Settings, request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (request.method === "GET" && pathname === PATHS.version) {
    const { resultsKey } = settings;
    return json({
      build: settings.build || null,
      container: settings.test !== null,
      keyholder: settings.hasKeyholder,
      seals: !resultsKey ? "no_results_key" : isSealKey(resultsKey) ? "ready" : "results_key_malformed",
      service: serviceOf(settings.service) !== null,
    } satisfies TesterVersion);
  }
  if (request.method === "POST" && pathname === PATHS.start) return start(settings, await bodyOf(request));
  if (request.method === "POST" && (pathname === PATHS.read || pathname === PATHS.stop)) {
    const body = await bodyOf(request);
    if (!isFields(body) || !isTestId(body.test)) return json({ ok: false }, 400);
    if (settings.test === null) return json(pathname === PATHS.read ? { state: "none" } : { ok: true });
    return passed(settings.test(body.test), pathname, null);
  }
  return json({ ok: false }, 404);
}

/** Answers for a test's object. */
export async function answerFor(holder: Holder, request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (pathname === PATHS.start) {
    const { given, hosts } = (await request.json()) as Start;
    const came = await holder.start(given, hosts);
    return json(
      came === "not_started" ? { ok: false, code: "tester_unavailable" } : { ok: true, over: came === "over" },
    );
  }
  if (pathname === PATHS.read) return new Response(await holder.read(), { headers: HEADERS });
  await holder.stop();
  return json({ ok: true });
}
