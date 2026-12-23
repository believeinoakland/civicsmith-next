// The one way tests and type checks are run, on a worker's machine and in `ci`: Turborepo, with the cache of passes
// all of them share, the same environment everywhere, and at the end what ran, what didn't have to, and what failed.
//   cli.ts check [folder ...]   typecheck and test the packages named, or those changed since main
//   cli.ts run <turbo's own arguments>

import { execFileSync, spawn } from "node:child_process";
import { appendFileSync, createWriteStream, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { watchOf } from "./changes.ts";
import { environment } from "./machine.ts";
import { pastTheCache, undeclaredReaches } from "./reaches.ts";
import { startRelay } from "./relay.ts";
import { failuresOf, type Summary, totalsOf } from "./report.ts";
import { storeOf } from "./stores.ts";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const git = (...args: string[]): string =>
  execFileSync("git", args, { cwd: ROOT, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString();

/** Turborepo's arguments for `check`: the packages in the folders named, or those that differ from main. */
function checkArguments(folders: readonly string[]): string[] {
  const filters = folders.map((folder) => {
    const place = [folder, join(ROOT, "packages", folder), join(ROOT, folder)]
      .map((each) => resolve(each))
      .find((each) => existsSync(join(each, "package.json")) && resolve(each) !== resolve(ROOT));
    if (place === undefined) throw new Error(`${folder} is no package's folder`);
    return JSON.parse(readFileSync(join(place, "package.json"), "utf8")).name as string;
  });
  if (filters.length === 0) filters.push(`[${git("merge-base", "origin/main", "HEAD").trim()}]`);
  return ["typecheck", "test", "--continue=dependencies-successful", ...filters.map((filter) => `--filter=${filter}`)];
}

/** The hashes the tests of the packages named will have in a run with these arguments. */
function hashesOf(
  turbo: string,
  args: readonly string[],
  env: Record<string, string>,
  names: Set<string>,
): Set<string> {
  const said = execFileSync(turbo, ["run", ...args, "--dry=json"], { cwd: ROOT, env, maxBuffer: 1 << 28 }).toString();
  const { tasks } = JSON.parse(said.slice(said.indexOf("{"))) as {
    tasks: { package: string; task: string; hash: string }[];
  };
  return new Set(tasks.flatMap((each) => (each.task === "test" && names.has(each.package) ? [each.hash] : [])));
}

async function main([verb, ...rest]: readonly string[]): Promise<number> {
  const turbo = join(ROOT, "node_modules/.bin/turbo");
  if (verb !== "run" && verb !== "check") {
    const asked = spawn(turbo, verb === undefined ? [] : [verb, ...rest], { cwd: ROOT, stdio: "inherit" });
    return new Promise((done) => asked.on("exit", (code) => done(code ?? 1)));
  }
  const args = verb === "check" ? checkArguments(rest) : rest;

  // pnpm keeps a copy of the lockfile it installed from. Tests run on other modules would pass for these.
  const installed = join(ROOT, "node_modules/.pnpm/lock.yaml");
  if (!existsSync(installed) || !readFileSync(installed).equals(readFileSync(join(ROOT, "pnpm-lock.yaml")))) {
    console.error("The installed modules are not the lockfile's: run `pnpm install` first.");
    return 1;
  }
  const reaches = undeclaredReaches(ROOT);

  const start = Date.now();
  const changedAt = watchOf(ROOT);
  const inCi = process.env.GITHUB_ACTIONS === "true";
  const store = storeOf(process.env);
  const own = environment(ROOT, process.env);
  const barred = reaches.size > 0 ? hashesOf(turbo, args, own, new Set(reaches.keys())) : new Set<string>();
  const relay = store && (await startRelay(store, (hash) => !barred.has(hash) && changedAt() === null));
  const env = { ...own, ...relay?.env };

  const log = join(ROOT, ".turbo", `check-${start}.log`);
  mkdirSync(dirname(log), { recursive: true });
  const file = createWriteStream(log);
  const child = spawn(turbo, ["run", ...args, "--summarize", "--output-logs=new-only", "--log-order=grouped"], {
    cwd: ROOT,
    env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let said = "";
  for (const stream of [child.stdout, child.stderr])
    stream.on("data", (piece: Buffer) => {
      file.write(piece);
      said += piece.toString();
      if (inCi) process.stdout.write(piece);
    });
  // Turborepo ends its tasks itself; what has passed by then has been kept.
  for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => child.kill(signal));
  const code = await new Promise<number>((done) => child.on("close", (status) => done(status ?? 1)));
  await relay?.stop();
  file.end();

  const written = said.match(/^\s*Summary:\s+(\S+\.json)\s*$/m)?.[1];
  if (written === undefined) {
    if (!inCi) process.stdout.write(said);
    return code;
  }
  const summary = JSON.parse(readFileSync(written, "utf8")) as Summary;
  rmSync(written);

  // A pass made while the code changed under it says nothing sure of either state, and one that rests on something
  // undeclared would outlive a change to it: this machine forgets both too.
  const first = changedAt() ?? Number.POSITIVE_INFINITY;
  const passed = summary.tasks.filter(({ cache, execution }) => cache.status !== "HIT" && execution?.exitCode === 0);
  const changed = passed.filter(({ execution }) => (execution?.endTime ?? 0) >= first);
  const cache = join(resolve(ROOT, git("rev-parse", "--git-common-dir").trim()), "../.turbo/cache");
  for (const { hash } of [...changed, ...passed.filter((task) => barred.has(task.hash))])
    for (const end of [".tar.zst", "-meta.json"]) rmSync(join(cache, `${hash}${end}`), { force: true });

  const shared = relay
    ? [
        `${relay.counts.kept} new passes kept for everyone, by ${store?.name}`,
        ...(relay.counts.withheld > 0
          ? [
              `${relay.counts.withheld} passes not shared: the code changed while they ran, or they rest on something undeclared`,
            ]
          : []),
        ...(relay.counts.failures > 0
          ? [`the shared cache failed ${relay.counts.failures} times (${relay.trouble()}): those tests ran as before`]
          : []),
      ]
    : ["no shared cache here: only this machine's own passes were used"];
  if (changed.length > 0) shared.push(`${changed.length} passes forgotten: the code changed while they ran`);
  for (const name of pastTheCache(ROOT))
    shared.push(
      `${inCi ? "::warning::" : ""}${name}'s own test script goes past the cache: make it "node ../../../tools/build-cache/src/suite.ts"`,
    );
  const expected = `v${readFileSync(join(ROOT, ".node-version"), "utf8").trim()}`;
  if (process.version !== expected)
    shared.push(
      `this machine runs Node ${process.version}, not ${expected}: its passes don't count for ci, nor ci's here`,
    );
  for (const [name, lines] of reaches)
    shared.push(
      `${inCi ? "::warning::" : ""}${name} is never kept, since it reads what it doesn't declare: ${lines.join("; ")}`,
    );
  const totals = [...totalsOf(summary, code), ...shared.map((line) => (line.startsWith("::") ? line : `  ${line}`))];
  if (!inCi) process.stdout.write(failuresOf(summary, (path) => readFileSync(join(ROOT, path), "utf8")));
  console.log(totals.join("\n"));
  if (!inCi) console.log(`  the whole output: ${relative(process.cwd(), log) || log}`);
  if (inCi && relay && relay.counts.failures > 0) console.log(`::warning::The build cache failed: ${relay.trouble()}`);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\`\`\`\n${totals.join("\n")}\n\`\`\`\n`);
  return code;
}

process.exitCode = await main(process.argv.slice(2));
