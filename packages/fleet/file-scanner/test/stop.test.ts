// The images' programs, started as the images start them, told to stop as the platform tells a container.

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

/** A port nothing listens on. */
async function freePort(): Promise<number> {
  const server = createServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;
  server.close();
  await once(server, "close");
  return port;
}

// canon:sppjdb — The seven fleet members: what each does, what it reads, and how it runs
for (const image of ["scanner", "renderer"])
  test(`told to stop, the ${image}'s program ends`, async () => {
    const port = await freePort();
    const program = spawn(
      process.execPath,
      ["--no-warnings", fileURLToPath(new URL(`../container/${image}.mts`, import.meta.url))],
      { env: { ...process.env, PORT: String(port) }, stdio: ["ignore", "ignore", "inherit"] },
    );
    const exit = once(program, "exit");
    try {
      let answered: Response | null = null;
      while (answered === null && program.exitCode === null) {
        answered = await fetch(`http://127.0.0.1:${port}/nothing`).catch(() => null);
        if (answered === null) await new Promise((resolve) => setTimeout(resolve, 20));
      }
      assert.equal(answered?.status, 404);
      await answered?.text();
      program.kill("SIGTERM");
      // An exit of its own, and not an end by the signal, which would not come to the first process of a container.
      assert.deepEqual(await exit, [0, null]);
    } finally {
      program.kill("SIGKILL");
    }
  });
