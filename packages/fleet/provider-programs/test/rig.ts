// The program host, over HTTP as its container serves it, with commands that stand for the providers' programs.

import { chmod, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Adapter } from "../container/adapter.mts";
import { adapters } from "../container/adapters.mts";
import { createHost } from "../container/host.mts";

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
  "traecli",
  "ollama",
  "cursor-agent",
  "amp",
  "devin",
  "tabnine",
  "kilo",
  "gemini",
  "agy",
  "muse",
];

export interface Called {
  readonly name: string;
  readonly args: readonly string[];
  readonly env: readonly string[];
  readonly text?: string;
  readonly token?: string | null;
}

export interface Rig {
  readonly url: string;
  /** What the member does on the provider's page. */
  approve(): Promise<void>;
  refuse(): Promise<void>;
  /** How the stand-ins were called to answer or to sign out. */
  calls(): Promise<readonly Called[]>;
  /** The home folders there are now. */
  homes(): Promise<readonly string[]>;
  close(): Promise<void>;
}

export async function rig(program: string, change: Partial<Adapter> = {}): Promise<Rig> {
  const root = await mkdtemp(join(tmpdir(), "programs-"));
  const [bin, signals, homes] = [join(root, "bin"), join(root, "signals"), join(root, "homes")];
  for (const folder of [bin, signals, homes]) await mkdir(folder);
  const standIn = fileURLToPath(new URL("./programs/stand-in.mjs", import.meta.url));
  for (const name of COMMANDS) {
    const file = join(bin, name);
    await writeFile(file, `#!/bin/sh\nexec '${process.execPath}' '${standIn}' ${name} '${signals}' "$@"\n`);
    await chmod(file, 0o755);
  }
  const adapter = adapters[program];
  if (adapter === undefined) throw new Error(`no adapter for ${program}`);
  const server = createHost({
    program,
    adapter: { ...adapter, ...change },
    runs: { bin, user: null, ca: null },
    homes,
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    approve: () => writeFile(join(signals, "approved"), ""),
    refuse: () => writeFile(join(signals, "refused"), ""),
    calls: async () =>
      (await readFile(join(signals, "calls.ndjson"), "utf8").catch(() => ""))
        .split("\n")
        .filter((l) => l !== "")
        .map((l) => JSON.parse(l) as Called),
    homes: () => readdir(homes),
    async close() {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
      await rm(root, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}
