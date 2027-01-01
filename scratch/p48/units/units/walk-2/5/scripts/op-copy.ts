// One copy of Civicsmith here: started from the release over a folder of its own, with its helpers, its secrets and the
// made-up web around it.
//   node --no-warnings here/copy.ts <name> up [port]       starts the copy of that name beside you, seeded if it is new, and says
//                                                         where it is, its port and its process id
//   node --no-warnings here/copy.ts <name> up --empty      the same, but a new one is a Civicsmith that nobody has claimed
//   node --no-warnings here/copy.ts <name> up --from <other>   the same, but a new one goes on from where another copy stands, which
//                                                         must be stopped: its keys, its members' browsers and all
//   node --no-warnings here/copy.ts <name> up --ai         the same, with the stand-in for an AI, which it then keeps at every start
//   node --no-warnings here/copy.ts <name> down            stops it, by its own process id, and waits until it has ended
//   node --no-warnings here/copy.ts <name> reset           stops it and takes its folder away, so that `up` begins anew
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { appendFileSync, cpSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { tester } from "/home/user/walk-2/packages/e2e/journeys/here/ai-list.ts";
import { helpers } from "/home/user/walk-2/packages/e2e/journeys/here/helpers.ts";
import { ADDRESS, CLAIM, copyAt, KEYHOLDER, RELEASE, RELEASE_AI, SEED } from "/home/user/walk-2/packages/e2e/journeys/here/places.ts";
import { type Serving, serve } from "/home/user/walk-2/packages/e2e/journeys/here/serve.ts";
import { standIn } from "/home/user/walk-2/packages/e2e/journeys/here/stand-in.ts";
import { webOf } from "/home/user/walk-2/packages/e2e/journeys/here/web.ts";

/** How often the platform runs the main program's schedule, which its settings give as every five minutes. */
const WATCHDOG_MS = 5 * 60_000;

/** The file that says of a copy that it has the stand-in. */
const HAS_AI = "has-ai.txt";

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
  const outside = webOf(folder);
  const hasAi = existsSync(join(folder, HAS_AI));
  const beside = await helpers(() => {
    if (serving === null) throw new Error("the copy is still starting");
    return serving.captures;
  }, outside);
  try {
    serving = await serve({
      release: hasAi ? RELEASE_AI : RELEASE,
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
        kind === "drawn" ? drawn(`${program} ${binding}`) : kind === "one_time_password" ? CLAIM : kind === "operator" ? "here-only-operator-token-of-the-walk-7391" : null,
      instead: { ...beside.instead, ...(hasAi && { "ai-tester": tester() }) },
      ai: hasAi ? standIn(folder) : null,
      outside,
      logged: ({ level, message }) => appendFileSync(join(folder, "log.txt"), `${level} ${message}\n`),
    });
  } catch (failure) {
    beside.stop();
    throw failure;
  }
  const { stop, tick } = serving;
  const watchdog = setInterval(
    () =>
      void tick().catch((failed: Error) =>
        appendFileSync(join(folder, "log.txt"), `error watchdog: ${failed.message}\n`),
      ),
    WATCHDOG_MS,
  );
  writeFileSync(join(folder, "port.txt"), String(serving.port));
  return {
    ...serving,
    stop: async () => {
      clearInterval(watchdog);
      rmSync(join(folder, "port.txt"), { force: true });
      await stop();
      beside.stop();
    },
  };
}

// ---- by command ----

const PID = "pid.txt";
/** What one run of a copy leaves in its folder, which is not the next one's. */
const OF_A_RUN = ["log.txt", "left.txt", "out.txt", "port.txt", PID];

/** The process that runs the copy in a folder, or `null`: never another that was given the same number since. */
export function runningAs(folder: string): number | null {
  const kept = join(folder, PID);
  if (!existsSync(kept)) return null;
  const pid = Number(readFileSync(kept, "utf8"));
  const line = `/proc/${pid}/cmdline`;
  const words = existsSync(line) ? readFileSync(line, "utf8").split("\0") : [];
  return words.includes(import.meta.filename) && words.includes(basename(folder)) ? pid : null;
}

