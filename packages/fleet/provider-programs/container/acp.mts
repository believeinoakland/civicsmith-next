// The Agent Client Protocol, spoken to a program that offers it: JSON-RPC, one message to a line, over the program's
// input and output. The host declares no file system and no terminal, so a program that keeps to the protocol has none;
// one that asks for either, or for leave to use a tool, is refused.

import type { AnswerFailure, Ask } from "../contract.ts";
import { parsed } from "../src/wire.ts";
import { endOf, type Fields, fields, type Heard, list, type Run, together, useApart, useWithin } from "./adapter.mts";
import type { Command, Program } from "./process.mts";

/** The protocol's code for a call that needs a sign-in first. */
const AUTH_REQUIRED = -32000;

export class AcpError extends Error {
  readonly code: number;
  constructor(code: number, message: string) {
    super(message);
    this.code = code;
  }
}

export class Acp {
  readonly program: Program;
  private next = 1;
  private readonly calls = new Map<
    number,
    { readonly resolve: (v: Fields) => void; readonly reject: (e: AcpError) => void }
  >();
  private readonly listeners = new Set<(method: string, params: Fields) => void>();

  constructor(run: Run, command: Omit<Command, "home">) {
    this.program = run.start(command);
    void this.read();
  }

  private async read(): Promise<void> {
    for await (const line of this.program.lines()) {
      const said = fields(parsed(line));
      if (typeof said.method === "string") {
        for (const hear of this.listeners) hear(said.method, fields(said.params));
        if (said.id !== undefined) this.refuse(said.id, said.method);
        continue;
      }
      const call = typeof said.id === "number" ? this.calls.get(said.id) : undefined;
      if (call === undefined) continue;
      this.calls.delete(said.id as number);
      if (said.error === undefined) call.resolve(fields(said.result));
      else {
        const { code, message } = fields(said.error);
        call.reject(new AcpError(typeof code === "number" ? code : 0, String(message)));
      }
    }
    for (const { reject } of this.calls.values()) reject(new AcpError(0, this.program.text));
    this.calls.clear();
  }

  /** Every request of the program's is one to use something: leave is not given, and nothing else is offered. */
  private refuse(id: unknown, method: string): void {
    this.send(
      method === "session/request_permission"
        ? { id, result: { outcome: { outcome: "cancelled" } } }
        : { id, error: { code: -32601, message: "Method not found" } },
    );
  }

  private send(message: object): void {
    this.program.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);
  }

  onMessage(hear: (method: string, params: Fields) => void): void {
    this.listeners.add(hear);
  }

  call(method: string, params: object): Promise<Fields> {
    const id = this.next++;
    return new Promise((resolve, reject) => {
      this.calls.set(id, { resolve, reject });
      this.send({ id, method, params });
    });
  }

  initialize(meta: object = {}): Promise<Fields> {
    return this.call("initialize", {
      protocolVersion: 1,
      clientCapabilities: { fs: { readTextFile: false, writeTextFile: false }, terminal: false, ...meta },
      clientInfo: { name: "host", version: "1" },
    });
  }
}

/** What programs that speak the protocol do each in its own way. */
export interface AcpForm {
  /** Whether the use counts what was cached apart from what went in. */
  readonly cachedApart?: boolean;
  /** Whether a message is the program's own word on how it fares, and no part of the answer. */
  readonly isAside?: (update: Fields) => boolean;
  /** Whether a turn it says ended by itself did. Some say so whatever the provider said. */
  readonly statesEnd?: boolean;
  /** For a program that says a turn ended by itself also when its provider refused it: why it failed, or null where it did
   *  not. It is told whether there was any text. */
  readonly whyFailed?: (program: Program, said: boolean) => Promise<AnswerFailure | null>;
}

/** What an update of a session says of an answer. */
function hears(update: Fields): Heard | null {
  switch (update.sessionUpdate) {
    case "agent_message_chunk": {
      const { type, text } = fields(update.content);
      return type === "text" && typeof text === "string" ? { kind: "text", text } : null;
    }
    case "tool_call":
    case "tool_call_update":
      return { kind: "tool" };
    default:
      return null;
  }
}

