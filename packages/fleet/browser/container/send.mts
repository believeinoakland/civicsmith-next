// A plain request, with no browser: sent as given, and answered with what came back.

import { request as httpRequest, type IncomingMessage } from "node:http";
import { request as httpsRequest } from "node:https";
import { pipeline, Readable, Transform } from "node:stream";
import { connect as secure } from "node:tls";
import { createBrotliDecompress, createGunzip, createInflate, createZstdDecompress } from "node:zlib";
import type { Header } from "../contract.ts";
import type { SendAnswered, SendAsked, SendRefused } from "../src/wire.ts";
import type { Given } from "./given.mts";
import { type Network, reach } from "./reach.mts";

const UNPACK: { readonly [coding: string]: () => NodeJS.ReadWriteStream } = {
  gzip: createGunzip,
  "x-gzip": createGunzip,
  deflate: createInflate,
  br: createBrotliDecompress,
  zstd: createZstdDecompress,
};
const TAKEN = "gzip, deflate, br, zstd";

/** The headers of an answer as they came, names in lower case. */
export const headersOf = (raw: readonly string[]): readonly Header[] =>
  raw.flatMap((name, i) => (i % 2 === 0 ? [{ name: name.toLowerCase(), value: raw[i + 1] ?? "" }] : []));

/** The body with what the transfer packed it in undone. One that breaks off gives an error, packed or not; one of no
 *  bytes at all is empty, though the source names a packing that no empty body has. */
function unpacked(answer: IncomingMessage): Readable {
  const codings = (answer.headers["content-encoding"] ?? "").toLowerCase().split(",").reverse();
  const unpacks = codings.map((coding) => UNPACK[coding.trim()]);
  const known = unpacks.slice(0, unpacks.includes(undefined) ? unpacks.indexOf(undefined) : unpacks.length);
  if (known.length === 0) return answer;
  let some = false;
  const seen = new Transform({
    transform(chunk, _, done) {
      some = true;
      done(null, chunk);
    },
  });
  const steps = [answer, seen, ...known.map((unpack) => (unpack as () => NodeJS.ReadWriteStream)())];
  const body = pipeline(steps, () => {}) as unknown as Readable;
  body.on("error", () => {});
  return Readable.from(
    (async function* () {
      try {
        yield* body;
      } catch (why) {
        if (some || !answer.complete) throw why;
      }
    })(),
  );
}

export type Certified = { readonly ca?: string };

/** Sends the request, following no redirect. The answer's body is read by whoever takes it, and destroying it ends the
 *  connection. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export async function sendPlain(
  network: Network,
  asked: SendAsked["request"],
  body: Uint8Array | null,
  given: Given,
  trust: Certified = {},
): Promise<SendRefused | { readonly said: SendAnswered; readonly body: Readable }> {
  const address = new URL(asked.address);
  const isSecure = address.protocol === "https:";
  const at = new Date(given.now()).toISOString();
  const left = new AbortController();
  const inTime = given.after(asked.answerWithinMs, () => left.abort());
  const late = new Promise<"late">((resolve) => left.signal.addEventListener("abort", () => resolve("late")));
  const reached = reach(network, given, address.hostname, Number(address.port) || (isSecure ? 443 : 80));
  const socket = await Promise.race([reached, late]);
  if (socket === "late") {
    void reached.then((made) => typeof made === "string" || made.destroy());
    // The time ran out before any connection was made.
    return { ok: false, code: "unreachable" };
  }
  if (typeof socket === "string") {
    inTime();
    return { ok: false, code: socket };
  }
  const servername = address.hostname.replace(/^\[|\]$/g, "");
  const wire = isSecure
    ? secure({ socket, ...(/^[\d.]+$|:/.test(servername) ? {} : { servername }), ...trust })
    : socket;
  const request = (isSecure ? httpsRequest : httpRequest)({
    method: asked.method,
    host: address.hostname,
    port: address.port,
    path: address.pathname + address.search,
    createConnection: () => wire,
    // A header may be longer than Node would take by itself.
    maxHeaderSize: 256 * 1024,
  });
  for (const { name, value } of asked.headers) request.appendHeader(name, value);
  // Left to itself, Node would name the port, which no browser does of the usual one.
  if (!asked.headers.some(({ name }) => name === "host")) request.setHeader("host", address.host);
  if (!request.hasHeader("connection")) request.setHeader("connection", "keep-alive");
  if (!request.hasHeader("accept-encoding")) request.setHeader("accept-encoding", TAKEN);
  if (body !== null) request.setHeader("content-length", body.length);
  const answered = new Promise<IncomingMessage | "failed">((resolve) => {
    request.once("response", resolve);
    request.on("error", () => resolve("failed"));
    // A switch to another protocol was not asked for, so it is no answer.
    request.once("upgrade", () => resolve("failed"));
  });
  request.end(body ?? undefined);
  const answer = await Promise.race([answered, late]);
  inTime();
  if (typeof answer === "string") {
    request.destroy();
    wire.destroy();
    return { ok: false, code: answer === "late" ? "no-answer" : "unreachable" };
  }
  const has =
    asked.method === "GET" || asked.method === "POST" ? ![204, 205, 304].includes(answer.statusCode ?? 0) : false;
  const read = has ? unpacked(answer) : answer;
  // A body may fail before anyone reads it, and is told of as broken off once they do.
  read.on("error", () => {});
  read.once("close", () => wire.destroy());
  return {
    said: { ok: true, status: answer.statusCode ?? 0, headers: headersOf(answer.rawHeaders), body: has, at },
    body: read,
  };
}