const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** The copy itself, in a process of its own until it is told to end. */
async function run(folder: string, port: number): Promise<void> {
  writeFileSync(join(folder, PID), String(process.pid));
  const copy = await started(folder, port);
  console.log(JSON.stringify(copy.programs));
  let ending = false;
  const end = () => {
    if (ending) return;
    ending = true;
    void copy.stop().then(() => {
      rmSync(join(folder, PID), { force: true });
      process.exit(0);
    });
  };
  process.on("SIGTERM", end).on("SIGINT", end);
}

async function up(name: string, how: readonly string[]): Promise<void> {
  const folder = copyAt(name);
  if (runningAs(folder) !== null) throw new Error(`${name} runs already, as process ${runningAs(folder)}`);
  const other = how.includes("--from") ? how[how.indexOf("--from") + 1] : undefined;
  if (how.includes("--from")) {
    if (other === undefined || other === name || !existsSync(copyAt(other)))
      throw new Error("say the name of another copy after `--from`");
    if (existsSync(folder)) throw new Error(`${name} is there already: reset it first`);
    if (runningAs(copyAt(other)) !== null) throw new Error(`${other} still runs: stop it first`);
  }
  if (!existsSync(folder)) {
    const copied = (from: string) =>
      cpSync(from, folder, { recursive: true, filter: (one) => !OF_A_RUN.includes(basename(one)) });
    if (other !== undefined) copied(copyAt(other));
    else if (how.includes("--empty")) mkdirSync(folder, { recursive: true });
    else if (!existsSync(join(SEED, "subjects.json")))
      throw new Error("there is no whole seed: make it first (`seed.ts`)");
    else copied(SEED);
  } else if (how.includes("--empty")) throw new Error(`${name} is there already: reset it first`);
  if (how.includes("--ai")) writeFileSync(join(folder, HAS_AI), "");
  rmSync(join(folder, "port.txt"), { force: true });
  const out = openSync(join(folder, "out.txt"), "a");
  const began = Date.now();
  const port = how.find((one) => /^\d+$/.test(one)) ?? "0";
  const child = spawn(process.execPath, ["--no-warnings", import.meta.filename, name, "run", port], {
    detached: true,
    stdio: ["ignore", out, out],
  });
  while (!existsSync(join(folder, "port.txt"))) {
    if (child.exitCode !== null)
      throw new Error(`it ended as it started:\n${readFileSync(join(folder, "out.txt"), "utf8")}`);
    await pause(100);
  }
  child.unref();
  const at = readFileSync(join(folder, "port.txt"), "utf8");
  console.log(`${name} at port ${at}, process ${child.pid}, in ${folder}, up in ${Date.now() - began} ms`);
}

async function down(name: string): Promise<void> {
  const pid = runningAs(copyAt(name));
  if (pid === null) return console.log(`${name} doesn't run in ${copyAt(name)}`);
  process.kill(pid, "SIGTERM");
  for (let turns = 0; runningAs(copyAt(name)) !== null; turns++) {
    if (turns === 300) throw new Error(`${name} hasn't ended in 30 seconds: process ${pid}`);
    await pause(100);
  }
  console.log(`${name} has ended`);
}

if (import.meta.filename === process.argv[1]) {
  const [name = "", what = "", ...how] = process.argv.slice(2);
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error("a copy's name is of small letters, digits and hyphens");
  if (what === "up") await up(name, how);
  else if (what === "down") await down(name);
  else if (what === "reset") {
    await down(name);
    rmSync(copyAt(name), { recursive: true, force: true });
  } else if (what === "run") await run(copyAt(name), Number(how[0] ?? 0));
  else throw new Error("say `up`, `down` or `reset` after the copy's name");
}
