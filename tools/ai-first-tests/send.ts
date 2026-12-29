// What a call goes to once the guard let it: its provider through Cloudflare's gateway, over HTTPS, or a stand-in. The token that opens
// the gateway is added on the way by this environment's own proxy, and never comes here.
import type { Guard } from "./guard.ts";
import { CALL_MS, inDollars, type Provider } from "./settings.ts";

/** A call as the small world hands it out: the agent's own request to the gateway. */
export type Call = {
  readonly step: string;
  readonly provider: string;
  readonly endpoint: string;
  readonly headers: Readonly<Record<string, string>>;
  readonly query: unknown;
};
export type Send = (call: Call, body: string) => Promise<Response>;

/** The headers of the agent's that go out. */
const GOES = /^(content-type|anthropic-version|cf-aig-(byok-alias|no-wholesale|collect-log|collect-log-payload|skip-cache|max-attempts))$/i;

/** The one door of each provider at the gateway. Google's is its door for OpenAI's chat form
 *  (https://aistudio.google.com/docs/openai), which the gateway passes on as it does Google's others. */
export const DOORS: { readonly [P in Provider]: string } = {
  openai: "responses",
  anthropic: "v1/messages",
  "google-ai-studio": "v1beta/openai/chat/completions",
};
const isDoor = (provider: string, endpoint: string): boolean =>
  Object.hasOwn(DOORS, provider) && DOORS[provider as Provider] === endpoint;

export function overHttps({ account, gateway, key }: { account: string; gateway: string; key: string }): Send {
  const base = `https://gateway.ai.cloudflare.com/v1/${encodeURIComponent(account)}/${encodeURIComponent(gateway)}`;
  return ({ provider, endpoint, headers }, body) => {
    if (!isDoor(provider, endpoint)) throw new Error("another door than those allowed");
    const goes = Object.entries(headers).filter(([name]) => GOES.test(name));
    return fetch(`${base}/${provider}/${endpoint}`, {
      method: "POST",
      headers: { ...Object.fromEntries(goes), "content-type": "application/json", "cf-aig-byok-alias": key },
      body,
      redirect: "error",
      signal: AbortSignal.timeout(CALL_MS),
    });
  };
}

/** Sends a call by way of the guard. What the guard refuses is answered as a limit that was reached, by which the agent
 *  gives its step up and asks no more. An answer whose cost can't be written down is paid for and kept, and all that was held
 *  for it goes on counting. `tell` is given one line for each, with no header and none of the words; where what
 *  is asked is private, the provider's message isn't in it either, since it may quote what was sent. */
export async function sent(guard: Guard, send: Send, call: Call, tellLine: (line: string) => void, isPrivate = false): Promise<Response> {
  // A provider's message may have several lines, and what is told is read by its lines (`model.ts`).
  const tell = (line: string): void => tellLine(line.replace(/\s+/g, " "));
  const body = JSON.stringify(call.query);
  const held = guard.hold(call.step, body);
  if (!held.ok) {
    tell(`not sent: ${held.why}`);
    return Response.json({ error: { code: "api_key_spend_limit_exceeded", message: held.why } }, { status: 429 });
  }
  const response = await send(call, body);
  const text = await response.text();
  let answer: unknown = null;
  try {
    answer = JSON.parse(text);
  } catch {
    // What it cost isn't known, and all it could goes on counting.
  }
  let took: number | null = null;
  let unknown = "cost not stated";
  try {
    took = guard.settle(held.call, answer, response.status);
  } catch (failure) {
    unknown = `its cost can't be written down (${failure instanceof Error ? failure.message : "unknown"})`;
  }
  if (!response.ok) {
    // The gateway's own errors are a list, and a provider's is one; Google's may stand in a list of one answer.
    const [first] = [answer].flat() as ({ readonly error?: unknown } | null | undefined)[];
    const [error] = [first?.error].flat() as { readonly [field: string]: unknown }[];
    const limits = [...response.headers].filter(([name]) => /^(x-ratelimit-|anthropic-ratelimit-|retry-after)/.test(name));
    tell(`refused: ${String(error?.type ?? error?.status)}, ${String(error?.code)}${isPrivate ? "" : `, ${String(error?.message).slice(0, 200)}`}; ${limits.map((one) => one.join(" ")).join(", ") || "no limits told"}`);
  }
  tell(`sent: status ${response.status}, ${took === null ? `${unknown}, all it could counts` : inDollars(took)}`);
  const kept = ["content-type", "retry-after", "cf-aig-log-id"].flatMap((name) => {
    const value = response.headers.get(name);
    return value === null ? [] : [[name, value] as const];
  });
  return new Response(text, { status: response.status, headers: Object.fromEntries(kept) });
}
