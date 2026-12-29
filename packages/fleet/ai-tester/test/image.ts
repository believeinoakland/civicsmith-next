// The container's program as its image holds and runs it. No image is built: the Dockerfile's own lines are carried out
// in a folder of this run's, and what they start is run by this machine's Node, with every request it sends taken to a
// stand-in provider on this machine.

import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { provider } from "./provider.ts";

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

export type Image = {
  readonly address: string;
  readonly program: ChildProcess;
  /** All it wrote to its log. */
  readonly log: () => string;
  readonly stop: () => void;
};

/** `headMs`: how long Node's own `fetch` waits there for an answer's head, in place of its five minutes. */
export async function startImage(ai: ReturnType<typeof provider>, leftMs: number, headMs = 300_000): Promise<Image> {
  const outside = createServer((req, res) => {
    void (async () => {
      let body = "";
      for await (const piece of req) body += piece;
      const headers = Object.fromEntries(Object.entries(req.headers).map(([name, value]) => [name, String(value)]));
      const url = String(req.headers["x-asked"]);
      const init = { method: "POST", headers, body, redirect: "manual", signal: new AbortController().signal } as const;
      const answer = await ai.send(url, init);
      res.writeHead(answer.status);
      res.end(await answer.text());
    })();
  });
  await new Promise<void>((resolve) => outside.listen(0, "127.0.0.1", resolve));
  const root = mkdtempSync(join(tmpdir(), "ai-tester-"));
  const stub = join(root, "outside.mjs");
  const port = (outside.address() as AddressInfo).port;
  writeFileSync(
    stub,
    `const real = globalThis.fetch;
const shared = Symbol.for("undici.globalDispatcher.1");
await real("data:,");
globalThis[shared] = new globalThis[shared].constructor({ headersTimeout: ${headMs} });
globalThis.fetch = (url, init) => url === "data:," ? real(url) : real("http://127.0.0.1:${port}/", { ...init, headers: { ...init.headers, "x-asked": url } });`,
  );
  const [command = "", ...args] = JSON.parse(lines("CMD")[0] ?? "[]") as string[];
  const program = spawn(command, args, {
    cwd: layOut(root),
    env: {
      PATH: process.env.PATH,
      PORT: "0",
      BUILD: "image-7",
      LEFT_MS: String(leftMs),
      NODE_NO_WARNINGS: "1",
      NODE_OPTIONS: `--import=${stub}`,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  program.stderr.on("data", (said) => {
    log += String(said);
  });
  const listening = await new Promise<number>((resolve, reject) => {
    program.stdout.on("data", (said) => {
      log += String(said);
      resolve((JSON.parse(String(said).split("\n")[0] ?? "") as { port: number }).port);
    });
    program.once("exit", (code) => reject(new Error(`the program ended with ${code}: ${log}`)));
  });
  return {
    address: `http://127.0.0.1:${listening}`,
    program,
    log: () => log,
    stop() {
      program.kill("SIGKILL");
      outside.close();
      outside.closeAllConnections();
      rmSync(root, { recursive: true, force: true });
    },
  };
}
