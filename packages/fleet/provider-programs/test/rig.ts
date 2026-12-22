// The program host, over HTTP as its container serves it, with commands that stand for the providers' programs.

import { chmod, copyFile, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Adapter } from "../container/adapter.mts";
import { adapters } from "../container/adapters.mts";
import { createHost } from "../container/host.mts";
import type { Runs } from "../container/process.mts";
import { programCatalog } from "../contract.ts";
import { type StandInDoor, standInDoor } from "./door.ts";

const COMMANDS = [
  "copilot",
  "grok",
  "vibe",
  "vibe-acp",
  "hermes",
  "mmx",
  "claude",
  "qwen",
  "codebuddy",
  "ollama",
  "amp",
  "devin",
  "tabnine",
  "kilo",
  "gemini",
  "agy",
  "muse",
  "codex",
  "zcode",
];

export interface Called {
  readonly name: string;
  readonly args: readonly string[];
  readonly env: readonly string[];
  readonly uid?: number;
  readonly text?: string;
  readonly token?: string | null;
}

export interface Rig {
  readonly url: string;
  /** The keyholder's door, as the host finds it. */
  readonly door: StandInDoor;
  /** What the member does on the provider's page. */
  approve(): Promise<void>;
  refuse(): Promise<void>;
  /** Lets a stand-in that was asked to be slow go on. */
  go(): Promise<void>;
  /** How the stand-ins were called to answer or to sign out. */
  calls(): Promise<readonly Called[]>;
  /** The processes of the stand-ins that have not ended. */
  running(): Promise<readonly number[]>;
  /** The home folders there are now. */
  homes(): Promise<readonly string[]>;
  close(): Promise<void>;
}

/** Waits for what has no other sign, for as long as the test runner allows a test. */
export async function until(is: () => Promise<boolean>): Promise<void> {
  while (!(await is())) await new Promise((resolve) => setTimeout(resolve, 20));
}

export async function rig(program: string, change: Partial<Adapter> = {}, user: Runs["user"] = null): Promise<Rig> {
  const root = await mkdtemp(join(tmpdir(), "programs-"));
  const [bin, signals, homes] = [join(root, "bin"), join(root, "signals"), join(root, "homes")];
  for (const folder of [bin, signals, homes]) await mkdir(folder);
  const from = (path: string): string => fileURLToPath(new URL(path, import.meta.url));
  // Copied, so that another user may read it.
  const standIn = join(root, "stand-in.mjs");
  await copyFile(from("./programs/stand-in.mjs"), standIn);
  if (user !== null)
    for (const [folder, mode] of [
      [root, 0o755],
      [homes, 0o711],
      [signals, 0o777],
    ] as const)
      await chmod(folder, mode);
  for (const name of COMMANDS) {
    const file = join(bin, name);
    await writeFile(file, `#!/bin/sh\nexec '${process.execPath}' '${standIn}' ${name} '${signals}' "$@"\n`);
    await chmod(file, 0o755);
  }
  // Cursor's command is ours, over its library: the one is the image's own here, and the other stands in.
  const library = join(root, "app/node_modules/@cursor/sdk");
  await mkdir(join(library, "dist"), { recursive: true });
  const version = programCatalog.find((p) => p.program === "cursor")?.version;
  await writeFile(
    join(library, "package.json"),
    JSON.stringify({ version, type: "module", exports: "./dist/index.mjs" }),
  );
  await copyFile(from("./programs/cursor-sdk.mjs"), join(library, "dist/index.mjs"));
  await copyFile(from("../container/cursor-agent.mts"), join(root, "app/cursor-agent.mts"));
  await writeFile(
    join(bin, "cursor-agent"),
    `#!/bin/sh\nexec '${process.execPath}' '${root}/app/cursor-agent.mts' "$@"\n`,
  );
  await chmod(join(bin, "cursor-agent"), 0o755);
  const adapter = adapters[program];
  if (adapter === undefined) throw new Error(`no adapter for ${program}`);
  const door = await standInDoor();
  const server = createHost({
    program,
    adapter: { ...adapter, ...change },
    runs: { bin, user, ca: null },
    homes,
    door: door.door,
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    door,
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    approve: () => writeFile(join(signals, "approved"), ""),
    refuse: () => writeFile(join(signals, "refused"), ""),
    go: () => writeFile(join(signals, "go"), ""),
    async running() {
      const pids = (await readFile(join(signals, "pids"), "utf8").catch(() => "")).split("\n").filter((l) => l !== "");
      const states = await Promise.all(
        pids.map((pid) =>
          readFile(`/proc/${pid}/stat`, "utf8").then(
            (stat) => stat.split(") ")[1]?.[0] ?? "Z",
            () => "Z",
          ),
        ),
      );
      return pids.map(Number).filter((_, i) => states[i] !== "Z");
    },
    calls: async () =>
      (await readFile(join(signals, "calls.ndjson"), "utf8").catch(() => ""))
        .split("\n")
        .filter((l) => l !== "")
        .map((l) => JSON.parse(l) as Called),
    homes: () => readdir(homes),
    async close() {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
      await door.close();
      await rm(root, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}
