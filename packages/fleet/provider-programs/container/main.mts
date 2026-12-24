// The image's entry: the program host for the one program the image holds.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { rootCertificates } from "node:tls";
import { HOST_PORT } from "../src/wire.ts";
import { adapters } from "./adapters.mts";
import { createHost } from "./host.mts";
import type { Door } from "./keeping.mts";

/** The authority the platform answers a container's requests with, there from the container's start. */
const PLATFORM_CA = "/etc/cloudflare/certs/cloudflare-containers-ca.crt";
const TRUSTED = "/run/trusted.crt";
/** Puts it in the store of a program's own Java, which trusts no other. */
const KEYTOOL = "/opt/program/bin/junie-app/lib/runtime/bin/keytool";

const program = process.env.PROGRAM ?? "";
const adapter = adapters[program];
if (adapter === undefined) throw new Error("the image states no program there is an adapter for");

if (existsSync(PLATFORM_CA)) {
  writeFileSync(TRUSTED, [...rootCertificates, readFileSync(PLATFORM_CA, "utf8")].join("\n"), { mode: 0o644 });
  if (existsSync(KEYTOOL)) {
    const args = ["-importcert", "-noprompt", "-cacerts", "-storepass", "changeit", "-alias", "platform"];
    spawnSync(KEYTOOL, [...args, "-file", PLATFORM_CA], { stdio: "ignore" });
  }
}

// The keyholder says where it is found from here: no part of it is the image's own.
const door = JSON.parse(process.env.KEYHOLDER_DOOR ?? "null") as Door | null;
if (door === null) throw new Error("the container was started without a door to the keyholder");

const key = process.env.HOST_KEY ?? "";
if (key === "") throw new Error("the container was started without the key its requests bring");

createHost({
  program,
  key,
  door,
  adapter,
  runs: {
    bin: "/opt/program/bin",
    // Made in the Dockerfile. The host stays root, whose memory and environment this user cannot read.
    user: { uid: 10_001, gid: 10_001 },
    ca: existsSync(TRUSTED) ? TRUSTED : null,
  },
  homes: "/home/program",
}).listen(HOST_PORT);

// Nothing here outlives the container: it ends at once when asked to.
process.once("SIGTERM", () => process.exit(0));
