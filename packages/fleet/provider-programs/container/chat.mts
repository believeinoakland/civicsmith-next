// An answer from a program that serves models on a port of its own container, in the form most model servers share: the
// program adds the member's sign-in to what it sends on, and the host never has it.

import { createServer } from "node:net";
import type { Ask } from "../contract.ts";
import { isFields, parsed } from "../src/wire.ts";
import { type Fields, fields, type Heard, list, type Run, reasonOf, useWithin } from "./adapter.mts";
import type { Command } from "./process.mts";

const UP_MS = 60_000;

/** A port nothing listens on now. */
export function freePort(): Promise<number> {
  const server = createServer();
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() => resolve(typeof address === "object" && address !== null ? address.port : 0));
    });
  });
}

/** Starts a program that serves on the port it is given, and gives its address once it answers at `path`; null when it
 *  never does. */
export async function serving(
  run: Run,
  command: (port: number) => Omit<Command, "home">,
  path = "",
): Promise<string | null> {
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const program = run.start(command(port)).listen();
  let ended = false;
  void program.exited.then(() => {
    ended = true;
  });
  for (const over = Date.now() + UP_MS; Date.now() < over && !ended; ) {
    try {
      await (await fetch(base + path)).body?.cancel();
      return base;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  return null;
}

/** One request to a serving program, and its JSON; `status` 0 when it gave none. */
export async function asking(
  url: string,
  init: { readonly method: string; readonly headers?: Readonly<Record<string, string>>; readonly body?: object },
): Promise<{ readonly status: number; readonly said: Fields }> {
  try {
    const response = await fetch(url, {
      method: init.method,
      headers: { ...init.headers, "content-type": "application/json" },
      ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
    });
    return { status: response.status, said: fields(parsed(await response.text())) };
  } catch {
    return { status: 0, said: {} };
  }
}

export async function* byChat(base: string, ask: Ask): AsyncGenerator<Heard, void> {
  const response = await fetch(`${base}/v1/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer none" },
    body: JSON.stringify({
      model: ask.model,
      stream: true,
      stream_options: { include_usage: true },
      messages: [
        ...(ask.instructions === "" ? [] : [{ role: "system", content: ask.instructions }]),
        { role: "user", content: ask.prompt },
      ],
    }),
  }).catch(() => null);
  if (response === null || response.body === null) {
    yield { kind: "failed", code: "program-failed" };
    return;
  }
  if (response.status !== 200) {
    yield { kind: "failed", code: reasonOf(`${response.status} ${await response.text()}`) };
    return;
  }
  const decoder = new TextDecoder();
  let rest = "";
  let finish: unknown = null;
  for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
    rest += decoder.decode(chunk, { stream: true });
    const lines = rest.split("\n");
    rest = lines.pop() ?? "";
    for (const line of lines) {
      const said = line.startsWith("data:") ? parsed(line.slice(5)) : undefined;
      if (!isFields(said)) continue;
      if (said.error !== undefined) {
        yield { kind: "failed", code: reasonOf(JSON.stringify(said.error)) };
        return;
      }
      const choice = fields(list(said.choices)[0]);
      const { content, tool_calls } = fields(choice.delta);
      if (list(tool_calls).length > 0) yield { kind: "tool" };
      if (typeof content === "string" && content !== "") yield { kind: "text", text: content };
      if (typeof choice.finish_reason === "string") finish = choice.finish_reason;
      if (isFields(said.usage)) {
        const { prompt_tokens, completion_tokens, prompt_tokens_details } = said.usage;
        yield useWithin(prompt_tokens, fields(prompt_tokens_details).cached_tokens, completion_tokens);
      }
    }
  }
  yield finish === null ? { kind: "failed", code: "program-failed" } : { kind: "done", whole: finish === "stop" };
}
