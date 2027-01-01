// What stands in for the helpers that need a container. The archive reader and the drawer of safe views are the
// product's own code, run by this machine's Node and its own LibreOffice and poppler, over the copy's file store; only
// their containers' walls are missing. The virus scanner's own side is the product's too, with its limits, its checks of
// each file and its list of outside tools; made up is what its container answers: ClamAV, which calls a file infected
// that holds the mark below and every other clean, and its updater, which finds nothing new. The browser is made up
// (`browser-worker.ts`).
import { type ChildProcess, spawn } from "node:child_process";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { fileURLToPath } from "node:url";
import { buildWorker } from "../../../dist/bundler/contract.ts";
import { handle as archive } from "../../../fleet/archive-worker/src/handler.ts";
import { start as startRenderer } from "../../../fleet/file-scanner/container/renderer.mts";
import { handle as scanner } from "../../../fleet/file-scanner/src/handler.ts";
import { CURRENT, type CurrentSet } from "../../../fleet/file-scanner/src/mirror.ts";
import { catalog } from "../../../fleet/file-scanner/src/tools/catalog.ts";
import type { Service, Store } from "./serve.ts";

/** A file that holds these words is called infected. */
export const INFECTED = "CIVICSMITH-WALK-CALL-THIS-INFECTED";
const BUILD = "here";
const READER = fileURLToPath(new URL("../../../fleet/archive-worker/container/reader.ts", import.meta.url));

type Sent = { readonly method: string; readonly body?: ReadableStream<Uint8Array> };
const SET = "here";
const said = (body: object = {}): Response => Response.json({ ok: true, ...body });

/** The signatures, as a mirror run a moment ago would have left them. */
const signatures = (): CurrentSet => {
  const now = new Date().toISOString();
  const file = (name: string, version: string) =>
    ({ key: `clamav/sets/${SET}/${name}`, version, buildTime: now }) as const;
  return {
    set: SET,
    files: {
      "main.cvd": file("main.cvd", "62"),
      "daily.cvd": file("daily.cvd", "27000"),
      "bytecode.cvd": file("bytecode.cvd", "335"),
    },
    published: now,
    mirroredAt: now,
  };
};

/** The container that scans, as the scanner's own code asks it (`container/wire.mts`). */
function clamav() {
  const jobs = new Map<string, Map<string, boolean>>();
  const engineVersion = "1.4.2";
  return async (path: string, { method, body }: Sent = { method: "GET" }): Promise<Response> => {
    const [, kind = "", job = "", what = ""] = (path.split("?")[0] ?? "").split("/");
    if (kind === "sigs") return said({ set: SET, engineVersion });
    if (kind !== "job") return Response.json({ ok: false });
    const files = jobs.get(job) ?? new Map<string, boolean>();
    if (method === "PUT") {
      const pieces: Uint8Array[] = [];
      for await (const piece of (body ?? []) as AsyncIterable<Uint8Array>) pieces.push(piece);
      files.set(what, Buffer.concat(pieces).includes(INFECTED));
      jobs.set(job, files);
    } else if (method === "DELETE" && what !== "") files.delete(what);
    else jobs.delete(job);
    if (method !== "POST") return said();
    const results = [...files].map(([name, isInfected]) => [
      name,
      isInfected ? { result: "found", findings: ["Walk.Made-Up.Malware"] } : { result: "clean" },
    ]);
    return said({ engineVersion, results: Object.fromEntries(results) });
  };
}
/** The container that fetches signatures: what the copy has is the newest there is. */
const updater = async (path: string, { method }: Sent = { method: "GET" }): Promise<Response> =>
  method === "POST" && path.startsWith("/update/")
    ? said({ files: Object.keys(signatures().files), changed: [] })
    : said();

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

/** Starts the stand-ins. `store` gives the copy's file store, which is there once the copy is; `outside` answers what
 *  leaves. */
export async function helpers(store: () => Store, outside: Service) {
  const browser = await buildWorker(fileURLToPath(new URL("./browser-worker.ts", import.meta.url)), []);
  if (!browser.ok) throw new Error(JSON.stringify(browser));
  const reader = await reading();
  const renderer: Server = await startRenderer(0, "127.0.0.1");
  const drawnAt = `http://127.0.0.1:${(renderer.address() as AddressInfo).port}`;
  const ask =
    (at: string) =>
    (path: string, init: { method?: string; body?: ReadableStream<Uint8Array> } = {}) =>
      fetch(`${at}${path}`, { ...init, ...(init.body !== undefined && { duplex: "half" }) } as RequestInit);

  const engine = clamav();
  /** The mirrored signatures, put in the scanner's own folder of the store before it is first asked. */
  let signed: Promise<unknown> | null = null;
  const scanning = (): Parameters<typeof scanner>[0] => ({
    catalog,
    store: store() as never,
    scanner: engine,
    updater,
    renderer: ask(drawnAt),
    fetch: async (request) => outside(request),
    connect: () => Promise.reject(new Error("nothing here is on a network of the team's own")),
    tunnel: null,
    now: Date.now,
    wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    limit: (ms) => new Promise((resolve) => setTimeout(resolve, ms).unref()),
    id: () => crypto.randomUUID(),
    build: BUILD,
    later: (work) => void work.catch(() => {}),
  });

  const instead: Readonly<Record<"file-scanner" | "archive-worker" | "browser", Service | string>> = {
    browser: new TextDecoder().decode(browser.value.script),
    "file-scanner": async (request) => {
      signed ??= store().put(CURRENT, JSON.stringify(signatures()));
      await signed;
      return scanner(scanning(), request);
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
