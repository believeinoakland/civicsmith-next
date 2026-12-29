// Sends one call by what it presents, and reads what came by the adapter that wrote it. It adds no secret: each way
// names where one is kept, and whatever keeps it adds it. Nothing is tried again here, and nothing kept or logged.
// The gateway's side was read on 23 December 2026 at https://developers.cloudflare.com/ai-gateway/usage/worker-binding-methods/,
// .../features/unified-billing/, .../configuration/bring-your-own-keys/, .../configuration/authentication/ and
// .../observability/logging/; the bindings of federated accounts at
// https://developers.cloudflare.com/workers/configuration/federated-credentials/.

import { type KeyDoor, type Keyholder, keyDoors, providers } from "@civicsmith/fleet-keyholder";
import type { AnswerUse, AskCode, ProviderPrograms } from "@civicsmith/fleet-provider-programs";
import type {
  Adapter,
  AiAsked,
  Answered,
  CallTold,
  Incoming,
  Outgoing,
  Presents,
  Turn,
  Unread,
} from "../../contract.ts";
import { HOMES } from "../adapters/index.ts";
import { usedByRefusal } from "../adapters/refusals.ts";
import { ownOf } from "../adapters/settings.ts";
import { CALL_MINUTES } from "../bounds.ts";
import { isFields, isText, parsed } from "../values.ts";
import type { AccountBinding } from "./accounts.ts";

/** What came of a call: an answer, why there is none, or `null` where it broke off for no reason that is the account's.
 *  `reached` is whether the provider may have had it; `log` is the gateway's name for what it may have written of it;
 *  `used` is what is known of its use where there is no answer. */
export type Sent = {
  readonly got: Answered | Unread | null;
  readonly reached: boolean;
  readonly charged: CallTold["charged"];
  readonly log: string | null;
  readonly used?: Partial<Answered["metered"]>;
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
  /** The turns that `outgoing` was written of. */
  readonly turns: readonly Turn[];
  /** The steady name of the run's conversation, for a provider that asks for one. */
  readonly conversation: string;
  /** When all that its leave was given for is to be over: what is still under way then is ended. */
  readonly until: number;
};
type Request = Extract<Outgoing, { readonly by: "request" }>;

const CALL_MS = CALL_MINUTES * 60_000;
/** How long after a leave all that it was given for is over: the statement, the call, and any waiting for a sign-in. */
export const LEAVE_MS = 2 * CALL_MS;
const ANSWER_MOST_BYTES = 32 * 1024 * 1024;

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

/** Waits for work until a signal comes, and then fails. What the work comes to after that goes to `late`. */
async function within<T>(work: Promise<T>, over: AbortSignal, late: (came: T) => void = () => undefined): Promise<T> {
  let isOver = false;
  let end = (): void => undefined;
  const ended = new Promise<never>((_, reject) => {
    end = () => {
      isOver = true;
      reject(new Error("it took too long"));
    };
  });
  work.then((came) => (isOver ? late(came) : undefined)).catch(() => undefined);
  if (over.aborted) end();
  else over.addEventListener("abort", end, { once: true });
  try {
    return await Promise.race([ended, work]);
  } finally {
    over.removeEventListener("abort", end);
  }
}

async function wholeText(response: Response, over: AbortSignal): Promise<string | null> {
  const reader = response.body?.getReader();
  if (reader === undefined) return "";
  const decoder = new TextDecoder();
  const pieces: string[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await within(reader.read(), over);
      if (done) return pieces.join("") + decoder.decode();
      size += value.length;
      if (size > ANSWER_MOST_BYTES) return null;
      pieces.push(decoder.decode(value, { stream: true }));
    }
  } finally {
    // It changes nothing for a body read to its end, and is not waited for.
    void reader.cancel().catch(() => undefined);
  }
}

/** The address a call goes to: what is stated, and after it the form's own path where that is not its end already. */
function addressOf(stated: string, path: string): URL | null {
  if (!URL.canParse(stated)) return null;
  const url = new URL(stated);
  if (url.protocol !== "https:") return null;
  const given = url.pathname.replace(/\/+$/, "");
  url.pathname = given.endsWith(path) ? given : `${given}${path}`;
  return url;
}

/** Where the gateway takes a key: what a door says of it, `forms` being `null` for a team's own AI, whose address says the
 *  path; `null` where the call has no door known here. */
type Taken = Pick<KeyDoor, "gateway" | "conversation"> & { readonly forms: KeyDoor["forms"] | null };
function doorOf(door: AiAsked["door"]): Taken | null {
  if (door === null || typeof door === "string") return keyDoors.find(({ id }) => id === door) ?? null;
  return { gateway: door.gateway, conversation: null, forms: null };
}

