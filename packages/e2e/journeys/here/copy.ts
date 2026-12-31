// One copy of Civicsmith here: started from the release over a folder of its own, with its helpers, its secrets and the
// made-up web around it.
//   node --no-warnings here/copy.ts <name> [port]     starts the copy of that name, seeded if it is new, until Ctrl-C
//   node --no-warnings here/copy.ts <name> --reset    puts it back to the seed; stop it first
import { randomBytes } from "node:crypto";
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { helpers } from "./helpers.ts";
import { copyAt, RELEASE, SEED } from "./places.ts";
import { type Serving, serve } from "./serve.ts";
import { webOf } from "./web.ts";

export const ADDRESS = "https://team.example.org";
export const KEYHOLDER = "https://keys.example.org";
/** The one-time password a founder claims the copy with, and the password of every member the seed makes. */
export const CLAIM = "harbor-lantern-pickle-orbit-47-violet";
export const PASSWORD = "a long password nobody published 7391";

/** Starts the copy in a folder, and writes where it answers in `port.txt` there. `log.txt` has what its programs logged. */
export async function started(folder: string, port = 0): Promise<Serving> {
  mkdirSync(folder, { recursive: true });
  const kept = join(folder, "secrets.json");
  const secrets: Record<string, string> = existsSync(kept) ? JSON.parse(readFileSync(kept, "utf8")) : {};
  const drawn = (name: string): string => {
    secrets[name] ??= randomBytes(32).toString("hex");
    writeFileSync(kept, JSON.stringify(secrets));
    return secrets[name];
  };
  let serving: Serving | null = null;
  const beside = await helpers(() => {
    if (serving === null) throw new Error("the copy is still starting");
    return serving.captures;
  });
  try {
    serving = await serve({
      release: RELEASE,
      folder: join(folder, "kept"),
      port,
      values: {
        version: "0.0.1",
        short_name: "ellery-watch",
        address: ADDRESS,
        keyholder_address: KEYHOLDER,
        own_hosts: new URL(KEYHOLDER).host,
      },
      secret: (program, binding, kind) =>
        kind === "drawn" ? drawn(`${program} ${binding}`) : kind === "one_time_password" ? CLAIM : null,
      instead: beside.instead,
      outside: webOf(folder),
      logged: ({ level, message }) => appendFileSync(join(folder, "log.txt"), `${level} ${message}\n`),
    });
  } catch (failure) {
    beside.stop();
    throw failure;
  }
  const { stop } = serving;
  writeFileSync(join(folder, "port.txt"), String(serving.port));
  return {
    ...serving,
    stop: async () => {
      rmSync(join(folder, "port.txt"), { force: true });
      await stop();
      beside.stop();
    },
  };
}

if (import.meta.filename === process.argv[1]) {
  const [name = "walk", how] = process.argv.slice(2);
  const folder = name === "seed" ? SEED : copyAt(name);
  if (how === "--reset") rmSync(folder, { recursive: true, force: true });
  if (!existsSync(folder) && existsSync(SEED)) cpSync(SEED, folder, { recursive: true });
  if (how !== "--reset") {
    const copy = await started(folder, Number(how ?? 0));
    console.log(`${ADDRESS} at port ${copy.port}: ${JSON.stringify(copy.programs)}`);
    const end = () => void copy.stop().then(() => process.exit(0));
    process.on("SIGTERM", end).on("SIGINT", end);
  }
}
