// The one way tests and type checks are run, on a worker's machine and in `ci`: Turborepo, with the cache of passes
// all of them share, the same environment everywhere, and at the end what ran, what didn't have to, and what failed.
//   cli.ts check [folder ...]        typecheck and test the packages named, or those changed since main
//   cli.ts since <commit> [flags]    typecheck and test what a change since that commit affects
//                                    (in ci, a large run only shares them out over machines: shares.ts)
//   cli.ts these <package#task ...>  those tasks and no other, on one of these machines
//   cli.ts part <folder> <part>      test one part of a package (parts.ts)
//   cli.ts once <file> [arguments]   one test file, or one check program, unless it passed on all it rests on (single.ts)
//   cli.ts all                       typecheck and test every package, each on all the code beneath it as it stands
//   cli.ts walk [--anyway]           walk the whole program, once that is due (walk.ts), or without waiting for it
//   cli.ts carry [commit ...]        carry the passes of earlier commits over to today's hashes, and run nothing (carry.ts)
//   cli.ts canon                     the canon tool's own tests, which aren't Turborepo's
//   cli.ts [run] <turbo's own arguments>

import { execFileSync, spawn, spawnSync } from "node:child_process";
import { appendFileSync, createWriteStream, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { beneathOf, writeBeneath } from "./beneath.ts";
import { carryOver, commitsBefore, inCommit, isOfOldForm } from "./carry.ts";
import { watchOf } from "./changes.ts";
import { environment, hostOf, settingsChanged, toolchainOf } from "./machine.ts";
import { hashOf, isHeld, ownPasses, runOnce, storesOf } from "./once.ts";
import { partsOf } from "./parts.ts";
import { partTasks, pastTheCache, undeclaredReaches, withoutTests } from "./reaches.ts";
import { startRelay } from "./relay.ts";
import { codeOf, type Ending, endsOf, failuresOf, isWork, type Summary, totalsOf } from "./report.ts";
import { sharesOf } from "./shares.ts";
import { runSingly } from "./single.ts";
import { storeOf } from "./stores.ts";
import { askCanon, notYet } from "./walk.ts";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const git = (...args: string[]): string =>
  execFileSync("git", args, { cwd: ROOT, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString();

const CHECKS = ["typecheck", "test", "--continue=dependencies-successful"];
const isTest = (task: string): boolean => /^(test(:|$)|walk$)/.test(task);
/** Turborepo's own commands that run no task. Any other first word but `run` names a task, as Turborepo has it. */
const NO_TASKS =
  /^(bin|completion|daemon|devtools|docs|exec|generate|gen|g|get-mfe-port|help|hook|info|link|login|logout|ls|prune|query|setup|telemetry|unlink|--version|--help|-h)$/;
/** What makes the walk without waiting until it is due. */
const ANYWAY = "--anyway";
const inCi = process.env.GITHUB_ACTIONS === "true";

const hasCommit = (commit: string): boolean =>
  spawnSync("git", ["cat-file", "-e", `${commit}^{commit}`], { cwd: ROOT, stdio: "ignore" }).status === 0;

/** Turborepo's arguments for `since`: the tasks whose own files differ from the commit, the type checks above them, and
 *  the packages for whose tests something beneath differs (beneath.ts), which Turborepo can't tell; or everything where
 *  the commit isn't here or the settings of the whole repository differ, which it can't tell either, or where the
 *  commit is of an old form, so that every pass is carried over. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
async function sinceArguments(
  [base = "", ...flags]: readonly string[],
  beneath: ReadonlyMap<string, string>,
): Promise<string[]> {
  if (!hasCommit(base) || settingsChanged(ROOT, base) || isOfOldForm(ROOT, base)) return [...CHECKS, ...flags];
  const before = await inCommit(ROOT, base, (folder) => beneathOf(folder));
  const above = [...beneath].flatMap(([folder, list]) => (before.get(folder) === list ? [] : [nameIn(folder)]));
  return [...CHECKS, ...[`...[${base}]`, ...above].map((filter) => `--filter=${filter}`), ...flags];
}

/** Where this branch left main, or nothing in a checkout that has no main of others. */
const mergeBase = (): string =>
  spawnSync("git", ["merge-base", "origin/main", "HEAD"], { cwd: ROOT }).stdout.toString().trim();

/** The name of the package in a folder, given from the root, from `packages` or whole. */
function nameIn(folder: string): string {
  const place = [folder, join(ROOT, "packages", folder), join(ROOT, folder)]
    .map((each) => resolve(each))
    .find((each) => existsSync(join(each, "package.json")) && resolve(each) !== resolve(ROOT));
  if (place === undefined) throw new Error(`${folder} is no package's folder`);
  return JSON.parse(readFileSync(join(place, "package.json"), "utf8")).name as string;
}

/** Turborepo's arguments for `check`: the packages in the folders named, or those that differ from main. */
function checkArguments(folders: readonly string[]): string[] {
  const filters = folders.map(nameIn);
  if (filters.length === 0) filters.push(`[${mergeBase()}]`);
  return [...CHECKS, ...filters.map((filter) => `--filter=${filter}`)];
}

/** The tasks a run with these arguments is to do, with the hashes they will have. */
function plannedOf(turbo: string, args: readonly string[], env: Record<string, string>) {
  const said = execFileSync(turbo, ["run", ...args, "--dry=json"], { cwd: ROOT, env, maxBuffer: 1 << 28 }).toString();
  const { tasks } = JSON.parse(said.slice(said.indexOf("{"))) as {
    tasks: { taskId: string; package: string; task: string; hash: string; command: string }[];
  };
  return tasks.filter(isWork);
}

const CANON = "tools/canon";
/** The hash of the canon tool's tests, all together. */
const canonHash = (): string =>
  hashOf(ROOT, CANON, [toolchainOf(ROOT), hostOf(environment(ROOT, process.env).PATH ?? "")]);

/** Whether the installed modules are the lockfile's. pnpm keeps a copy of the one it installed from; tests run on other
 *  modules would pass for these. */
function areInstalled(): boolean {
  const installed = join(ROOT, "node_modules/.pnpm/lock.yaml");
  if (existsSync(installed) && readFileSync(installed).equals(readFileSync(join(ROOT, "pnpm-lock.yaml")))) return true;
  console.error("The installed modules are not the lockfile's: run `pnpm install` first.");
  return false;
}

/** Whether the package's own run of its tests, or of the part that a test file is, has passed as the code stands. */
async function passedWithAll(turbo: string, folder: string, file: string): Promise<boolean> {
  if (folder === CANON) return isHeld(canonHash(), storesOf(ROOT));
  const part = partsOf(join(ROOT, folder)).find((name) => file === `test/${name}.test.ts`);
  const [name, task] = [nameIn(folder), part === undefined ? "test" : `test:${part}`];
  writeBeneath(ROOT, beneathOf(ROOT, false, folder));
  const planned = plannedOf(turbo, [task, `--filter=${name}`], environment(ROOT, process.env));
  const its = planned.find((it) => it.package === name && it.task === task);
  return its !== undefined && isHeld(its.hash, storesOf(ROOT));
}

/** Runs the canon tool's tests, which have their own lockfile and modules, unless they passed on the same code. */
async function checkCanon(): Promise<number> {
  const changed = watchOf(ROOT);
  const env = environment(ROOT, process.env);
  const npm = (args: readonly string[], given: NodeJS.ProcessEnv): number =>
    spawnSync("npm", args, { cwd: join(ROOT, CANON), stdio: "inherit", env: given }).status ?? 1;
  const code = await runOnce(
    canonHash(),
    storesOf(ROOT),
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
  if (verb === "once") {
    if (!areInstalled()) return 1;
    // pnpm runs this from the root, and says where it was asked for.
    const from = process.env.INIT_CWD ?? process.cwd();
    return runSingly(ROOT, from, rest, storesOf(ROOT), (folder, file) => passedWithAll(turbo, folder, file));
  }
  const bare = (args: readonly string[], env: NodeJS.ProcessEnv): number =>
    spawnSync(turbo, args, { cwd: ROOT, stdio: "inherit", env }).status ?? 1;
  if (NO_TASKS.test(verb)) return bare([verb, ...rest], process.env);
  const words = [verb, ...rest];
  if (verb === "watch" || (verb.startsWith("-") && words.includes("watch"))) {
    console.error("`turbo watch` would run tests past the cache's rules: use `pnpm check <folder>`.");
    return 1;
  }
  // Whoever names the task asks for the walk as much as whoever uses its own command.
  const end = words.indexOf("--");
  const walks = words.slice(0, end < 0 ? words.length : end).some((word) => /^([^-].*#)?walk$/.test(word));
  if (walks) {
    const lines = notYet(ROOT, askCanon(ROOT));
    if (lines.length > 0) console.log(["The walk of the whole program isn't due yet:", ...lines].join("\n  "));
    if (lines.length > 0 && !words.includes(ANYWAY)) {
      console.log("To walk it all the same: pnpm walk --anyway");
      return 1;
    }
  }
  // A run of everything, and the walk, are there to find what relies on more than contracts state.
  const relyingOnNone = verb === "all" || walks;
  // The watch begins before the contracts are read, so that no pass is kept under what one said before a change.
  const touched = watchOf(ROOT);
  const beneath = beneathOf(ROOT, relyingOnNone);
  const asked =
    verb === "check"
      ? checkArguments(rest)
      : verb === "since"
        ? await sinceArguments(rest, beneath)
        : verb === "part"
          ? [`test:${rest[1]}`, `--filter=${nameIn(rest[0] ?? "")}`]
          : verb === "all" || verb === "carry"
            ? [...CHECKS, ...(verb === "all" ? rest : [])]
            : verb === "these"
              ? [...rest, "--continue=dependencies-successful"]
              : words.filter((word, at) => word !== ANYWAY && (word !== "run" || at !== words.indexOf("run")));
  // Whoever asks for the tests, of all packages or of one by its name, asks for every part of them.
  const parts =
    verb !== "these" && asked.some((word) => /^(.+#)?test$/.test(word)) ? partTasks(ROOT) : new Map<string, string[]>();
  const withParts = (word: string): string[] => {
    if (word === "test") return [word, ...new Set([...parts.values()].flat())];
    const [name = "", task] = word.split("#");
    return task === "test" ? [word, ...(parts.get(name) ?? []).map((part) => `${name}#${part}`)] : [word];
  };
  // One task for each processor: Turborepo's own ten at once, each running several files, slow a single step of a test
  // past the 30 seconds the platform allows one storage operation.
  const atOnce = asked.some((word) => word.startsWith("--concurrency")) ? [] : ["--concurrency=100%"];
  const args = [...asked.flatMap(withParts), ...atOnce];
  const own = environment(ROOT, process.env);
  const listed = writeBeneath(ROOT, beneath);
  if (args.some((arg) => /^(--dry|--graph|--help$|-h$)/.test(arg))) return bare(["run", ...args], own);

  if (!areInstalled()) return 1;

  const start = Date.now();
  const changed = () => touched() || !listed();
  const reaches = undeclaredReaches(ROOT);
  const planned = plannedOf(turbo, args, own);
  const unknown = verb === "these" ? rest.filter((id) => !planned.some(({ taskId }) => taskId === id)) : [];
  if (unknown.length > 0) throw new Error(`no such task here: ${unknown.join(", ")}`);
  const barred = new Set(planned.flatMap((it) => (isTest(it.task) && reaches.has(it.package) ? [it.hash] : [])));
  const store = storeOf(process.env);
  const tests = planned.filter((it) => isTest(it.task) && !barred.has(it.hash));
  const base = verb === "since" ? (rest[0] ?? "") : mergeBase();
  // What there was to carry over, the run that shared the tasks out has carried.
  const commits =
    verb === "these"
      ? []
      : verb === "carry" && rest.length > 0
        ? rest
        : hasCommit(base)
          ? commitsBefore(ROOT, base)
          : [];
  const stores = [ownPasses(ROOT), ...(store === null ? [] : [store])];
  const { carried, lacking } = await carryOver(ROOT, turbo, commits, relyingOnNone ? [] : tests, stores, changed);
  if (verb === "carry") {
    for (const { task, hash, commit } of carried.values())
      console.log(`carried: ${task}, from ${hash} at ${commit.slice(0, 8)}`);
    for (const it of lacking) console.log(`no pass to carry: ${it.package}#${it.task}`);
    console.log(
      `${carried.size} passes carried over; ${lacking.length} of ${tests.length} tests have none and will run`,
    );
    return 0;
  }
  const relay = await startRelay(ownPasses(ROOT), store, { barred: (hash) => barred.has(hash), changed });

  if (verb === "since" && inCi && process.env.GITHUB_OUTPUT) {
    const lacking: typeof planned = [];
    const waiting = [...planned];
    const look = async (): Promise<void> => {
      for (let next = waiting.shift(); next !== undefined; next = waiting.shift())
        if (!(await relay.holds(next.hash))) lacking.push(next);
    };
    await Promise.all(Array.from({ length: 16 }, look));
    const shares = sharesOf(ROOT, lacking);
    const split = shares.length > 1;
    const include = shares.map((tasks, at) => ({ share: at + 1, tasks: tasks.join(" ") }));
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `split=${split}\n${split ? `shares=${JSON.stringify({ include })}\n` : ""}`,
    );
    if (split) {
      await relay.stop();
      const line = `${planned.length - lacking.length} of ${planned.length} tasks had passed before; the other ${lacking.length} are shared out over ${shares.length} machines (${shares.map((tasks) => tasks.length).join(", ")}).`;
      console.log(carried.size > 0 ? `${line} ${carried.size} passes were carried over.` : line);
      if (relay.trouble() !== null) console.log(`::warning::The build cache failed: ${relay.trouble()}`);
      if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`);
      return 0;
    }
  }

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
  // In `ci`, whose runs are long and watched, each suite says a line as it ends.
  const ended = endsOf();
  let said = "";
  let read = 0;
  for (const stream of [child.stdout, child.stderr]) {
    stream.setEncoding("utf8");
    stream.on("data", (piece: string) => {
      file.write(piece);
      said += piece;
      for (let end = said.indexOf("\n", read); inCi && end >= 0; end = said.indexOf("\n", read)) {
        const line = ended(said.slice(read, end));
        if (line !== null) console.log(line);
        read = end + 1;
      }
    });
  }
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
    process.stdout.write(said);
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
  if (carried.size > 0)
    notes.push(
      `${carried.size} passes carried over from ${[...new Set([...carried.values()].map(({ commit }) => commit.slice(0, 8)))].join(" and ")}, each with a note that says so`,
    );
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
  const whole = inCi ? "the run's file `output`" : relative(process.cwd(), log) || log;
  process.stdout.write(failuresOf(summary, (path) => readFileSync(join(ROOT, path), "utf8"), whole));
  console.log(totals.join("\n"));
  console.log(`  the whole output: ${whole}`);
  if (inCi && relay.trouble() !== null) console.log(`::warning::The build cache failed: ${relay.trouble()}`);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\`\`\`\n${totals.join("\n")}\n\`\`\`\n`);
  return code;
}

process.exitCode = await main(process.argv.slice(2));
