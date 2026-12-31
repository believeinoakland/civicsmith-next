// What stands in for the helpers that need a container. The archive reader and the drawer of safe views are the
// product's own code, run by this machine's Node and its own LibreOffice and poppler, over the copy's file store; only
// their containers' walls are missing. Made up are the browser (`browser-worker.ts`) and the virus scanner, which calls a
// file infected that holds the mark below, and every other clean.
import { type ChildProcess, spawn } from "node:child_process";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { fileURLToPath } from "node:url";
import { buildWorker } from "../../../dist/bundler/contract.ts";
import { handle as archive } from "../../../fleet/archive-worker/src/handler.ts";
import { start as startRenderer } from "../../../fleet/file-scanner/container/renderer.mts";
import { handle as scanner } from "../../../fleet/file-scanner/src/handler.ts";
import type { Service, Store } from "./serve.ts";

/** A file that holds these words is called infected. */
export const INFECTED = "CIVICSMITH-WALK-CALL-THIS-INFECTED";
const BUILD = "here";
const READER = fileURLToPath(new URL("../../../fleet/archive-worker/container/reader.ts", import.meta.url));

type Target = { readonly digest: string; readonly objects: readonly { readonly key: string }[] };

const signatures = () => ({ main: 62, daily: 27000, bytecode: 335, published: new Date().toISOString() });

async function scan(store: Store, targets: readonly Target[]): Promise<Response> {
  const verdicts = await Promise.all(
    targets.map(async ({ digest, objects }) => {
      const parts = await Promise.all(objects.map(async ({ key }) => (await store.get(key))?.arrayBuffer()));
      const held = Buffer.concat(parts.map((part) => Buffer.from(part ?? new ArrayBuffer(0))));
      return {
        ...(held.includes(INFECTED) ? { result: "found", findings: ["Walk.Made-Up.Malware"] } : { result: "clean" }),
        digest,
        tool: "clamav",
        engine: "clamav",
        engineFamily: ["clamav"],
        engineVersion: "1.4.2",
        signatures: signatures(),
        definitionsAt: null,
        scannedAt: new Date().toISOString(),
        latencyMs: 40,
        reference: null,
      };
    }),
  );
  return Response.json({ ok: true, verdicts });
}

/** Has the archive reader's program listen, and answers where. */
function reading(): Promise<{ readonly child: ChildProcess; readonly at: string }> {
  const child = spawn(process.execPath, ["--no-warnings", READER], {
    env: { ...process.env, PORT: "0", BUILD },
    stdio: ["ignore", "pipe", "inherit"],
  });
  // However this program ends, the reader ends with it. It keeps nothing, and by a gentler word than this it would wait
  // for connections that may never end.
  process.once("exit", () => child.kill("SIGKILL"));
  return new Promise((resolve, reject) => {
    child.once("exit", () => reject(new Error("the archive reader ended as it started")));
    child.stdout?.once("data", (line: Buffer) =>
      resolve({ child, at: `http://127.0.0.1:${(JSON.parse(String(line)) as { port: number }).port}` }),
    );
  });
}

/** Starts the stand-ins. `store` gives the copy's file store, which is there once the copy is. */
export async function helpers(store: () => Store) {
  const browser = await buildWorker(fileURLToPath(new URL("./browser-worker.ts", import.meta.url)), []);
  if (!browser.ok) throw new Error(JSON.stringify(browser));
  const reader = await reading();
  const renderer: Server = await startRenderer(0, "127.0.0.1");
  const drawnAt = `http://127.0.0.1:${(renderer.address() as AddressInfo).port}`;
  const ask =
    (at: string) =>
    (path: string, init: { method?: string; body?: ReadableStream<Uint8Array> } = {}) =>
      fetch(`${at}${path}`, { ...init, ...(init.body !== undefined && { duplex: "half" }) } as RequestInit);

  const instead: Readonly<Record<"file-scanner" | "archive-worker" | "browser", Service | string>> = {
    browser: new TextDecoder().decode(browser.value.script),
    "file-scanner": async (request) => {
      const { pathname } = new URL(request.url);
      if (pathname === "/scan") return scan(store(), ((await request.json()) as { targets: Target[] }).targets);
      if (pathname === "/mirror") return Response.json({ ok: true });
      const none = () => Promise.reject(new Error("no such container here"));
      const answer = await scanner(
        {
          catalog: { readOn: "2026-12-31", offered: [], refused: [], held: [] },
          store: store() as never,
          scanner: none,
          updater: none,
          renderer: ask(drawnAt),
          fetch: none,
          connect: none,
          tunnel: null,
          now: Date.now,
          wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
          limit: (ms) => new Promise((resolve) => setTimeout(resolve, ms).unref()),
          id: () => crypto.randomUUID(),
          build: BUILD,
          later: (work) => void work.catch(() => {}),
        },
        request,
      );
      if (pathname !== "/version") return answer;
      const at = new Date().toISOString();
      const mirror = { versions: signatures(), mirroredAt: at, lastAttempt: at, lastError: null };
      const said = (await answer.json()) as object;
      return Response.json({ ...said, signatures: { ...mirror, running: null, requestedAt: null } });
    },
    "archive-worker": (request) =>
      archive(
        {
          store: store() as never,
          reader: (path, body) => ask(reader.at)(path, { method: "POST", body }),
          build: BUILD,
        },
        request,
      ),
  };
  return {
    instead,
    stop: () => {
      reader.child.removeAllListeners("exit");
      reader.child.kill("SIGKILL");
      renderer.close();
      renderer.closeAllConnections();
    },
  };
}
