// How the three builds speak: the client to the Worker, and the Worker to the program host in a container. JSON both ways,
// except an answer under way, which is one JSON value to a line.

import type { AnswerEvent, Ask } from "../contract.ts";

/** The client's requests to the Worker. */
export const PATHS = {
  version: "/version",
  open: "/sign-in/open",
  finish: "/sign-in/finish",
  ask: "/ask",
  standing: "/standing",
  update: "/update",
  signOut: "/sign-out",
} as const;

export type Path = (typeof PATHS)[keyof typeof PATHS];

/** The Worker's requests to the program host. */
export const HOST = {
  health: "/health",
  open: "/open",
  finish: "/finish",
  ask: "/ask",
  stop: "/stop",
  signOut: "/sign-out",
} as const;

export const HOST_PORT = 8080;

/** The key a sign-in's state is sealed under, in base64, and what it is bound to. The host holds them for one request. */
export interface Sealing {
  readonly key: string;
  readonly bound: string;
}

/** What the host says of its image: the program it holds and the version found by asking the program itself. */
export interface HostHealth {
  readonly ok: true;
  readonly program: string;
  readonly version: string | null;
}

export type HostOpened =
  | { readonly ok: true; readonly page: string; readonly codeToType: string | null }
  | { readonly ok: false; readonly code: "no-sign-in-page" };

export type HostFinished =
  | { readonly ok: true; readonly sealed: string }
  | { readonly ok: false; readonly code: "sign-in-waiting" | "sign-in-refused" | "sign-in-lapsed" };

export interface HostAsk extends Sealing {
  readonly sealed: string;
  readonly ask: Ask;
  readonly answerMs: number;
  readonly silenceMs: number;
}

/** A line of the host's answer: an event for the caller, or the state sealed anew, which goes no further than the
 *  Worker. */
export type HostLine = AnswerEvent | { readonly kind: "sealed"; readonly sealed: string };

/** Whether a value read from outside is an object whose fields may be looked at. */
export const isFields = (v: unknown): v is Readonly<Record<string, unknown>> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** The whole lines of a stream of bytes, each parsed; a line that is not JSON is given as `undefined`. A body that breaks
 *  off throws, and an unended last line is not given: it was cut. */
export async function* jsonLines(body: {
  getReader(): {
    read(): Promise<{ readonly done: boolean; readonly value?: Uint8Array | undefined }>;
    cancel(): Promise<void>;
  };
}): AsyncGenerator<unknown, void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let rest = "";
  let ended = false;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        ended = true;
        return;
      }
      rest += decoder.decode(value, { stream: true });
      const lines = rest.split("\n");
      rest = lines.pop() ?? "";
      for (const line of lines) if (line.trim() !== "") yield parsed(line);
    }
  } finally {
    if (!ended) await reader.cancel().catch(() => {});
  }
}

/** A text as the JSON it holds, or `undefined`. */
export function parsed(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
