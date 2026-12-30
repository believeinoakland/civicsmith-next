// The image's program: a small HTTP server that is handed one test, runs it, and says how far it is. It is given no
// key, holds the test in memory alone, and writes nothing to disk or to its log but codes.

import { randomBytes } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";
import { isSealKey, readAsked, serviceOf } from "../src/asked.ts";
import { ANSWERED_BY, type Given, isFields, isText, PATHS, type Said, STATE, TESTER } from "../src/wire.ts";
import { type Running, runTest } from "./run.ts";

/** How long after the platform's signal it stops the container, less the time to have the results fetched. */
const LEFT_MS = 12 * 60_000;
const ASKED_MOST_BYTES = 1024 * 1024;

/** What has a call wait for as long as its own limit lets it. Node's `fetch` gives an answer up by itself where five
 *  minutes bring no head of it, or nothing more, as may be while an AI thinks and nothing is streamed. Node offers no way
 *  to say otherwise but a dispatcher of the kind it uses, which it makes with its first request and keeps here. */
async function patience(): Promise<Pick<RequestInit, "dispatcher">> {
  await fetch("data:,");
  const own = (globalThis as { readonly [name: symbol]: object | undefined })[Symbol.for("undici.globalDispatcher.1")];
  type Kind = new (options: object) => NonNullable<RequestInit["dispatcher"]>;
  return own === undefined ? {} : { dispatcher: new (own.constructor as Kind)({ headersTimeout: 0, bodyTimeout: 0 }) };
}
const patient = await patience();

const interrupted = new AbortController();
let test: (Running & { readonly id: string }) | null = null;

function start({ asked, service, sealTo }: Given): void {
  const running = runTest(
    { asked, service, sealTo },
    {
      send: (url, init) => fetch(url, { ...init, ...patient }),
      now: () => Date.now(),
      pause: (ms, signal) => sleep(ms, undefined, { signal }).catch(() => {}),
      limit: (ms) => AbortSignal.timeout(ms),
      random: (bytes) => randomBytes(bytes),
      image: process.env.BUILD || null,
      interrupted: interrupted.signal,
      broke: (failure) => console.error(JSON.stringify({ code: "test-failed", error: (failure as Error)?.name })),
    },
  );
  test = { id: asked.test, ...running };
}

async function givenIn(req: IncomingMessage): Promise<Given | null> {
  const pieces: Buffer[] = [];
  let size = 0;
  for await (const piece of req as AsyncIterable<Buffer>) {
    size += piece.length;
    if (size > ASKED_MOST_BYTES) return null;
    pieces.push(piece);
  }
  let given: unknown;
  try {
    given = JSON.parse(Buffer.concat(pieces).toString("utf8"));
  } catch {
    return null;
  }
  if (!isFields(given)) return null;
  const read = readAsked(given.asked);
  if (!read.ok) return null;
  const service = isText(given.service) ? serviceOf(given.service) : null;
  const sealTo = isText(given.sealTo) && isSealKey(given.sealTo) ? given.sealTo : null;
  return { asked: read.asked, service, sealTo };
}

function answer(res: ServerResponse, status: number, body: object, headers: Record<string, string> = {}): void {
  res.writeHead(status, { "content-type": "application/json", [ANSWERED_BY]: TESTER, ...headers });
  res.end(JSON.stringify(body));
}

const server = createServer((req, res) => {
  void (async () => {
    if (req.method === "POST" && req.url === PATHS.start) {
      const given = await givenIn(req);
      if (given === null) return answer(res, 400, { ok: false });
      if (test !== null && test.id !== given.asked.test) return answer(res, 409, { ok: false });
      if (test === null) start(given);
      return answer(res, 200, { ok: true });
    }
    if (req.url !== PATHS.read && req.url !== PATHS.stop) return answer(res, 404, { ok: false });
    const said: Said = test === null ? { state: "none" } : await (req.url === PATHS.stop ? test.stop() : test.said());
    return answer(res, 200, said, { [STATE]: said.state });
  })().catch(() => res.destroy());
});
server.listen(Number(process.env.PORT), () => {
  console.log(JSON.stringify({ code: "listening", port: (server.address() as AddressInfo).port }));
});

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// The platform gives this signal a quarter of an hour before it stops the container. A test goes on for as much of that as
// leaves time for what it found to be fetched, since it cannot be taken up again. The program stays until
// then: once its last word was fetched, the Worker ends the container.
process.on("SIGTERM", () => {
  if (test === null) process.exit(0);
  setTimeout(() => interrupted.abort(), Number(process.env.LEFT_MS) || LEFT_MS);
});
