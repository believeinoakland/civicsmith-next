// One test file, or one check program with its arguments, run only where something it rests on has changed since it last
// passed (rests.ts). It is the way for whatever isn't a package's whole suite, so that nothing is run by hand past the
// record of passes.

import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { environment } from "./machine.ts";
import { runOnce } from "./once.ts";
import { undeclaredReaches } from "./reaches.ts";
import { packageOf, partsIn, restsOf } from "./rests.ts";
import type { Store } from "./stores.ts";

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

/** Runs what the words ask for, each unless it passed on all that it rests on, and answers the exit code. `withAll` says
 *  whether the whole suite of a test file's package has passed as the code stands: then its files have too. */
// canon:6arkxn — A test that has passed is not run again until one of its inputs changes
export async function runSingly(
  root: string,
  from: string,
  words: readonly string[],
  stores: readonly Store[],
  withAll: (folder: string, file: string) => Promise<boolean>,
): Promise<number> {
  // Nothing set on one machine alone reaches it, no key and no way out among them.
  const env = environment(root, process.env);
  let worst = 0;
  const one = async ({ file, args, name }: Job): Promise<void> => {
    const folder = relative(root, file).match(/^(?:packages\/[^/]+\/[^/]+|tools\/[^/]+)(?=\/)/)?.[0];
    const isTest = TEST.test(file);
    const already = () => console.log(`passed already, nothing it rests on has changed: ${name}`);
    const own = packageOf(root, file);
    const undeclared = own === undefined ? [] : [...undeclaredReaches(root, own.folder).values()].flat();
    if (undeclared.length > 0)
      console.log(`never kept, since it reads what it doesn't declare: ${undeclared.join("; ")}`);
    const kept = undeclared.length > 0 ? [] : stores;
    const before = restsOf(root, file, args);
    const isPackage = isTest && folder !== undefined && existsSync(join(root, folder, "package.json"));
    let isWithAll = false;
    const changed = (): boolean => {
      const now = restsOf(root, file, args);
      const has = now.hash !== before.hash || now.times !== before.times;
      if (has) console.log(`not kept, since something it rests on changed while it ran: ${name}`);
      return has;
    };
    const code = await runOnce(before.hash, kept, changed, async () => {
      if (isPackage && undeclared.length === 0 && (await withAll(folder, relative(join(root, folder), file)))) {
        isWithAll = true;
        return 0;
      }
      const started = isTest ? ["--test", "--test-reporter=spec", ...args, file] : [file, ...args];
      const cwd = isPackage ? join(root, folder) : root;
      const child = spawn(process.execPath, ["--no-warnings", ...started], { cwd, env, stdio: "inherit" });
      return new Promise((done) => child.on("close", (status) => done(status ?? 1)));
    });
    if (code === null || isWithAll) already();
    else console.log(`${code === 0 ? "ran and passed" : "FAILED"}: ${name}`);
    worst = Math.max(worst, code ?? 0);
  };
  const waiting = jobsOf(root, from, words);
  const next = async (): Promise<void> => {
    for (let job = waiting.shift(); job !== undefined; job = waiting.shift()) await one(job);
  };
  await Promise.all(Array.from({ length: AT_ONCE }, next));
  return worst;
}