/** The path a call is made at after the gateway's own address for the provider, `null` where there is none. */
function endpointAt({ forms }: Taken, { ai, adapter }: ToSend, path: string): string | null {
  if (forms !== null) return forms.find((one) => one.form === adapter.name)?.path ?? null;
  const url = ai.address === null ? null : addressOf(ai.address, path);
  return url === null ? null : `${url.pathname}${url.search}`;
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

  /** The signal that a call has lasted as long as it may, by itself or by its leave; `null` where no time is left it. */
  const overFor = ({ until }: ToSend): AbortSignal | null => {
    const left = Math.min(CALL_MS, until - now());
    return left > 0 ? limit(left) : null;
  };

  /** Has a request answered, and reads the answer. */
  async function answered(
    call: ToSend,
    charged: Sent["charged"],
    ask: (signal: AbortSignal) => Promise<{
      readonly status: number;
      readonly headers: Iterable<readonly [string, string]>;
      readonly response: Response;
    }>,
  ): Promise<Sent> {
    const { adapter, turns } = call;
    const over = overFor(call);
    if (over === null) return unsent("down");
    // Known from the answer's head on, and of use even where the rest never comes.
    let log: string | null = null;
    const sent = (got: Sent["got"]): Sent => ({ got, reached: true, charged, log });
    try {
      const {
        status,
        headers: given,
        response,
      } = await within(ask(over), over, (late) => void late.response.body?.cancel().catch(() => undefined));
      const headers: Record<string, string> = {};
      for (const [name, value] of given) headers[name.toLowerCase()] = value;
      if (charged === "not_said") log = headers["cf-aig-log-id"] ?? null;
      const body = await wholeText(response, over);
      if (body === null) return sent(null);
      headers.date = new Date(now()).toUTCString();
      const got = adapter.read({ by: "request", status, headers, body } satisfies Incoming, turns);
      return "what" in got ? { ...sent(got), used: usedByRefusal(got, status, parsed(body)) } : sent(got);
    } catch {
      return sent({ what: "down" });
    }
  }
  const from = (response: Response) => ({ status: response.status, headers: response.headers, response });

  function byGateway(call: ToSend, place: string, { path, body, headers }: Request): Promise<Sent> | Sent {
    const door = doorOf(call.ai.door);
    if (platform === null || gateway === null || door === null) return unsent("credential_refused");
    const endpoint = endpointAt(door, call, path);
    if (endpoint === null) return unsent("form_refused");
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
            endpoint: endpoint.replace(/^\//, ""),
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
    const home = stated ?? ai.address ?? (isText(own) ? own : HOMES.get(adapter.name));
    if (outgoing.by !== "request" || home === undefined) return unsent("form_refused");
    const url = addressOf(home, outgoing.path);
    if (url === null) return unsent("form_refused");
    const { body, headers } = outgoing;
    return answered(call, "account", async (signal) =>
      from(
        await by.fetch(url.href, {
          method: "POST",
          headers: { ...headers, ...more },
          body,
          redirect: "manual",
          signal,
        }),
      ),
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
    let isFree: boolean;
    try {
      isFree = await deps.claim(signIn, call.call);
    } catch {
      // Nothing went out.
      return unsent("down");
    }
    if (!isFree) return "busy";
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
      // An answer that came stands, whatever becomes of this: a claim that is not let go of lapses by itself.
      await deps.release(signIn, call.call).catch(() => undefined);
    }
  }

  async function byProgram(
    call: ToSend,
    { signIn }: Extract<Presents, { readonly by: "program" }>,
    { ask }: Extract<Outgoing, { readonly by: "program" }>,
  ): Promise<Sent | Busy> {
    const over = overFor(call);
    if (over === null) return unsent("down");
    const sent = (got: Sent["got"], use: AnswerUse | null = null): Sent => ({
      got,
      reached: true,
      charged: "account",
      log: null,
      used: meteredBy(use),
    });
    let begun: Awaited<ReturnType<typeof programs.ask>>;
    try {
      begun = await within(programs.ask({ ...signIn, ask }), over, (late) => {
        if (late.ok) leave(late.events[Symbol.asyncIterator]());
      });
    } catch {
      return sent({ what: "down" });
    }
    if (!begun.ok) {
      if (begun.code === "busy") return "busy";
      if (begun.code === "worker-absent") return unsent("credential_refused");
      if (begun.code === "worker-unreachable") return sent({ what: "down" });
      // It may have been asked, and nothing says what came of it.
      if (begun.code === "answer-unreadable") return sent(null);
      return unsent(
        Object.hasOwn(NOT_BEGUN, begun.code) ? NOT_BEGUN[begun.code as keyof typeof NOT_BEGUN] : "form_refused",
      );
    }
    const pieces: string[] = [];
    for await (const event of until(begun.events, over)) {
      if (event.kind === "text") pieces.push(event.text);
      else if (event.kind === "done") {
        const got = call.adapter.read({ by: "program", text: pieces.join(""), whole: event.whole });
        return sent("what" in got ? got : { ...got, metered: { ...got.metered, ...meteredBy(event.use) } });
      } else
        switch (event.code) {
          case "signed-out":
            return sent({ what: "credential_refused" }, event.use);
          case "plan-limit":
            return sent({ what: "limit", until: null }, event.use);
          case "model-refused":
            return sent({ what: "model_gone" }, event.use);
          case "time-limit":
            return sent({ what: "down" }, event.use);
          default:
            // A tool of its own tried, or a program that broke: no fault of the account's.
            return sent(null, event.use);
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
  try {
    for (;;) {
      const next = await within(reading.next(), over).catch(() => null);
      if (next === null || next.done) return;
      yield next.value;
    }
  } finally {
    void Promise.resolve(reading.return?.()).catch(() => undefined);
  }
}

/** Ends an answer that nobody read. One not begun has nothing to end, so it is begun first. Neither is waited for: a
 *  program that is silent may be slow to end. */
function leave<T>(reading: AsyncIterator<T>): void {
  reading.next().catch(() => undefined);
  void Promise.resolve(reading.return?.()).catch(() => undefined);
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
    case "answer-unreadable":
      // The provider may have been reached, and nothing says what came of it.
      return { ...unsent("down"), got: null, reached: true };
    default:
      return unsent("form_refused");
  }
}
