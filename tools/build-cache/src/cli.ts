// The one way tests and type checks are run, on a worker's machine and in `ci`: Turborepo, with the cache of passes
// all of them share, the same environment everywhere, and at the end what ran, what didn't have to, and what failed.
//   cli.ts check [folder ...]        typecheck and test the packages named, or those changed since main
//   cli.ts since <commit> [flags]    typecheck and test what a change since that commit affects
//   cli.ts canon                     the canon tool's own tests, which aren't Turborepo's
//   cli.ts [run] <turbo's own arguments>

import { execFileSync, spawn, spawnSync } from "node:child_process";
import { appendFileSync, createWriteStream, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { watchOf } from "./changes.ts";
import { environment, hostOf, settingsChanged, toolchainOf } from "./machine.ts";
import { hashOf, runOnce } from "./once.ts";
import { pastTheCache, undeclaredReaches, withoutTests } from "./reaches.ts";
import { startRelay } from "./relay.ts";
import { codeOf, type Ending, failuresOf, isWork, type Summary, totalsOf } from "./report.ts";
import { machineStore, storeOf } from "./stores.ts";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const git = (...args: string[]): string =>
  execFileSync("git", args, { cwd: ROOT, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString();

const CHECKS = ["typecheck", "test", "--continue=dependencies-successful"];
/** Turborepo's own commands that run no task. Any other first word but `run` names a task, as Turborepo has it. */
const NO_TASKS =
  /^(bin|completion|daemon|devtools|docs|exec|generate|gen|g|get-mfe-port|help|hook|info|link|login|logout|ls|prune|query|setup|telemetry|unlink|--version|--help|-h)$/;
const inCi = process.env.GITHUB_ACTIONS === "true";

/** The passes this machine keeps, in the main worktree for all of them. */
const ownPasses = () =>
  machineStore(join(resolve(ROOT, git("rev-parse", "--git-common-dir").trim()), "../.turbo/passes"));

/** Turborepo's arguments for `since`: what differs from the commit and what rests on it, or everything where the
 *  commit isn't here or the settings of the whole repository differ, which Turborepo can't tell. */
function sinceArguments([base = "", ...flags]: readonly string[]): string[] {
  const here = spawnSync("git", ["cat-file", "-e", `${base}^{commit}`], { cwd: ROOT, stdio: "ignore" }).status === 0;
  return [...CHECKS, ...(here && !settingsChanged(ROOT, base) ? [`--filter=...[${base}]`] : []), ...flags];
}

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
  return [...CHECKS, ...filters.map((filter) => `--filter=${filter}`)];
}

/** The tasks a run with these arguments is to do, with the hashes they will have. */
function plannedOf(turbo: string, args: readonly string[], env: Record<string, string>) {
  const said = execFileSync(turbo, ["run", ...args, "--dry=json"], { cwd: ROOT, env, maxBuffer: 1 << 28 }).toString();
  const { tasks } = JSON.parse(said.slice(said.indexOf("{"))) as {
    tasks: { package: string; task: string; hash: string; command: string }[];
  };
  return tasks.filter(isWork);
}

/** Runs the canon tool's tests, which have their own lockfile and modules, unless they passed on the same code. */
async function checkCanon(): Promise<number> {
  const folder = "tools/canon";
  const changed = watchOf(ROOT);
  const shared = storeOf(process.env);
  const env = environment(ROOT, process.env);
  const npm = (args: readonly string[], given: NodeJS.ProcessEnv): number =>
    spawnSync("npm", args, { cwd: join(ROOT, folder), stdio: "inherit", env: given }).status ?? 1;
  const code = await runOnce(
    hashOf(ROOT, folder, [toolchainOf(ROOT), hostOf(env.PATH ?? "")]),
    [ownPasses(), ...(shared === null ? [] : [shared])],
    changed,
    () => npm(["ci", "--no-audit", "--no-fund"], process.env) || npm(["test"], env),
  );
  const said =
    code === null ? "had passed before on this code, and did not run" : code === 0 ? "ran and passed" : "FAILED";
  console.log(`The canon tool's tests ${said}.`);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `The canon tool's tests ${said}.\n`);
  return code ?? 0;
}

async function main([verb = "--help", ...rest]: readonly string[]): Promise<number> {
  if (verb === "canon") return checkCanon();
  const turbo = join(ROOT, "node_modules/.bin/turbo");
  const bare = (args: readonly string[], env: NodeJS.ProcessEnv): number =>
    spawnSync(turbo, args, { cwd: ROOT, stdio: "inherit", env }).status ?? 1;
  if (NO_TASKS.test(verb)) return bare([verb, ...rest], process.env);
  const words = [verb, ...rest];
  if (verb === "watch" || (verb.startsWith("-") && words.includes("watch"))) {
    console.error("`turbo watch` would run tests past the cache's rules: use `pnpm check <folder>`.");
    return 1;
  }
  const args =
    verb === "check"
      ? checkArguments(rest)
      : verb === "since"
        ? sinceArguments(rest)
        : words.filter((word, at) => word !== "run" || at !== words.indexOf("run"));
  const own = environment(ROOT, process.env);
  if (args.some((arg) => /^(--dry|--graph|--help$|-h$)/.test(arg))) return bare(["run", ...args], own);

  // pnpm keeps a copy of the lockfile it installed from. Tests run on other modules would pass for these.
  const installed = join(ROOT, "node_modules/.pnpm/lock.yaml");
  if (!existsSync(installed) || !readFileSync(installed).equals(readFileSync(join(ROOT, "pnpm-lock.yaml")))) {
    console.error("The installed modules are not the lockfile's: run `pnpm install` first.");
    return 1;
  }

  const start = Date.now();
  const changed = watchOf(ROOT);
  const reaches = undeclaredReaches(ROOT);
  const planned = plannedOf(turbo, args, own);
  const barred = new Set(planned.flatMap((it) => (it.task === "test" && reaches.has(it.package) ? [it.hash] : [])));
  const store = storeOf(process.env);
  const relay = await startRelay(ownPasses(), store, { barred: (hash) => barred.has(hash), changed });

  const log = join(ROOT, ".turbo", `check-${start}.log`);
  mkdirSync(dirname(log), { recursive: true });
  const file = createWriteStream(log);
  // Turborepo's own folder would take every pass, whatever the relay says of it.
  const flags = ["--cache=remote:rw", "--summarize", "--output-logs=new-only", "--log-order=grouped"];
  const child = spawn(turbo, ["run", ...args, ...flags], {
    cwd: ROOT,
    env: { ...own, ...relay.env },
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
  let signal: string | null = null;
  for (const each of ["SIGINT", "SIGTERM"] as const)
    process.on(each, () => {
      signal = each;
      child.kill(each);
    });
  const status = await new Promise<number>((done) => child.on("close", (code) => done(code ?? 1)));
  await relay.stop();
  file.end();

  const ending: Ending = { code: status, planned: planned.length, fromMachine: relay.fromMachine, signal };
  const written = said.match(/^\s*Summary:\s+(\S+\.json)\s*$/m)?.[1];
  if (written === undefined) {
    if (!inCi) process.stdout.write(said);
    console.log(signal === null ? "FAILED: Turborepo gave no summary" : `CUT OFF by ${signal}`);
    return codeOf(null, ending) || 1;
  }
  const summary = JSON.parse(readFileSync(written, "utf8")) as Summary;
  rmSync(written);
  const code = codeOf(summary, ending);

  const { kept, withheld, failures } = relay.counts;
  const notes = store
    ? [`${kept} new passes kept for everyone, by ${store.name}`]
    : ["no shared cache here: only this machine's own passes were used"];
  if (withheld > 0)
    notes.push(`${withheld} passes not kept: the code changed while they ran, or they rest on something undeclared`);
  if (relay.trouble() !== null)
    notes.push(`the shared cache failed ${failures} times (${relay.trouble()}): what it might have held ran as before`);
  const names = new Set(planned.flatMap((it) => (it.task === "test" ? [it.package] : [])));
  const empty = withoutTests(ROOT).filter((name) => names.has(name));
  if (empty.length > 0) notes.push(`no test file, so nothing was tested: ${empty.join(", ")}`);
  const warned = (line: string) => `${inCi ? "::warning::" : ""}${line}`;
  for (const name of pastTheCache(ROOT))
    notes.push(
      warned(`${name}'s own test script goes past the cache: make it "node ../../../tools/build-cache/src/suite.ts"`),
    );
  const expected = `v${readFileSync(join(ROOT, ".node-version"), "utf8").trim()}`;
  if (process.version !== expected)
    notes.push(
      `this machine runs Node ${process.version}, not ${expected}: its passes don't count for ci, nor ci's here`,
    );
  for (const [name, lines] of reaches)
    notes.push(warned(`${name} is never kept, since it reads what it doesn't declare: ${lines.join("; ")}`));
  const totals = [...totalsOf(summary, ending), ...notes.map((line) => (line.startsWith("::") ? line : `  ${line}`))];
  if (!inCi) process.stdout.write(failuresOf(summary, (path) => readFileSync(join(ROOT, path), "utf8")));
  console.log(totals.join("\n"));
  if (!inCi) console.log(`  the whole output: ${relative(process.cwd(), log) || log}`);
  if (inCi && relay.trouble() !== null) console.log(`::warning::The build cache failed: ${relay.trouble()}`);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\`\`\`\n${totals.join("\n")}\n\`\`\`\n`);
  return code;
}

process.exitCode = await main(process.argv.slice(2));
