// The remote cache Turborepo is given: a server on this machine, for one run, that passes what it asks on to the shared
// cache. Turborepo takes one token for a whole run, and a run outlasts GitHub's; and a cache that is down must cost a
// run nothing but the tests it would have saved.

import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { HASH } from "./artifacts.ts";
import type { Store } from "./stores.ts";

/** After this many failures in a row the shared cache is left alone for the rest of the run. */
const GIVEN_UP_AFTER = 5;

export type Relay = {
  /** Turborepo's own variables, that send it here. */
  readonly env: Readonly<Record<string, string>>;
  readonly counts: { readonly kept: number; readonly failures: number; readonly withheld: number };
  /** Why the shared cache last failed, or null. */
  readonly trouble: () => string | null;
  readonly stop: () => Promise<void>;
};

async function bodyOf(request: IncomingMessage): Promise<Uint8Array<ArrayBuffer>> {
  const pieces: Buffer[] = [];
  for await (const piece of request) pieces.push(piece as Buffer);
  return new Uint8Array(Buffer.concat(pieces));
}

/** Starts the relay. `sound` says, as a pass arrives, whether it may be shared: not where the code changed under it. */
export async function startRelay(store: Store, sound: (hash: string) => boolean): Promise<Relay> {
  const token = randomUUID();
  const counts = { kept: 0, failures: 0, withheld: 0 };
  let inARow = 0;
  let trouble: string | null = null;

  async function attempt<T>(act: () => Promise<T>): Promise<T | null> {
    if (inARow >= GIVEN_UP_AFTER) return null;
    try {
      const answer = await act();
      inARow = 0;
      return answer;
    } catch (error) {
      inARow += 1;
      counts.failures += 1;
      trouble = error instanceof Error ? error.message : String(error);
      return null;
    }
  }

  const server = createServer((request, response) => {
    void (async () => {
      const answer = (status: number, body: unknown = {}) => {
        response.writeHead(status, { "content-type": "application/json" });
        response.end(JSON.stringify(body));
      };
      const body = await bodyOf(request);
      if (request.headers.authorization !== `Bearer ${token}`) return answer(401);
      const name = new URL(request.url ?? "/", "http://relay").pathname.replace("/v8/artifacts/", "");
      if (name === "status") return answer(200, { status: "enabled" });
      if (name === "events") return answer(200);
      if (!HASH.test(name)) return answer(404);
      if (request.method === "PUT") {
        if (!sound(name)) counts.withheld += 1;
        else if ((await attempt(() => store.keep(name, body).then(() => true))) === true) counts.kept += 1;
        return answer(202, { urls: [] });
      }
      const found = await attempt(() => store.read(name));
      if (found === null) return answer(404);
      response.writeHead(200, { "content-length": found.byteLength, "x-artifact-duration": "0" });
      response.end(request.method === "HEAD" ? undefined : found);
    })().catch(() => response.destroy());
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    env: {
      TURBO_API: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
      TURBO_TOKEN: token,
      TURBO_TEAMID: "team_civicsmith",
    },
    counts,
    trouble: () => trouble,
    stop: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}
