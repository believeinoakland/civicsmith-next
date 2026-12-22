// The one way an adapter reaches its tool: only a host the call may reach, only over HTTPS or a socket of its own
// protocol, through the private connection for a tool on the organization's network, and within the time one call has.
// A credential rides in a header, a body or the protocol's own authentication, never in an address. Nothing is logged.

import type { CallRefused, ListErrorCode, Refused } from "../../contract.ts";
import type { Deps, Wire } from "../deps.ts";
import { scannerLimits } from "../limits.ts";
import { sized } from "../store.ts";
import { isFields } from "../wire.ts";
import type { Cleared } from "./check.ts";

/** Every way an adapter ends without an answer. */
export type AdapterRefusal =
  | CallRefused
  | Refused<Exclude<ListErrorCode, CallRefused["code"]> | "rebuild-unsupported" | "list-absent" | "list-stale">;

/** A call that gave no answer: thrown inside an adapter, and answered as its refusal by the route that ran it. */
export class NoAnswer extends Error {
  readonly refusal: AdapterRefusal;
  constructor(refusal: AdapterRefusal) {
    super(refusal.code);
    this.refusal = refusal;
  }
}
export const noAnswer = (code: Exclude<AdapterRefusal["code"], "service-refused">): NoAnswer =>
  new NoAnswer({ ok: false, code });
/** The tool answered `status`, or, with a status of success, something its interface does not state. */
export const serviceRefused = (status: number): NoAnswer =>
  new NoAnswer({ ok: false, code: "service-refused", status });

/** A file to be sent: its size, and its bytes, streamed anew each time they are asked for. */
export interface FileToSend {
  readonly bytes: number;
  stream(): ReadableStream<Uint8Array>;
}

export interface Net {
  /** The work's answer, or the call's end when its time passes first. */
  within<T>(work: Promise<T>): Promise<T>;
  http(url: string, init?: RequestInit): Promise<Response>;
  tcp(port: number, tls: boolean): Promise<Wire>;
  /** Waits before asking again, or ends the call when its time would pass meanwhile. */
  pause(): Promise<void>;
  /** The milliseconds the call has left. */
  left(): number;
}

const POLL_MS = 2_000;

const allows = (allowed: readonly string[], host: string): boolean =>
  allowed.some((a) => (a.startsWith("*.") ? host.endsWith(a.slice(1)) && host.length >= a.length : host === a));

export function netOf(deps: Deps, tool: Cleared): Net {
  const started = deps.now();
  const left = (): number => scannerLimits.toolCallMs - (deps.now() - started);
  const tunneled = tool.entry.reach === "tunnel";
  const cut = new AbortController();
  const over = deps.limit(scannerLimits.toolCallMs).then(() => cut.abort());
  const within = <T>(work: Promise<T>): Promise<T> =>
    Promise.race([
      work,
      over.then((): never => {
        throw noAnswer("time-limit");
      }),
    ]);
  return {
    left,
    within,
    async http(url, init = {}) {
      const to = URL.canParse(url) ? new URL(url) : null;
      if (to === null || to.protocol !== "https:" || to.username !== "" || !allows(tool.hosts, to.hostname)) {
        throw noAnswer("host-not-allowed");
      }
      if (left() <= 0) throw noAnswer("time-limit");
      try {
        // A redirect is not followed: it could carry the file and the credential to a host nobody named.
        const request = new Request(url, { ...init, signal: cut.signal, redirect: "manual" });
        return await within(tunneled ? (deps.tunnel?.fetch(request) as Promise<Response>) : deps.fetch(request));
      } catch {
        throw noAnswer(cut.signal.aborted ? "time-limit" : "service-unreachable");
      }
    },
    async tcp(port, tls) {
      const connect = tunneled ? deps.tunnel?.connect : deps.connect;
      try {
        if (connect === undefined) throw noAnswer("service-unreachable");
        return await connect({ hostname: tool.server.hostname, port }, tls ? { secureTransport: "on" } : {});
      } catch {
        throw noAnswer("service-unreachable");
      }
    },
    async pause() {
      if (left() <= POLL_MS) throw noAnswer("time-limit");
      await deps.wait(POLL_MS);
    },
  };
}

/** Bytes, or a text's UTF-8, in base64. */
export const base64 = (v: string | Uint8Array): string =>
  btoa(Array.from(typeof v === "string" ? new TextEncoder().encode(v) : v, (b) => String.fromCharCode(b)).join(""));

