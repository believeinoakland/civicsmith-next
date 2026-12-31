// One test file, or one check program with its arguments, run only where something it rests on has changed since it last
// passed (rests.ts). It is the way for whatever isn't a package's whole suite, so that nothing is run by hand past the
// record of passes.

import { spawn } from "node:child_process";
import { createWriteStream, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { bearingOn } from "./bears.ts";
import { watchOf } from "./changes.ts";
import { isFailure, saysFailed } from "./failures.ts";
import { environment } from "./machine.ts";
import { isHeld, keepIn } from "./once.ts";
import { undeclaredReaches } from "./reaches.ts";
import { knownOf, packageOf, partsIn, restsOf } from "./rests.ts";
import { isMark, SOME_PASSED, type Store } from "./stores.ts";

const TEST = /\.test\.(ts|mjs|js)$/;
/** How many parts of one program run at once. */
const AT_ONCE = 2;

type Job = { readonly file: string; readonly args: readonly string[]; readonly name: string };

/** The jobs that the words ask for: each test file named is one, and so is each part of a program that has parts. */
function jobsOf(root: string, from: string, words: readonly string[]): Job[] {
  const place = (word: string): string =>
    [resolve(from, word), resolve(root, word)].find((path) => existsSync(path)) ?? "";
  const isTest = (word: string): boolean => TEST.test(word) && place(word) !== "";
  const [first = ""] = words;
  if (place(first) === "") throw new Error(`there is no file ${first || "named: pnpm once <file> [arguments]"}`);
  const files = isTest(first) ? words.filter(isTest) : [first];
  const args = isTest(first) ? words.filter((word) => !isTest(word)) : words.slice(1);
  return files.flatMap((word) => {
    const file = place(word);
    const parts = args.some((arg) => arg.startsWith("--part=")) ? [] : partsIn(readFileSync(file, "utf8"));
    const each = parts.length === 0 ? [args] : parts.map((_, at) => [...args, `--part=${at + 1}`]);
    return each.map((its) => ({ file, args: its, name: [relative(root, file), ...its].join(" ") }));
  });
}

/** The folder of the package whose test this is. */
const folderOf = (root: string, file: string): string | undefined => {
  const folder = relative(root, file).match(/^(?:packages\/[^/]+\/[^/]+|tools\/[^/]+)(?=\/)/)?.[0];
  const isOne = TEST.test(file) && folder !== undefined && existsSync(join(root, folder, "package.json"));
  return isOne ? folder : undefined;
};

/** What has no pass yet, by the hash of all that it rests on. */
export type Due = Job & {
  readonly hash: string;
  /** Whether that is known to be all it rests on, so that its pass, or its failure, may be kept. */
  readonly isSure: boolean;
  /** When each file that counts last changed. */
  readonly times: string;
  /** Those files. */
  readonly files: readonly string[];
  /** Of a package's test file, the hash that tells whether any of the package has passed (rests.ts). */
  readonly common?: string | undefined;
};
export type Ways = {
  readonly stores: readonly Store[];
  /** Whether the whole suite of a test file's package has passed as the code stands: then its files have too. */
  readonly withAll: (folder: string, file: string) => Promise<boolean>;
  /** Which of what is due may not run now, and why, in lines. */
  readonly stops?: (
    due: readonly Due[],
  ) => Promise<{ readonly lines: readonly string[]; readonly out: readonly Due[] }>;
  /** Told of each that failed on code that stood still, with the file that holds what it said. */
  readonly failed?: (due: Due, log: string) => void;
  /** Told of each that passed on code that stood still. */
  readonly passed?: (due: Due) => void;
};

/** Runs what the words ask for, each unless it passed on all that it rests on, and answers the exit code. All of it is
 *  looked up before the first runs. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export async function runSingly(
  root: string,
  from: string,
  words: readonly string[],
  { stores, withAll, stops, failed = () => {}, passed = () => {} }: Ways,
): Promise<number> {
  const touched = watchOf(root);
  const known = knownOf(root);
  const bearing = bearingOn(root, known.packages, known.beneath);
  const changed = (its: Pick<Due, "file" | "files">): boolean => touched().some((file) => bearing.onFile(its, file));
  const due: Due[] = [];
  for (const job of jobsOf(root, from, words)) {
    const { file, args, name } = job;
    const own = packageOf(root, file);
    const undeclared = own === undefined ? [] : [...undeclaredReaches(root, own.folder).values()].flat();
    const isSure = undeclared.length === 0;
    if (!isSure) console.log(`never kept, since it reads what it doesn't declare: ${undeclared.join("; ")}`);
    const { hash, times, files, common } = restsOf(root, file, args, undefined, known);
    const folder = folderOf(root, file);
    let isPassed = isSure && (await isHeld(hash, stores));
    // One kept before there were marks has none, and its package would run it again.
    if (isPassed && common !== undefined && !(await isHeld(common, stores, isMark))) await keepMark(common, stores);
    const isInSuite =
      isSure && !isPassed && folder !== undefined && (await withAll(folder, relative(join(root, folder), file)));
    // The suite's pass is of the code as it stands by now, this hash of what stood before.
    if (isInSuite && !changed({ file, files })) {
      await keepFile({ hash, common }, stores);
      isPassed = true;
    }
    if (isPassed) console.log(`passed already, nothing it rests on has changed: ${name}`);
    else due.push({ ...job, hash, times, files, common, isSure });
  }
  const { lines, out } = (due.length === 0 ? undefined : await stops?.(due)) ?? { lines: [], out: [] };
  for (const line of lines) console.error(line);
  const codes = await runDue(
    root,
    due.filter((each) => !out.includes(each)),
    {
      // A package's test may have failed on code half written behind a contract, which its hash doesn't count.
      failed: (its, log) => {
        if (its.common === undefined || touched().length === 0) failed(its, log);
      },
      passed: async (its) => {
        await keepFile(its, stores);
        passed(its);
      },
      changed,
    },
  );
  return Math.max(out.length > 0 ? 1 : 0, ...codes.map((code) => code ?? 1));
}

/** Keeps that some of a package have passed. It is no file's pass. */
const keepMark = (common: string, stores: readonly Store[]): Promise<void> =>
  keepIn(common, stores, new TextEncoder().encode(SOME_PASSED));

/** Keeps the pass of one of these, and with a package's test file that some of the package have passed. */
async function keepFile({ hash, common }: Pick<Due, "hash" | "common">, stores: readonly Store[]): Promise<void> {
  if (common !== undefined) await keepMark(common, stores);
  await keepIn(hash, stores);
}

type Told = {
  readonly passed: (due: Due) => void | Promise<void>;
  readonly failed: (due: Due, log: string) => void;
  /** Whether something that it rests on beside the files it counts has changed since its hash was taken. */
  readonly changed: (due: Due) => boolean;
};

/** Runs what is due, two at once, and answers each exit code: null where a signal ended it. `passed` is told of each that
 *  passed on code that stood still, to keep it. With `isQuiet` it shows only what one that didn't pass said. */
export async function runDue(
  root: string,
  due: readonly Due[],
  { passed, failed, changed }: Told,
  isQuiet = false,
): Promise<(number | null)[]> {
  const logs = join(root, ".turbo");
  mkdirSync(logs, { recursive: true });
  const begun = `once-${Date.now()}-${process.pid}`;
  // Nothing set on one machine alone reaches it, no key and no way out among them.
  const env = environment(root, process.env);
  const codes: (number | null)[] = [];
  const one = async (its: Due, log: string): Promise<number | null> => {
    const { file, args, name, hash, times, isSure } = its;
    const started = TEST.test(file) ? ["--test", "--test-reporter=spec", ...args, file] : [file, ...args];
    const child = spawn(process.execPath, ["--no-warnings", ...started], {
      cwd: join(root, folderOf(root, file) ?? ""),
      env,
      stdio: ["inherit", "pipe", "pipe"],
    });
    const written = createWriteStream(log);
    for (const [from, to] of [
      [child.stdout, process.stdout],
      [child.stderr, process.stderr],
    ] as const)
      from.on("data", (piece: Uint8Array) => {
        if (!isQuiet) to.write(piece);
        written.write(piece);
      });
    const code = await new Promise<number | null>((done) => child.on("close", done));
    await new Promise<void>((done) => written.end(done));
    if (isQuiet && code !== 0) process.stdout.write(readFileSync(log, "utf8"));
    const now = restsOf(root, file, args);
    if (now.hash !== hash || now.times !== times || changed(its))
      console.log(`not kept, since something it rests on changed while it ran: ${name}`);
    else if (isSure && code === 0) await passed(its);
    else if (isSure && isFailure(code) && (!TEST.test(file) || saysFailed(readFileSync(log, "utf8")))) failed(its, log);
    console.log(`${code === 0 ? "ran and passed" : code === null ? "CUT OFF" : "FAILED"}: ${name}`);
    return code;
  };
  const waiting = [...due.entries()];
  const next = async (): Promise<void> => {
    for (let job = waiting.shift(); job !== undefined; job = waiting.shift())
      codes[job[0]] = await one(job[1], join(logs, `${begun}-${job[0] + 1}.log`));
  };
  await Promise.all(Array.from({ length: AT_ONCE }, next));
  return codes;
}
