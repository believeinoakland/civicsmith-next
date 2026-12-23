// A slow package's tests in parts: each part is a task of Turborepo's own, so it passes, fails and is kept by itself.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** The parts of the package in `folder`, by name. Part `asking` is the script `test:asking`, which runs
 *  `test/asking.test.ts` alone, with the task of that name in the package's turbo.json. The script `test` runs every
 *  other test file, so a new one, or one whose part lacks its script or its task, is run there and never left out. */
export function partsOf(folder: string): string[] {
  const read = (name: string) =>
    existsSync(join(folder, name)) ? JSON.parse(readFileSync(join(folder, name), "utf8")) : {};
  const scripts: Record<string, string> = read("package.json").scripts ?? {};
  const tasks: Record<string, unknown> = read("turbo.json").tasks ?? {};
  return Object.keys(scripts).flatMap((task) => {
    const [, part = ""] = task.match(/^test:([a-z0-9-]+)$/) ?? [];
    return part !== "" && task in tasks && scripts[task]?.endsWith(`/build-cache/src/suite.ts ${part}`) ? [part] : [];
  });
}
