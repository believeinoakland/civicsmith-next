// The failures this machine has seen, by the hash of what failed, so that a test isn't run again on the very same code
// in hope of luck. They are kept in a folder of their own and for this machine alone: none is ever read as a pass, and
// none bars another machine, or `ci`.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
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
};

export function failuresOn(root: string): Failures {
  const folder = join(dirname(passesFolder(root)), "failures");
  return {
    of: (hash) => {
      try {
        return JSON.parse(readFileSync(join(folder, hash), "utf8")) as Failure;
      } catch {
        return null;
      }
    },
    keep: (hash, failure) => {
      mkdirSync(folder, { recursive: true });
      writeFileSync(join(folder, hash), JSON.stringify(failure));
    },
  };
}

/** Whether an exit code is that of a program that ended by itself and failed. One stopped by a signal has said nothing. */
export const isFailure = (code: number | null): boolean => code !== null && code !== 0 && code < 128;

/** The files in which tests failed, by a log of Node's test runner that says so without doubt: it came to its end, cut
 *  nothing off, and names a place for each failure. */
export function failingIn(log: string): string[] | undefined {
  const at = log.lastIndexOf("✖ failing tests:");
  if (at < 0 || !/^ℹ cancelled 0$/m.test(log) || !/^ℹ fail [1-9]\d*$/m.test(log)) return undefined;
  const listed = log.slice(at).split("\n").slice(1);
  const places = listed.flatMap((line) => line.match(/^test at (.+):\d+:\d+$/)?.[1] ?? []);
  return places.length > 0 && places.length === listed.filter((line) => line.startsWith("✖ ")).length
    ? [...new Set(places)]
    : undefined;
}

/** The test files that Node's test runner names in the list of failures that it ends with. */
export const filesFailedIn = (log: string): string[] => [
  ...new Set(
    [
      ...log.slice(Math.max(0, log.lastIndexOf("✖ failing tests:"))).matchAll(/\btest at (\S+\.test\.[cm]?[jt]s):\d+/g),
    ].map(([, file = ""]) => file),
  ),
];