/** The address of the tool's server. */
export const baseOf = ({ server }: Cleared): string =>
  `https://${server.hostname}${server.port === null ? "" : `:${server.port}`}`;

/** The response when the tool accepted the call. */
export async function accepted(response: Response): Promise<Response> {
  if (response.ok) return response;
  await response.body?.cancel().catch(() => {});
  throw serviceRefused(response.status);
}

/** An answer's fields, for an adapter to look into one step at a time. */
export type Json = Readonly<Record<string, unknown>>;

/** The answer's JSON object. */
export async function jsonOf(response: Response): Promise<Json> {
  const { status } = await accepted(response);
  const value: unknown = await response.json().catch(() => null);
  if (!isFields(value)) throw serviceRefused(status);
  return value;
}

/** The value's fields, or none. */
export const fieldsOf = (v: unknown): Json => (isFields(v) ? v : {});
/** The fields under `name`, or none. */
export const under = (v: Json, name: string): Json => fieldsOf(v[name]);
/** The first entry of the list under `name`, or no fields. */
export const firstOf = (v: Json, name: string): Json => {
  const list = v[name];
  return Array.isArray(list) ? fieldsOf(list[0]) : {};
};
/** A text or a number as text, or null. */
export const textOf = (v: unknown): string | null =>
  typeof v === "string" && v !== "" ? v : typeof v === "number" ? String(v) : null;
export const textsOf = (...values: readonly unknown[]): string[] =>
  values.flat().flatMap((v) => (typeof v === "string" && v !== "" ? [v] : []));

/** A body that carries a file, with its headers. */
export interface Sending {
  readonly body: ReadableStream<Uint8Array>;
  readonly headers: Readonly<Record<string, string>>;
}

/** The file alone as a body. */
export const whole = (deps: Deps, file: FileToSend): Sending => ({
  body: sized(deps, file.stream(), file.bytes),
  headers: { "content-type": "application/octet-stream", "content-length": String(file.bytes) },
});

/** The file as a form's part, after `fields`. Its name is always `sample`: a file's own name is never sent. */
// canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
export function form(deps: Deps, fields: Readonly<Record<string, string>>, part: string, file: FileToSend): Sending {
  const boundary = `----file${deps.id()}`;
  const encoder = new TextEncoder();
  const texts = Object.entries(fields).map(
    ([name, value]) => `--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`,
  );
  const disposition = `Content-Disposition: form-data; name="${part}"; filename="sample"`;
  const before = encoder.encode(
    `${texts.join("")}--${boundary}\r\n${disposition}\r\nContent-Type: application/octet-stream\r\n\r\n`,
  );
  const after = encoder.encode(`\r\n--${boundary}--\r\n`);
  const bytes = before.length + file.bytes + after.length;
  const body = file.stream().pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      start: (c) => c.enqueue(before),
      transform: (chunk, c) => c.enqueue(chunk),
      flush: (c) => c.enqueue(after),
    }),
  );
  return {
    body: sized(deps, body, bytes),
    headers: { "content-type": `multipart/form-data; boundary=${boundary}`, "content-length": String(bytes) },
  };
}

export const postForm = (fields: Readonly<Record<string, string>>, headers: Json = {}): RequestInit => ({
  method: "POST",
  headers: { ...(headers as Record<string, string>), "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams(fields).toString(),
});

/** An OAuth 2.0 client's token, its secret in the body, or, where the maker asks it, in the authorization header. */
export async function clientToken(
  net: Net,
  url: string,
  tool: Cleared,
  how: { readonly scope: string } | "basic" | "body",
): Promise<string> {
  const client = { client_id: tool.credential("client_id"), client_secret: tool.credential("client_secret") };
  const grant = { grant_type: "client_credentials" };
  const init =
    how === "basic"
      ? postForm(grant, { authorization: basic(client.client_id, client.client_secret) })
      : postForm({ ...grant, ...client, ...(how === "body" ? {} : how) });
  const token = textOf((await jsonOf(await net.http(url, init))).access_token);
  if (token === null) throw serviceRefused(401);
  return token;
}

/** HTTP basic authentication. */
export const basic = (user: string, password: string): string => `Basic ${base64(`${user}:${password}`)}`;
