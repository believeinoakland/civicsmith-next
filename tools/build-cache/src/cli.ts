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
//   cli.ts canon [commit]            the canon tool's own tests, which aren't Turborepo's, if they changed since a commit
//   cli.ts [run] <turbo's own arguments>
// On a worker's machine nothing runs while the record of passes can't be reached, once it failed on the very same code,
// or while main has changed what it rests on. For the rare case that somebody means it, with any of these commands:
//   --without-record    --again="<the cause outside the code>"    --behind-main

import { execFileSync, spawn, spawnSync } from "node:child_process";
import { appendFileSync, createWriteStream, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { bearingOn } from "./bears.ts";
import { programsBehind, suitesBehind } from "./behind.ts";
import { beneathOf, listsCounted, writeBeneath } from "./beneath.ts";
import { carryOver, commitsBefore, inCommit, isOfOldForm } from "./carry.ts";
import { watchOf } from "./changes.ts";
import { passedIn, passOf, restsOfFiles, type TestFile } from "./counted.ts";
import { type Failure, failuresOn, filesFailedIn, isFailure, saysFailed } from "./failures.ts";
import { environment, hostOf, settingsChanged, toolchainOf } from "./machine.ts";
import { hashOf, isHeld, ownPasses, runOnce } from "./once.ts";
import { type Owed, owedOn } from "./owed.ts";
import { packagesOf } from "./packages.ts";
import { partsOf } from "./parts.ts";
import { type Patient, patiently } from "./patience.ts";
import { partTasks, pastTheCache, restingOnMachine, undeclaredReaches, withoutTests } from "./reaches.ts";
import { type Relay, startRelay } from "./relay.ts";
import { codeOf, type Ending, endsOf, failuresOf, isWork, type Summary, totalsOf } from "./report.ts";
import { knownOf } from "./rests.ts";
import { sharesOf } from "./shares.ts";
import { runDue, runSingly } from "./single.ts";
import { FILE_PASS, isFilePass, isMark, isSuitePass, SOME_PASSED, type Store, storeOf } from "./stores.ts";
import { takeTurn } from "./turn.ts";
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

/** How many passes of single files one run on a worker's machine gives to the shared record: Cloudflare's API takes 1,200
 *  requests in five minutes, two for each. The machine itself keeps them all. */
const FILES_SHARED = 300;

/** What lets tests run though something speaks against it. */
const WITHOUT_RECORD = "--without-record";
const BEHIND_MAIN = "--behind-main";
const AGAIN = "--again=";
const isLetting = (word: string): boolean => [WITHOUT_RECORD, BEHIND_MAIN].includes(word) || word.startsWith(AGAIN);
const letting = process.argv.slice(2).filter(isLetting);
/** The cause outside the code for which what failed is run again. */
const reason = (letting.find((word: string) => word.startsWith(AGAIN)) ?? AGAIN).slice(AGAIN.length).trim();
/** `ci` waits for the record for some minutes at most and goes on; a worker's machine then stops. */
const PATIENCE = letting.includes(WITHOUT_RECORD)
  ? { quietMs: 0, mostMs: 0 }
  : inCi
    ? { quietMs: 60_000, mostMs: 180_000 }
    : { quietMs: 90_000, mostMs: 600_000 };
const patientStore = (store: Store | null): Patient | null =>
  store === null ? null : patiently(store, PATIENCE, (line) => console.error(line));

/** Which of what is due may not run on this machine now, by name, and why, in lines. `unanswered` is why the record of
 *  passes left a lookup unanswered, and `behind` tells of the others which rest on something that main has changed. What
 *  failed on this very code is left out alone; the rest stops everything. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
async function whyNot(
  due: readonly { readonly name: string; readonly failure: Failure | null }[],
  unanswered: string | null,
  behind: (names: readonly string[]) => Promise<readonly string[]>,
): Promise<{ readonly lines: readonly string[]; readonly isStopped: boolean; readonly out: ReadonlySet<string> }> {
  const all = new Set(due.map(({ name }) => name));
  if (inCi) return { lines: [], isStopped: false, out: new Set() };
  if (unanswered !== null && !letting.includes(WITHOUT_RECORD))
    return {
      lines: [
        `STOPPED before anything ran: the record of passes can't be reached (${unanswered}), so what passed elsewhere isn't known. To run without it: ${WITHOUT_RECORD}`,
      ],
      isStopped: true,
      out: all,
    };
  const failed = reason === "" ? due.filter(({ failure }) => failure !== null) : [];
  const out = new Set(failed.map(({ name }) => name));
  const lines =
    failed.length === 0
      ? []
      : [
          "NOT RUN, since it failed on exactly this code: find the cause and mend it. What it said:",
          ...failed.map(({ name, failure }) => `  ${name}, at ${failure?.at}: ${failure?.log}`),
          `For a cause outside the code (a machine cut off, a service gone): ${AGAIN}"<the cause>"`,
        ];
  const names =
    due.length === 0 || letting.includes(BEHIND_MAIN) ? [] : await behind([...all].filter((name) => !out.has(name)));
  if (names.length === 0) return { lines, isStopped: false, out };
  return {
    lines: [
      ...lines,
      `STOPPED before anything ran: main has changed what these rest on, so they would run again: ${names.join(", ")}`,
      `Take main in first: git merge origin/main. To test what stands here all the same: ${BEHIND_MAIN}`,
    ],
    isStopped: true,
    out: all,
  };
}
/** What the totals say of a test that ran again on the code it had failed on. */
const againLine = (names: readonly string[]): string =>
  `run again though it had failed on exactly this code, because of "${reason}": ${names.join(", ")}`;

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

/** The flags among Turborepo's arguments that say how it runs and not what. */
const flagsOf = (args: readonly string[]): string[] => {
  const flags: string[] = [];
  args.forEach((word, at) => {
    if (!word.startsWith("-") || /^(--filter|-F|--affected)/.test(word)) return;
    flags.push(word);
    const value = args[at + 1];
    if (/^--(concurrency|log-prefix|log-order|env-mode)$/.test(word) && value !== undefined) flags.push(value);
  });
  return flags;
};

/** The tasks a run with these arguments is to do, with the hashes they will have. */
function plannedOf(turbo: string, args: readonly string[], env: Record<string, string>) {
  const said = execFileSync(turbo, ["run", ...args, "--dry=json"], { cwd: ROOT, env, maxBuffer: 1 << 28 }).toString();
  const { tasks } = JSON.parse(said.slice(said.indexOf("{"))) as {
    tasks: {
      taskId: string;
      package: string;
      task: string;
      hash: string;
      command: string;
      directory: string;
      logFile: string;
    }[];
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

/** The hash of the package's own run of its tests, or of the part that a test file is, as the code stands. */
function suiteHash(turbo: string, folder: string, file: string): string | undefined {
  if (folder === CANON) return canonHash();
  const part = partsOf(join(ROOT, folder)).find((name) => file === `test/${name}.test.ts`);
  const [name, task] = [nameIn(folder), part === undefined ? "test" : `test:${part}`];
  const lists = listsCounted(ROOT, [folder]).flatMap((each) => [...beneathOf(ROOT, false, each)]);
  const replaced = writeBeneath(ROOT, new Map(lists));
  const planned = plannedOf(turbo, [task, `--filter=${name}`], environment(ROOT, process.env));
  // Another run in this checkout wrote its own list meanwhile: the hash may be of other contracts.
  if (replaced().length > 0) return undefined;
  return planned.find((it) => it.package === name && it.task === task)?.hash;
}

/** Where this machine notes the passes that the shared cache still lacks when a run ends. A run that went on though main
 *  had changed what it rests on notes none of its own. `ci`, whose machines last no longer than their run, has none. */
const owedHere = (): { readonly owed?: Owed } => {
  if (inCi) return {};
  const owed = owedOn(ROOT);
  return { owed: letting.includes(BEHIND_MAIN) ? { ...owed, add: () => false } : owed };
};

/** What the totals say of the shared cache. `whenAsked` is what it did before the tests ran. */
function ofShared({ counts, trouble }: Relay, whenAsked = ""): string[] {
  const why = trouble();
  const times = counts.failures > 0 ? `failed ${counts.failures} times while the tests ran` : "didn't take every pass";
  return [
    ...(counts.handedUp > 0
      ? [`${counts.handedUp} passes of earlier runs here that it had lacked, handed up now`]
      : []),
    ...(why === null ? [] : [`the shared cache ${times} (${why})${whenAsked}`]),
  ];
}

/** Offers the shared cache what earlier runs noted, after a command that has no relay of its own. */
async function handUpOwed(): Promise<void> {
  const [store, { owed }] = [storeOf(process.env), owedHere()];
  if (store === null || owed === undefined || owed.all().length === 0) return;
  const rules = { barred: () => false, changed: () => false };
  const relay = await startRelay(ownPasses(ROOT), store, rules, Date.now, { owed });
  await relay.handUp();
  await relay.stop();
  for (const line of ofShared(relay)) console.log(line);
}

/** One test file or check program, or several (single.ts). */
async function once(turbo: string, words: readonly string[]): Promise<number> {
  const shared = patientStore(storeOf(process.env));
  const stores = [ownPasses(ROOT), ...(shared === null ? [] : [shared])];
  const failures = failuresOn(ROOT);
  /** The failure of its package's whole suite in which a test file failed. */
  const withSuite = new Map<string, { readonly hash: string; readonly file: string; readonly failure: Failure }>();
  let again: string[] = [];
  // pnpm runs this from the root, and says where it was asked for.
  const code = await runSingly(ROOT, process.env.INIT_CWD ?? process.cwd(), words, {
    stores,
    withAll: async (folder, file) => {
      const hash = suiteHash(turbo, folder, file);
      const failure = hash === undefined ? null : failures.of(hash);
      if (hash !== undefined && failure?.files?.includes(file))
        withSuite.set(join(ROOT, folder, file), { hash, file, failure });
      return hash !== undefined && isHeld(hash, stores, folder === CANON ? isFilePass : isSuitePass);
    },
    stops: async (due) => {
      const its = due.map(({ name, file, hash }) => ({
        name,
        failure: failures.of(hash) ?? withSuite.get(file)?.failure ?? null,
      }));
      again = its.flatMap(({ name, failure }) => (failure === null ? [] : [name]));
      const { lines, out } = await whyNot(its, shared?.gaveUp() ?? null, (names) =>
        programsBehind(
          ROOT,
          due.filter(({ name }) => names.includes(name)),
        ),
      );
      return { lines, out: due.filter(({ name }) => out.has(name)) };
    },
    passed: ({ hash, file, args }) => {
      failures.forget(hash);
      const suite = withSuite.get(file);
      // One narrowed by its arguments may have left out what failed.
      if (suite !== undefined && args.length === 0) failures.forget(suite.hash, suite.file);
    },
    failed: ({ hash }, log) => failures.keep(hash, { at: new Date().toISOString(), log }),
  });
  if (again.length > 0 && reason !== "") console.log(againLine(again));
  if (shared !== null && shared.gaveUp() === null) await handUpOwed();
  return code;
}

/** Runs the canon tool's tests, which have their own lockfile and modules, unless they passed on the same code, or nothing
 *  that they rest on has changed since the commit `base`. They count the machine's programs, so they are `ci`'s to run. */
async function checkCanon(base = ""): Promise<number> {
  const isSame = (...places: string[]): boolean =>
    spawnSync("git", ["diff", "--quiet", base, "--", ...places], { cwd: ROOT, stdio: "ignore" }).status === 0;
  if (hasCommit(base) && isSame(CANON, ".node-version") && !settingsChanged(ROOT, base)) {
    console.log("The canon tool's tests did not run: nothing they rest on has changed.");
    return 0;
  }
  const shared = patientStore(storeOf(process.env));
  const stores = [ownPasses(ROOT), ...(shared === null ? [] : [shared])];
  if (!inCi && !(await isHeld(canonHash(), stores))) {
    console.log("The canon tool's tests did not run: they are left to ci. One file: pnpm once tools/canon/test/<file>");
    return 0;
  }
  const touched = watchOf(ROOT);
  const env = environment(ROOT, process.env);
  const npm = (args: readonly string[], given: NodeJS.ProcessEnv): number =>
    spawnSync("npm", args, { cwd: join(ROOT, CANON), stdio: "inherit", env: given }).status ?? 1;
  const code = await runOnce(
    canonHash(),
    stores,
    () => touched().length > 0,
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
  if (reason === "" && letting.some((word: string) => word.startsWith(AGAIN))) {
    console.error(`Say the cause outside the code: ${AGAIN}"<the cause>"`);
    return 1;
  }
  if (verb === "canon") return checkCanon(rest[0]);
  const turbo = join(ROOT, "node_modules/.bin/turbo");
  if (verb === "once") {
    return areInstalled() ? once(turbo, rest) : 1;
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
  const bearing = bearingOn(ROOT, packagesOf(ROOT), (folder) => beneath.get(folder) ?? "", relyingOnNone);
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
  // One task for each processor in `ci`, whose shares mix heavy suites with light ones, and one for two on a worker's
  // machine: more at once, each running several files, slow a single step of a test past the 30 seconds the platform
  // allows one storage operation.
  const atOnce = asked.some((word) => word.startsWith("--concurrency")) ? [] : [`--concurrency=${inCi ? 100 : 50}%`];
  const args = [...asked.flatMap(withParts), ...atOnce];
  const own = environment(ROOT, process.env);
  let replaced = writeBeneath(ROOT, beneath);
  if (args.some((arg) => /^(--dry|--graph|--help$|-h$)/.test(arg))) return bare(["run", ...args], own);

  if (!areInstalled()) return 1;

  const start = Date.now();
  const reaches = undeclaredReaches(ROOT);
  const planned = plannedOf(turbo, args, own);
  // The hashes hold the lists (beneath.ts) as they stood until now, and no test reads one: what another run in this
  // checkout writes there from here on, as one that waits for its turn does, bears on none of what is planned.
  const early = replaced();
  /** What changed since the watch began, with the lists that another run wrote anew before the hashes were taken. */
  const moved = (): string[] => [...touched(), ...early];
  const unknown = verb === "these" ? rest.filter((id) => !planned.some(({ taskId }) => taskId === id)) : [];
  if (unknown.length > 0) throw new Error(`no such task here: ${unknown.join(", ")}`);
  const byHash = new Map(planned.map((it) => [it.hash, it]));
  /** Whether a file that changed since the watch began bears on the task of that hash; one that wasn't planned was hashed
   *  since then, and any does. */
  const changed = (hash: string, now = moved()): boolean => {
    const it = byHash.get(hash);
    if (it === undefined) return now.length > 0 || replaced().length > 0;
    return now.some((file) => bearing.onTask(it.directory, it.task, file));
  };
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
  const patient = patientStore(store);
  const stores = [ownPasses(ROOT), ...(patient === null ? [] : [patient])];
  // This looks once, for all of them together and within seconds of the watch's beginning: any change stops it.
  const { carried, lacking } = await carryOver(
    ROOT,
    turbo,
    commits,
    relyingOnNone ? [] : tests,
    stores,
    () => moved().length > 0,
  );
  if (verb === "carry") {
    if (patient !== null && patient.gaveUp() !== null) {
      console.error(`The record of passes can't be reached (${patient.gaveUp()}).`);
      return 1;
    }
    for (const { task, hash, commit } of carried.values())
      console.log(`carried: ${task}, from ${hash} at ${commit.slice(0, 8)}`);
    for (const it of lacking) console.log(`no pass to carry: ${it.package}#${it.task}`);
    console.log(
      `${carried.size} passes carried over; ${lacking.length} of ${tests.length} tests have none and will run`,
    );
    return 0;
  }
  const rules = { barred: (hash: string) => barred.has(hash), changed };
  const relay = await startRelay(ownPasses(ROOT), store, rules, Date.now, owedHere());

  const looked = await relay.lookUp(
    planned.map(({ hash }) => hash),
    patient,
    inCi,
  );
  const missing = planned.filter(({ hash }) => looked.lacking.has(hash) || looked.unanswered.has(hash));
  // A suite whose files have each passed on their own has passed; of the others, those files needn't run. A run that
  // relies on no contract counts more beneath a package than its files' own hashes do.
  const counted = relyingOnNone ? [] : missing.filter((it) => /^test(:|$)/.test(it.task) && !barred.has(it.hash));
  const known = counted.length === 0 ? null : knownOf(ROOT, beneath);
  const filesIn = new Map<string, readonly TestFile[]>(
    counted.map((it) => [it.taskId, known === null ? [] : restsOfFiles(ROOT, it, known)]),
  );
  // First whether any file of a suite has passed by itself, so that Cloudflare, which bounds how often a worker's machine
  // may ask, is asked for each file of those suites alone.
  const all = [...filesIn.values()].flat();
  const marks = await relay.lookUp(
    all.map(({ common = "" }) => common),
    patient,
    inCi,
    isMark,
  );
  const worthAsking = all.filter(({ common = "" }) => !marks.lacking.has(common) && !marks.unanswered.has(common));
  const ofFiles = await relay.lookUp(
    worthAsking.map(({ hash }) => hash),
    patient,
    inCi,
    isFilePass,
  );
  const missedFiles = all.filter(({ common = "" }) => marks.unanswered.has(common)).length + ofFiles.unanswered.size;
  const heldFiles = new Set(
    worthAsking.flatMap(({ hash }) => (ofFiles.lacking.has(hash) || ofFiles.unanswered.has(hash) ? [] : [hash])),
  );
  const lacks = ({ hash }: { readonly hash: string }): boolean => !heldFiles.has(hash);
  const marked = new Set<string>();
  let shareable = inCi ? Number.POSITIVE_INFINITY : FILES_SHARED;
  const giveFile = async ({ hash, common }: { readonly hash: string; readonly common?: string | undefined }) => {
    const isShared = shareable > 0;
    if (common !== undefined && !marked.has(common))
      await relay.give(common, new TextEncoder().encode(SOME_PASSED), isShared);
    if (common !== undefined) marked.add(common);
    await relay.give(hash, new TextEncoder().encode(FILE_PASS), isShared);
    shareable -= 1;
  };
  const byFiles: string[] = [];
  const keepSuite = async (it: (typeof planned)[number], ran: number): Promise<void> => {
    const files = filesIn.get(it.taskId) ?? [];
    const line = `${it.taskId}: ${files.length - ran} of ${files.length} test files had passed before by themselves, ${ran} ran`;
    byFiles.push(line);
    if (changed(it.hash)) return;
    const names = files.map(({ hash, name }) => `  ${name}, under ${hash}`).join("\n");
    await relay.give(it.hash, passOf(it, `Every test file passed by itself on this code:\n${names}\n`));
  };
  const complete = missing.filter(({ taskId }) => {
    const files = filesIn.get(taskId) ?? [];
    return files.length > 0 && !files.some(lacks);
  });
  for (const it of complete) await keepSuite(it, 0);
  const due = missing.filter((it) => !complete.includes(it));
  const missed = due.filter(({ hash }) => looked.unanswered.has(hash)).length;
  const unknownLine = `the record of passes gave no answer for ${missed} of ${planned.length} tasks${missedFiles > 0 ? ` and ${missedFiles} test files` : ""} (${patient?.gaveUp()}): what it holds of these is not known, and they run`;

  if (verb === "since" && inCi && process.env.GITHUB_OUTPUT) {
    const shares = sharesOf(ROOT, due);
    const split = shares.length > 1;
    const include = shares.map((tasks, at) => ({ share: at + 1, tasks: tasks.join(" ") }));
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `split=${split}\n${split ? `shares=${JSON.stringify({ include })}\n` : ""}`,
    );
    if (split) {
      await relay.stop();
      const line = `${planned.length - due.length} of ${planned.length} tasks had passed before; the other ${due.length} are shared out over ${shares.length} machines (${shares.map((tasks) => tasks.length).join(", ")}).`;
      console.log(carried.size > 0 ? `${line} ${carried.size} passes were carried over.` : line);
      if (missed + missedFiles > 0) console.log(`::warning::${unknownLine}`);
      if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`);
      return 0;
    }
  }

  // What counts the machine's programs would run here and in `ci` again, whose machine has others.
  const onMachine = inCi || relyingOnNone ? new Set<string>() : restingOnMachine(ROOT);
  const left = due.filter(({ taskId }) => onMachine.has(taskId));
  const leftLine = `left to ci, since a pass here wouldn't count there (they rest on the machine's programs): ${left.map(({ taskId }) => taskId).join(", ")}`;
  const toRun = due.filter((it) => !left.includes(it));
  const failures = failuresOn(ROOT);
  const suites = toRun.filter((it) => isTest(it.task));
  // Of a suite's files those that failed on this code are left out, by themselves or in it. A failure of the suite is over
  // once each file that it names has passed.
  const missingIn = (id: string): readonly TestFile[] => (filesIn.get(id) ?? []).filter(lacks);
  const badIn = new Map<string, readonly TestFile[]>();
  const its = suites.map(({ taskId, hash, directory }) => {
    const suite = failures.of(hash);
    const bad = missingIn(taskId).filter(
      (file) =>
        failures.of(file.hash) !== null || suite?.files?.some((each) => file.name === `${directory}/${each}`) === true,
    );
    badIn.set(taskId, bad);
    const isOver = bad.length === 0 && (filesIn.get(taskId) ?? []).length > 0 && (suite?.files ?? []).length > 0;
    return { name: taskId, failure: failures.of(bad[0]?.hash ?? "none") ?? (isOver ? null : suite) };
  });
  const { lines, isStopped, out } = await whyNot(
    its,
    toRun.some(({ hash }) => looked.unanswered.has(hash)) || missedFiles > 0
      ? (patient?.gaveUp() ?? "it answered with what is no pass")
      : null,
    async (names) =>
      relyingOnNone
        ? []
        : suitesBehind(
            ROOT,
            turbo,
            suites.filter(
              ({ taskId }) => names.includes(taskId) || (badIn.get(taskId) ?? []).length < missingIn(taskId).length,
            ),
          ),
  );
  // The files left of a suite of which some have passed, or failed, run by themselves, before Turborepo does the rest.
  const [apart, failedApart] = [new Set<string>(), [] as string[]];
  const leftIn = (id: string): readonly TestFile[] =>
    out.has(id)
      ? missingIn(id).filter((file) => badIn.get(id)?.length && !badIn.get(id)?.includes(file))
      : missingIn(id);
  // Whoever had to wait looks everything up again: the run before it may have passed the same, or a file have changed.
  if (!inCi && !isStopped && suites.some(({ taskId }) => !out.has(taskId) || leftIn(taskId).length > 0))
    if (await takeTurn(ROOT, words.join(" "))) {
      await relay.stop();
      return main([verb, ...rest]);
    }
  for (const line of lines) console.error(line);
  // Only now, so that it takes nothing from what the lookups may ask.
  if (patient?.gaveUp() === null) await relay.handUp();
  const partly = isStopped
    ? []
    : suites.filter(({ taskId: id }) =>
        out.has(id) ? leftIn(id).length > 0 : filesIn.get(id)?.some((file) => !lacks(file)),
      );
  if (partly.length > 0) {
    const jobs = partly.flatMap(({ taskId }) =>
      leftIn(taskId).map((each) => ({ ...each, taskId, args: [], isSure: true })),
    );
    const codes = await runDue(
      ROOT,
      jobs,
      {
        passed: async (file) => {
          failures.forget(file.hash);
          await giveFile(file);
        },
        failed: ({ hash }, log) => {
          if (!inCi && touched().length === 0) failures.keep(hash, { at: new Date().toISOString(), log });
        },
        changed: (its) => touched().some((file) => bearing.onFile(its, file)),
      },
      true,
    );
    for (const it of partly) {
      const own = codes.filter((_, at) => jobs[at]?.taskId === it.taskId);
      const isPassed = own.every((code) => code === 0);
      if (!isPassed) failedApart.push(it.taskId);
      else if (!out.has(it.taskId)) await keepSuite(it, own.length);
      if (!isPassed || changed(it.hash)) apart.add(it.taskId);
    }
  }
  const going = planned.filter((it) => !left.includes(it) && !out.has(it.taskId) && !apart.has(it.taskId));
  const apartLine = `failed, file by file (above): ${failedApart.join(", ")}`;
  if (isStopped || going.length === 0) {
    await relay.stop();
    if (left.length > 0) console.log(leftLine);
    for (const line of [...byFiles, ...(inCi ? [] : ofShared(relay))]) console.log(line);
    if (failedApart.length > 0) console.log(`FAILED: ${apartLine}`);
    else if (!isStopped) console.log("Nothing else to run.");
    if (inCi && missed + missedFiles > 0) console.log(`::warning::${unknownLine}`);
    return isStopped || out.size > 0 || failedApart.length > 0 ? 1 : 0;
  }
  if (left.length > 0 || out.size > 0 || apart.size > 0)
    args.splice(0, args.length, ...going.map(({ taskId }) => taskId), ...flagsOf(args));

  const log = join(ROOT, ".turbo", `check-${start}.log`);
  mkdirSync(dirname(log), { recursive: true });
  const file = createWriteStream(log);
  // Turborepo's own folder would take every pass, whatever the relay says of it.
  const flags = ["--cache=remote:rw", "--summarize", "--output-logs=new-only", "--log-order=grouped"];
  // Turborepo takes the hashes anew: they are to be those planned, whatever another run wrote meanwhile.
  replaced = writeBeneath(ROOT, beneath);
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
  file.end();

  const ending: Ending = {
    code: status,
    planned: going.length,
    fromMachine: relay.fromMachine,
    signal,
    hasFailedApart: out.size > 0 || failedApart.length > 0,
  };
  const written = said.match(/^\s*Summary:\s+(\S+\.json)\s*$/m)?.[1];
  if (written === undefined) {
    await relay.stop();
    process.stdout.write(said);
    console.log(signal === null ? "FAILED: Turborepo gave no summary" : `CUT OFF by ${signal}`);
    return codeOf(null, ending) || 1;
  }
  const summary = JSON.parse(readFileSync(written, "utf8")) as Summary;
  rmSync(written);
  const code = codeOf(summary, ending);

  // What changes from here on, no test has read.
  const now = moved();
  // A failure is remembered only where all the code stood still: it may come from what no hash counts, such as code half
  // written behind a contract, and would then keep the test from running on what is mended.
  if (!inCi && signal === null)
    for (const { taskId, hash, cache, execution, logFile } of summary.tasks)
      if (isTest(taskId.split("#")[1] ?? "") && cache.status !== "HIT" && !barred.has(hash)) {
        if (execution?.exitCode === 0 && !changed(hash, now)) failures.forget(hash);
        if (!isFailure(execution?.exitCode ?? null) || now.length > 0 || changed(hash, now)) continue;
        const text = readFileSync(join(ROOT, logFile), "utf8");
        if (saysFailed(text)) failures.keep(hash, { at: new Date().toISOString(), log, files: filesFailedIn(text) });
      }

  // What a suite's run says of each of its files is kept too, so that a change to one runs that one again and no other.
  if (signal === null) {
    const passed = summary.tasks.flatMap(({ taskId, cache, execution, logFile }) => {
      const suite = suites.find((it) => it.taskId === taskId);
      const files = filesIn.get(taskId) ?? [];
      if (suite === undefined || files.length < 2 || cache.status === "HIT" || execution === undefined) return [];
      return execution.exitCode === 0 ? files : passedIn(readFileSync(join(ROOT, logFile), "utf8"), suite, files);
    });
    for (const each of passed) if (!now.some((file) => bearing.onFile(each, file))) await giveFile(each);
  }

  await relay.stop();
  const { kept, withheld } = relay.counts;
  const notes = store
    ? [`${kept} new passes kept for everyone, by ${store.name}`]
    : ["no shared cache here: only this machine's own passes were used"];
  if (carried.size > 0)
    notes.push(
      `${carried.size} passes carried over from ${[...new Set([...carried.values()].map(({ commit }) => commit.slice(0, 8)))].join(" and ")}, each with a note that says so`,
    );
  if (withheld > 0)
    notes.push(`${withheld} passes not kept: something they rest on changed while they ran, or isn't declared`);
  if (left.length > 0) notes.push(leftLine);
  notes.push(...byFiles);
  if (failedApart.length > 0) notes.push(apartLine);
  if (out.size > 0) notes.push(`not run, since it had failed on exactly this code (above): ${[...out].join(", ")}`);
  const again = reason === "" ? [] : its.flatMap(({ name, failure }) => (failure === null ? [] : [name]));
  if (again.length > 0 && !inCi) notes.push(againLine(again));
  if (missed + missedFiles > 0) notes.push(unknownLine);
  notes.push(...ofShared(relay, missed > 0 ? "" : "; before that it had answered for all of them"));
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
  if (inCi && missed + missedFiles > 0) console.log(`::warning::${unknownLine}`);
  if (inCi && relay.trouble() !== null) console.log(`::warning::The build cache failed: ${relay.trouble()}`);
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\`\`\`\n${totals.join("\n")}\n\`\`\`\n`);
  return code;
}

process.exitCode = await main(process.argv.slice(2).filter((word: string) => !isLetting(word)));
