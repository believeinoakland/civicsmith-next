// Sends one call by what it presents, and reads what came by the adapter that wrote it. It adds no secret: each way
// names where one is kept, and whatever keeps it adds it. Nothing is tried again here, and nothing kept or logged.
// The gateway's side was read on 23 December 2026 at https://developers.cloudflare.com/ai-gateway/usage/worker-binding-methods/,
// .../features/unified-billing/, .../configuration/bring-your-own-keys/, .../configuration/authentication/ and
// .../observability/logging/; the bindings of federated accounts at
// https://developers.cloudflare.com/workers/configuration/federated-credentials/.

import { type Keyholder, keyDoors, providers } from "@civicsmith/fleet-keyholder";
import type { AnswerUse, AskCode, ProviderPrograms } from "@civicsmith/fleet-provider-programs";
import type { Adapter, AiAsked, Answered, CallTold, Incoming, Outgoing, Presents, Unread } from "../../contract.ts";
import { ownOf } from "../adapters/settings.ts";
import { isFields, isText, parsed } from "../values.ts";
import type { AccountBinding } from "./accounts.ts";

/** What came of a call: an answer, why there is none, or `null` where it broke off for no reason that is the account's.
 *  `reached` is whether the provider may have had it; `log` is the gateway's name for what it may have written of it. */
export type Sent = {
  readonly got: Answered | Unread | null;
  readonly reached: boolean;
  readonly charged: CallTold["charged"];
  readonly log: string | null;
};
/** The sign-in answers another call now. Nothing was sent. */
export type Busy = "busy";

/** The platform's AI binding, as far as it is used here. */
export type AiBinding = {
  run(
    model: string,
    inputs: Record<string, unknown>,
    options: { readonly returnRawResponse: true; readonly signal: AbortSignal },
  ): Promise<Response>;
  gateway(id: string): {
    run(
      data: {
        readonly provider: string;
        readonly endpoint: string;
        readonly headers: Record<string, string>;
        readonly query: unknown;
      },
      options: { readonly extraHeaders: Record<string, string>; readonly signal: AbortSignal },
    ): Promise<Response>;
    getLog(id: string): Promise<unknown>;
  };
};

export type SendDeps = {
  readonly fetch: (url: string, init: RequestInit) => Promise<Response>;
  readonly ai: AiBinding | null;
  readonly gateway: string | null;
  readonly keyholder: Pick<Keyholder, "call">;
  readonly programs: Pick<ProviderPrograms, "ask">;
  readonly accounts: ReadonlyMap<string, AccountBinding>;
  readonly now: () => number;
  /** A signal that comes once that many milliseconds have passed. */
  readonly limit: (ms: number) => AbortSignal;
  /** Holds a sign-in for one call, by the call's id, and answers whether it was free. */
  readonly claim: (signIn: string, call: string) => Promise<boolean>;
  readonly release: (signIn: string, call: string) => Promise<void>;
};

export type ToSend = {
  readonly call: string;
  readonly ai: AiAsked;
  readonly adapter: Adapter;
  readonly presents: Presents;
  readonly outgoing: Outgoing;
  /** The steady name of the run's conversation, for a provider that asks for one. */
  readonly conversation: string;
};
type Request = Extract<Outgoing, { readonly by: "request" }>;

/** Well under what the platform gives one alarm, so that a call never outlasts the program that made it. */
export const CALL_MS = 10 * 60_000;
const ANSWER_MOST_BYTES = 32 * 1024 * 1024;

/** Where a provider whose form this is takes it, for an account called with no gateway between. */
const HOMES: { readonly [form: string]: string } = {
  "openai-responses": "https://api.openai.com/v1",
  "anthropic-messages": "https://api.anthropic.com/v1",
};
/** Names the secret a store is to add to the call it is given. */
const SECRET_NAME = "x-secret-name";

const unsent = (what: Exclude<Unread["what"], "limit">): Sent => ({
  got: { what },
  reached: false,
  charged: "account",
  log: null,
});

