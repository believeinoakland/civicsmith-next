// How the three builds speak: the client to the keyholder, and the keyholder to the program host in a container. JSON
// both ways, except an answer under way, which is one JSON value to a line.

import type { AnswerEvent, AnswerFailure, AnswerUse, Ask } from "../contract.ts";

/** The host the client names in every request, by which the keyholder's door tells them from those of its own client. */
export const PROGRAMS_HOST = "provider-programs";

/** The client's requests to the keyholder. */
export const PATHS = {
  version: "/version",
  open: "/sign-in/open",
  openKey: "/sign-in/open-key",
  finish: "/sign-in/finish",
  ask: "/ask",
  standing: "/standing",
  update: "/update",
  signOut: "/sign-out",
  forget: "/forget",
} as const;

export type Path = (typeof PATHS)[keyof typeof PATHS];

/** The keyholder's requests to the program host. */
export const HOST = {
  health: "/health",
  open: "/open",
  /** Readies the program to be given a key, in place of a sign-in. */
  openKey: "/open-key",
  finish: "/finish",
  ask: "/ask",
  /** Ends the answer under way, if any, once what the program renewed is with the keyholder. */
  stop: "/stop",
  signOut: "/sign-out",
} as const;

export const HOST_PORT = 8080;
/** The header by which a request to the program host shows that it is the keyholder's. */
export const HOST_KEY_HEADER = "x-host-key";

/** What the keyholder names a sign-in by: 16 bytes in base64url. */
export const SIGN_IN = /^[\w-]{22}$/;

/** What opens a sign-in's files at the keyholder's door, as `SignInKept` of the contract has it. The host holds it for
 *  one request. */
export interface HostRef {
  readonly signIn: string;
  readonly member: string;
  readonly holder: string;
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

/** The host is ready to have a key brought. */
export interface HostKeyOpened {
  readonly ok: true;
}

export type HostFinished =
  | { readonly ok: true }
  | { readonly ok: false; readonly code: "sign-in-waiting" | "sign-in-refused" | "sign-in-lapsed" };

export interface HostStopped {
  readonly ok: true;
}

export interface HostAsk extends HostRef {
  readonly ask: Ask;
  readonly answerMs: number;
  readonly silenceMs: number;
}

/** Whether a value read from outside is an object whose fields may be looked at. */
export const isFields = (v: unknown): v is Readonly<Record<string, unknown>> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

export const isText = (v: unknown): v is string => typeof v === "string";
export const textOrNull = (v: unknown): v is string | null => v === null || isText(v);
const isCount = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;

/** Every failure of an answer; one added to the contract fails to compile here until it is known. */
const FAILURES: Readonly<Record<AnswerFailure, true>> = {
  "signed-out": true,
  "plan-limit": true,
  "model-refused": true,
  "tool-tried": true,
  "time-limit": true,
  "program-failed": true,
  "cut-off": true,
};

const isUse = (v: unknown): v is AnswerUse =>
  isFields(v) && isCount(v.input) && isCount(v.output) && (v.cached === null || isCount(v.cached));

/** A value read as an event of an answer; null when it is none this build knows. */
export function eventOf(v: unknown): AnswerEvent | null {
  if (!isFields(v)) return null;
  const { kind, text, whole, code } = v;
  const use = v.use === null || isUse(v.use) ? v.use : undefined;
  if (kind === "text" && isText(text)) return { kind, text };
  if (use === undefined) return null;
  if (kind === "done" && (whole === null || typeof whole === "boolean")) return { kind, whole, use };
  if (kind === "failed" && isText(code) && Object.hasOwn(FAILURES, code)) {
    return { kind, code: code as AnswerFailure, use };
  }
  return null;
}

/** What the container's host says, each read as the shape it should have; null when it has another. */
export const read = {
  line: eventOf,
  health: (v: unknown): HostHealth | null =>
    isFields(v) && v.ok === true && isText(v.program) && textOrNull(v.version)
      ? { ok: true, program: v.program, version: v.version }
      : null,
  opened(v: unknown): HostOpened | null {
    if (!isFields(v)) return null;
    const { ok, page, codeToType, code } = v;
    if (ok === true && isText(page) && page.startsWith("https://") && textOrNull(codeToType)) {
      return { ok, page, codeToType };
    }
    return ok === false && code === "no-sign-in-page" ? { ok, code } : null;
  },
  keyOpened: (v: unknown): HostKeyOpened | null => (isFields(v) && v.ok === true ? { ok: true } : null),
  finished(v: unknown): HostFinished | null {
    if (!isFields(v)) return null;
    const { ok, code } = v;
    if (ok === true) return { ok };
    return ok === false && (code === "sign-in-waiting" || code === "sign-in-refused" || code === "sign-in-lapsed")
      ? { ok, code }
      : null;
  },
  stopped: (v: unknown): HostStopped | null => (isFields(v) && v.ok === true ? { ok: true } : null),
  signedOut: (v: unknown): { readonly ok: boolean } | null =>
    isFields(v) && typeof v.ok === "boolean" ? { ok: v.ok } : null,
} as const;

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