/** A text that begins as a command of the program's own does, begun with a sign of no width so that it is not taken for
 *  one: the programs look past spaces and the ends of lines. */
export const plain = (text: string): string => (text.trimStart().startsWith("/") ? `\u200b${text}` : text);

/** An answer over the protocol: a new session, the prompt, and its updates to the end of its turn. */
export async function* byAcp(
  run: Run,
  command: Omit<Command, "home">,
  ask: Ask,
  { cachedApart = false, isAside = () => false, statesEnd = true, whyFailed }: AcpForm = {},
): AsyncGenerator<Heard, void> {
  const acp = new Acp(run, command);
  let asides = "";
  let hasText = false;
  const heard: Heard[] = [];
  let wake: () => void = () => {};
  acp.onMessage((method, params) => {
    const update = fields(params.update);
    const what = method === "session/update" ? hears(update) : null;
    if (what?.kind === "text" && isAside(update)) asides = `${asides}${what.text}\n`.slice(-16_384);
    else if (what !== null) {
      hasText ||= what.kind === "text";
      heard.push(what);
    } else if (/^(?:session\/request_permission|fs\/|terminal\/)/.test(method)) heard.push({ kind: "tool" });
    wake();
  });
  let ended = false;
  const turn = (async (): Promise<readonly Heard[]> => {
    try {
      await acp.initialize();
      const session = await acp.call("session/new", { cwd: `${run.home}/work`, mcpServers: [] });
      const { sessionId } = session;
      if (ask.model !== null) await choose(acp, session, ask.model);
      const said = await acp.call("session/prompt", {
        sessionId,
        prompt: [{ type: "text", text: plain(together(ask)) }],
      });
      const { stopReason } = said;
      const use = fields(said.usage ?? fields(said._meta).usage);
      const { inputTokens, cachedReadTokens, cachedWriteTokens, outputTokens } = use;
      const used =
        inputTokens === undefined
          ? []
          : [
              cachedApart
                ? useApart(inputTokens, cachedReadTokens, cachedWriteTokens, outputTokens)
                : useWithin(inputTokens, cachedReadTokens, outputTokens),
            ];
      if (stopReason === "cancelled") return [...used, endOf(asides)];
      const failed = (await whyFailed?.(acp.program, hasText)) ?? null;
      if (failed !== null) return [...used, { kind: "failed", code: failed }];
      return [...used, { kind: "done", whole: stopReason !== "end_turn" ? false : statesEnd ? true : null }];
    } catch (e) {
      const { code, message } = e as AcpError;
      const end = endOf(message);
      return end.kind === "failed" && end.code === "program-failed" && code === AUTH_REQUIRED
        ? [{ kind: "failed", code: "signed-out" }]
        : [end];
    } finally {
      ended = true;
      wake();
    }
  })();
  for (;;) {
    const what = heard.shift();
    if (what !== undefined) yield what;
    else if (ended) break;
    else
      await new Promise<void>((resolve) => {
        wake = resolve;
      });
  }
  yield* await turn;
}

/** Sets the session's model, by whichever of the protocol's two ways the program offers. */
async function choose(acp: Acp, session: Fields, model: string): Promise<void> {
  const { sessionId } = session;
  const option = list(session.configOptions)
    .map(fields)
    .find((o) => o.category === "model" || o.id === "model");
  try {
    if (option !== undefined) {
      await acp.call("session/set_config_option", { sessionId, configId: option.id, value: model });
    } else {
      await acp.call("session/set_model", { sessionId, modelId: model });
    }
  } catch (e) {
    const { code, message } = e as AcpError;
    throw new AcpError(code, `model ${model} is not available: ${message}`);
  }
}

/** A program's sign-out by the protocol: whether it says it did it. */
export async function byAcpLogout(run: Run, command: Omit<Command, "home">): Promise<boolean> {
  const acp = new Acp(run, command);
  await acp.initialize();
  await acp.call("logout", {});
  return true;
}