/** The settings an adapter writes a call by: those of the list, and at a door the field by which that provider bounds
 *  what is written. */
export function settingsOf({ adapter, door }: AiAsked): AiAsked["adapter"]["settings"] {
  const form = keyDoors.find(({ id }) => id === door)?.forms.find((one) => one.form === adapter.name);
  return adapter.name === "openai-chat" && form !== undefined && isFields(adapter.settings)
    ? { ...adapter.settings, bound: form.bound }
    : adapter.settings;
}

async function wholeText(response: Response): Promise<string | null> {
  const reader = response.body?.getReader();
  if (reader === undefined) return "";
  const decoder = new TextDecoder();
  const pieces: string[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return pieces.join("") + decoder.decode();
    size += value.length;
    if (size > ANSWER_MOST_BYTES) {
      await reader.cancel();
      return null;
    }
    pieces.push(decoder.decode(value, { stream: true }));
  }
}

/** The address a call goes to: what is stated, and after it the form's own path where that is not its end already. */
function addressOf(stated: string, path: string): string | null {
  if (!URL.canParse(stated)) return null;
  const url = new URL(stated);
  if (url.protocol !== "https:") return null;
  const given = url.pathname.replace(/\/+$/, "");
  url.pathname = given.endsWith(path) ? given : `${given}${path}`;
  return url.href;
}

/** What each refusal of a program's to begin comes to. `busy` is no refusal of the call. */
const NOT_BEGUN: { readonly [C in Exclude<AskCode, "busy">]: Exclude<Unread["what"], "limit"> } = {
  "sign-in-unknown": "credential_refused",
  "sign-in-open": "credential_refused",
  "keyholder-missing": "credential_refused",
  "program-unknown": "credential_refused",
  "program-not-installed": "credential_refused",
  "version-differs": "credential_refused",
  "container-unavailable": "down",
  "request-malformed": "form_refused",
  "model-needed": "form_refused",
  "model-not-taken": "form_refused",
  "prompt-too-long": "too_long",
};

const meteredBy = (use: AnswerUse | null): Partial<Answered["metered"]> =>
  use === null ? {} : { input: Math.max(0, use.input - (use.cached ?? 0)), cache_read: use.cached, output: use.output };

