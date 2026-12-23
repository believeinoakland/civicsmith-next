// The container's program as its image holds and runs it, and the Worker's code and the contract's client in front of it.
// No image is built: the Dockerfile's own lines are carried out in a folder of this run's, and what they start is run by
// this machine's Node.

import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { setImmediate as turn } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import type { ArchivePart, ArchiveWorker } from "../contract.ts";
import { archiveWorker } from "../contract.ts";
import { type Deps, handle } from "../src/handler.ts";

const PACKAGES = fileURLToPath(new URL("../../../", import.meta.url));
const DOCKERFILE = readFileSync(new URL("../container/Dockerfile", import.meta.url), "utf8");
const lines = (word: string): string[] =>
  DOCKERFILE.split("\n").flatMap((line) => (line.startsWith(`${word} `) ? [line.slice(word.length + 1)] : []));

/** The image's `/app`, made as the Dockerfile says. */
function layOut(root: string): string {
  const app = join(root, "app");
  mkdirSync(app);
  for (const line of lines("COPY")) {
    const from = line.split(" ");
    const to = from.pop() ?? "";
    for (const path of from)
      cpSync(join(PACKAGES, path), join(app, to.endsWith("/") ? join(to, basename(path)) : to), { recursive: true });
  }
  for (const line of lines("RUN")) execFileSync("sh", ["-c", line], { cwd: app });
  return app;
}

export interface Image {
  readonly address: string;
  /** Where it keeps an archive while it reads it. */
  readonly folder: string;
  /** The archives it holds. */
  readonly held: () => string[];
  readonly program: ChildProcess;
  readonly stop: () => void;
}

/** Runs the image's program on a port of its own choosing, with the time a caller may stand still where one is given. */
export async function startImage(build: string, stalledMs?: number): Promise<Image> {
  const root = mkdtempSync(join(tmpdir(), "archive-worker-"));
  const [command = "", ...args] = JSON.parse(lines("CMD")[0] ?? "[]") as string[];
  const files = join(root, "tmp");
  mkdirSync(files);
  const program = spawn(command, args, {
    cwd: layOut(root),
    env: {
      PATH: process.env.PATH,
      PORT: "0",
      BUILD: build,
      TMPDIR: files,
      NODE_NO_WARNINGS: "1",
      ...(stalledMs === undefined ? {} : { STALLED_MS: String(stalledMs) }),
    },
    stdio: ["ignore", "pipe", "inherit"],
  });
  const port = await new Promise<number>((resolve, reject) => {
    program.stdout.once("data", (said) => resolve((JSON.parse(String(said)) as { port: number }).port));
    program.once("exit", (code) => reject(new Error(`the program ended with ${code}`)));
  });
  return {
    address: `http://127.0.0.1:${port}`,
    folder: files,
    held: () => readdirSync(files),
    program,
    stop() {
      program.kill();
      rmSync(root, { recursive: true, force: true });
    },
  };
}

/** The Worker's way to the image, as the platform's binding to its class is. */
export const readerOf =
  (image: Image): NonNullable<Deps["reader"]> =>
  async (path, body) => {
    // The cases read archives themselves for seconds on end, in which the image closes a connection kept idle. One turn
    // of the loop has that heard, and the request goes by a connection that stands.
    await turn();
    // Node asks for the word when a body is streamed; the Workers runtime does not.
    return fetch(`${image.address}${path}`, { method: "POST", body, duplex: "half" } as unknown as RequestInit);
  };

const sha256 = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex");

/** A file store in memory, of what the Worker's code asks of one, with what puts a file in it. */
export function memoryStore() {
  const held = new Map<string, Uint8Array<ArrayBuffer>>();
  const store = {
    async get(key: string) {
      const bytes = held.get(key);
      return bytes === undefined ? null : { size: bytes.length, body: new Blob([bytes]).stream() };
    },
  } as unknown as R2Bucket;
  return {
    store,
    put(bytes: Uint8Array): { key: string; digest: string } {
      const digest = sha256(bytes);
      held.set(`files/${digest}`, new Uint8Array(bytes));
      return { key: `files/${digest}`, digest };
    },
    /** Puts it in three files, and none under the key of the whole. */
    putInParts(bytes: Uint8Array): { parts: ArchivePart[]; digest: string } {
      const cuts = [0, 1000, 1001, bytes.length];
      const parts = cuts.slice(1).map((end, part) => {
        const piece = new Uint8Array(bytes.subarray(cuts[part], end));
        held.set(`parts/${part}`, piece);
        return { key: `parts/${part}`, size: piece.length };
      });
      return { parts, digest: sha256(bytes) };
    },
  };
}

export const workerOver = (deps: Deps): ArchiveWorker =>
  archiveWorker({ fetch: (url, init) => handle(deps, new Request(url, init)) });
