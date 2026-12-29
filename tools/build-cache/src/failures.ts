// The failures this machine has seen, by the hash of what failed, so that a test isn't run again on the very same code
// in hope of luck. They are kept in a folder of their own and for this machine alone: none is ever read as a pass, and
// none bars another machine, or `ci`.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { passesFolder } from "./once.ts";

export type Failure = {
  readonly at: string;
  /** The file that holds what it said. */
  readonly log: string;
  /** Of a package's suite, the test files that failed in it, by their paths in the package. */
  readonly files?: readonly string[];
};
export type Failures = {
  readonly of: (hash: string) => Failure | null;
  readonly keep: (hash: string, failure: Failure) => void;
  /** Forgets it once the same has passed after all; with `file`, once that file of the suite has. */
  readonly forget: (hash: string, file?: string) => void;
};

export function failuresOn(root: string): Failures {
  const folder = join(dirname(passesFolder(root)), "failures");
  const of = (hash: string): Failure | null => {
    try {
      return JSON.parse(readFileSync(join(folder, hash), "utf8")) as Failure;
    } catch {
      return null;
    }
  };
  const keep = (hash: string, failure: Failure): void => {
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, hash), JSON.stringify(failure));
  };
  return {
    of,
    keep,
    forget: (hash, file) => {
      const failure = file === undefined ? null : of(hash);
      const files = (failure?.files ?? []).filter((each) => each !== file);
      if (failure !== null && files.length > 0) keep(hash, { ...failure, files });
      else rmSync(join(folder, hash), { force: true });
    },
  };
}

/** Whether an exit code is that of a program that ended by itself and failed. One stopped by a signal has said nothing. */
export const isFailure = (code: number | null): boolean => code !== null && code !== 0 && code < 128;

/** Whether Node's test runner came to its end and counted a failure. One killed from outside says nothing of that, though
 *  suite.ts, which counts in every test's hash and so stays as it is, then exits as if a test had failed. */
export const saysFailed = (log: string): boolean => /^ℹ fail [1-9]\d*$/m.test(log);

/** The list of failures that Node's test runner ends with. A test may print the same words, but not later. */
const listIn = (log: string): string =>
  log.slice([...log.matchAll(/^✖ failing tests:$/gm)].at(-1)?.index ?? log.length);

/** The files in which tests failed, by a log of Node's test runner that says so without doubt: it came to its end, cut
 *  nothing off, and names a place for each failure. */
export function failingIn(log: string): string[] | undefined {
  const listed = listIn(log).split("\n").slice(1);
  if (listed.length === 0 || !/^ℹ cancelled 0$/m.test(log) || !saysFailed(log)) return undefined;
  const places = listed.flatMap((line) => line.match(/^test at (.+):\d+:\d+$/)?.[1] ?? []);
  return places.length > 0 && places.length === listed.filter((line) => line.startsWith("✖ ")).length
    ? [...new Set(places)]
    : undefined;
}

/** The test files that it names there. */
export const filesFailedIn = (log: string): string[] => [
  ...new Set([...listIn(log).matchAll(/^test at (\S+\.test\.[cm]?[jt]s):\d+/gm)].map(([, file = ""]) => file)),
];