export function sender(deps: SendDeps) {
  const { ai: platform, gateway, keyholder, programs, accounts, now, limit } = deps;

  /** Has a request answered, and reads the answer. */
  async function answered(
    { adapter }: ToSend,
    charged: Sent["charged"],
    ask: (
      signal: AbortSignal,
    ) => Promise<{
      readonly status: number;
      readonly headers: Iterable<readonly [string, string]>;
      readonly response: Response;
    }>,
  ): Promise<Sent> {
    const sent = (got: Sent["got"], log: string | null = null): Sent => ({ got, reached: true, charged, log });
    try {
      const { status, headers: given, response } = await ask(limit(CALL_MS));
      const headers: Record<string, string> = {};
      for (const [name, value] of given) headers[name.toLowerCase()] = value;
      const log = charged === "not_said" ? (headers["cf-aig-log-id"] ?? null) : null;
      const body = await wholeText(response);
      if (body === null) return sent(null, log);
      headers.date = new Date(now()).toUTCString();
      return sent(adapter.read({ by: "request", status, headers, body } satisfies Incoming), log);
    } catch {
      return sent({ what: "down" });
    }
  }
  const from = (response: Response) => ({ status: response.status, headers: response.headers, response });

  function byGateway(call: ToSend, place: string, { body, headers }: Request): Promise<Sent> | Sent {
    const door = keyDoors.find(({ id }) => id === call.ai.door);
    if (platform === null || gateway === null || door === undefined) return unsent("credential_refused");
    const form = door.forms.find((one) => one.form === call.adapter.name);
    if (form === undefined) return unsent("form_refused");
    // The binding's own way in, since a gateway takes no other caller without a token, and this program is given none.
    const control = {
      "cf-aig-byok-alias": place,
      // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
      "cf-aig-no-wholesale": "true",
      // The gateway writes of a call it was told not to write of only where its own credits paid, which is how that is
      // known afterward (`chargedBy`).
      "cf-aig-collect-log": "false",
      "cf-aig-collect-log-payload": "false",
      "cf-aig-skip-cache": "true",
      // Tried again here, by a leave of its own, and nowhere else.
      "cf-aig-max-attempts": "1",
    };
    const named = door.conversation === null ? {} : { [door.conversation]: call.conversation };
    return answered(call, "not_said", async (signal) =>
      from(
        await platform.gateway(gateway).run(
          {
            provider: door.gateway,
            endpoint: form.path.replace(/^\//, ""),
            headers: { ...headers, ...named, ...control },
            query: parsed(body),
          },
          { extraHeaders: control, signal },
        ),
      ),
    );
  }

  /** Calls the provider itself, by whatever adds the secret or by nothing. */
  function straight(
    call: ToSend,
    by: AccountBinding["binding"],
    stated: string | null,
    more: Record<string, string> = {},
  ) {
    const { ai, adapter, outgoing } = call;
    const own = ownOf(ai.adapter.settings).base;
    const home = stated ?? ai.address ?? (isText(own) ? own : HOMES[adapter.name]);
    if (outgoing.by !== "request" || home === undefined) return unsent("form_refused");
    const url = addressOf(home, outgoing.path);
    if (url === null) return unsent("form_refused");
    const { body, headers } = outgoing;
    return answered(call, "account", async (signal) =>
      from(await by.fetch(url, { method: "POST", headers: { ...headers, ...more }, body, redirect: "manual", signal })),
    );
  }

  async function byKeyholder(
    call: ToSend,
    { provider, connection }: Extract<Presents, { readonly by: "keyholder" }>,
    { path, body }: Request,
  ): Promise<Sent | Busy> {
    const route = providers.find(({ id }) => id === provider)?.routes.find(({ url }) => url.endsWith(path));
    if (route === undefined) return unsent("form_refused");
    const signIn = `${provider}:${connection}`;
    if (!(await deps.claim(signIn, call.call))) return "busy";
    try {
      let refused: Sent | null = null;
      const sent = await answered(call, "account", async () => {
        const came = await keyholder.call({ connection, route: route.name, body });
        if (came.ok)
          return { status: came.status, headers: Object.entries(came.headers), response: new Response(came.body) };
        refused = notCalled(came.code);
        throw new Error("the keyholder made no call");
      });
      return refused ?? sent;
    } finally {
      await deps.release(signIn, call.call);
    }
  }

  async function byProgram(
    { adapter }: ToSend,
    { signIn }: Extract<Presents, { readonly by: "program" }>,
    { ask }: Extract<Outgoing, { readonly by: "program" }>,
  ): Promise<Sent | Busy> {
    const begun = await programs.ask({ ...signIn, ask });
    if (!begun.ok) {
      if (begun.code === "busy") return "busy";
      if (begun.code === "worker-absent") return unsent("credential_refused");
      if (begun.code === "worker-unreachable") return { ...unsent("down"), reached: true };
      return unsent(
        Object.hasOwn(NOT_BEGUN, begun.code) ? NOT_BEGUN[begun.code as keyof typeof NOT_BEGUN] : "form_refused",
      );
    }
    const pieces: string[] = [];
    const sent = (got: Sent["got"]): Sent => ({ got, reached: true, charged: "account", log: null });
    for await (const event of until(begun.events, limit(CALL_MS))) {
      if (event.kind === "text") pieces.push(event.text);
      else if (event.kind === "done") {
        const got = adapter.read({ by: "program", text: pieces.join(""), whole: event.whole });
        return sent("what" in got ? got : { ...got, metered: { ...got.metered, ...meteredBy(event.use) } });
      } else
        switch (event.code) {
          case "signed-out":
            return sent({ what: "credential_refused" });
          case "plan-limit":
            return sent({ what: "limit", until: null });
          case "model-refused":
            return sent({ what: "model_gone" });
          case "time-limit":
            return sent({ what: "down" });
          default:
            // A tool of its own tried, or a program that broke: no fault of the account's.
            return sent(null);
        }
    }
    // It was too long about it.
    return sent({ what: "down" });
  }

  return {
    /** Sends a call, by a leave that is for it alone. Never throws. */
    // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
    async send(call: ToSend): Promise<Sent | Busy> {
      const { presents, outgoing, ai } = call;
      try {
        if (presents.by === "program")
          return outgoing.by === "program" ? await byProgram(call, presents, outgoing) : unsent("form_refused");
        if (outgoing.by !== "request") return unsent("form_refused");
        switch (presents.by) {
          case "gateway":
            return await byGateway(call, presents.place, outgoing);
          case "keyholder":
            return await byKeyholder(call, presents, outgoing);
          case "federated":
          case "reference": {
            const name = presents.by === "federated" ? presents.name : presents.reference.store;
            const account = accounts.get(name);
            if (account?.by !== presents.by) return unsent("credential_refused");
            const more = presents.by === "reference" ? { [SECRET_NAME]: presents.reference.name } : {};
            return await straight(call, account.binding, account.address, more);
          }
          case "built_in": {
            // An AI of the team's own that asks for no key has an address of its own.
            if (ai.address !== null) return await straight(call, deps, ai.address);
            if (platform === null) return unsent("credential_refused");
            if (call.adapter.name !== "workers-ai") return unsent("form_refused");
            const inputs = parsed(outgoing.body) as Record<string, unknown>;
            return await answered(call, "account", async (signal) =>
              from(await platform.run(ai.model, inputs, { returnRawResponse: true, signal })),
            );
          }
        }
      } catch {
        return { got: { what: "down" }, reached: true, charged: "not_said", log: null };
      }
    },

    /** Who paid for a call of the gateway's, by whether it wrote of one it was told not to; `null` where that cannot be
     *  told now. */
    // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
    async chargedBy(log: string): Promise<Exclude<CallTold["charged"], "not_said"> | null> {
      if (platform === null || gateway === null) return null;
      try {
        await platform.gateway(gateway).getLog(log);
        return "gateway_credits";
      } catch (failure) {
        return failure instanceof Error && failure.name === "AiGatewayLogNotFound" ? "account" : null;
      }
    },
  };
}
export type Sender = ReturnType<typeof sender>;

/** The events that come before a signal does. Leaving them early ends the program's work. */
async function* until<T>(events: AsyncIterable<T>, over: AbortSignal): AsyncGenerator<T, void> {
  const reading = events[Symbol.asyncIterator]();
  const ended = new Promise<{ readonly done: true }>((resolve) => {
    over.addEventListener("abort", () => resolve({ done: true }), { once: true });
  });
  try {
    for (;;) {
      const next = await Promise.race([reading.next(), ended]);
      if (next.done) return;
      yield next.value;
    }
  } finally {
    // It is not waited for: a program that is silent may be slow to end.
    void Promise.resolve(reading.return?.()).catch(() => undefined);
  }
}

/** What the keyholder's making no call comes to. */
function notCalled(code: Extract<Awaited<ReturnType<Keyholder["call"]>>, { readonly ok: false }>["code"]): Sent {
  switch (code) {
    case "not-connected":
    case "sign-in-ended":
    case "token-lapsed":
    case "token-unreadable":
    case "registration-refused":
    case "keyholder-absent":
    case "not-installed":
      return unsent("credential_refused");
    case "body-too-large":
      return unsent("too_long");
    case "provider-unavailable":
    case "keyholder-unreachable":
      return { ...unsent("down"), reached: true };
    case "provider-redirected":
      return { ...unsent("form_refused"), reached: true };
    default:
      return unsent("form_refused");
  }
}
