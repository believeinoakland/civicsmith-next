// How a large run of `ci` is shared out over machines. What each suite takes isn't known beforehand, so the size of its
// tests' code stands for it: over all the suites that comes within about a tenth of the best division there is.

import { statSync } from "node:fs";
import { join } from "node:path";
import { CODE, leavesOut, packagesOf } from "./packages.ts";

type Planned = { readonly taskId: string; readonly package: string; readonly task: string };

const MACHINES = 4;
/** How long suites run for each byte of their code, how long the least takes, and a type check, in seconds, measured in
 *  runs of December 2026 with as many side by side as the machine has processors. */
const SECONDS_A_BYTE = 0.0004;
const LEAST = 5;
const TYPE_CHECK = 3;
/** The least work that is worth a machine of its own, which takes about 45 seconds to set up and be waited for: a
 *  minute's run and more, four side by side. */
const WORTH_A_MACHINE = 250;

/** The tasks in as many shares as they are worth machines, each task in one of them, the longest dealt first and always
 *  to the least laden. The type checks stay together, since one takes what those beneath it write. */
export function sharesOf(root: string, tasks: readonly Planned[]): string[][] {
  const packages = new Map(packagesOf(root).map((each) => [each.manifest.name, each]));
  const secondsOf = ({ package: name, task }: Planned): number => {
    const of = packages.get(name);
    const code = (of?.files ?? []).filter((file) => file.startsWith(`${of?.folder}/test/`) && CODE.test(file));
    const its = of === undefined ? [] : code.filter((file) => !leavesOut(of, task, file));
    return LEAST + SECONDS_A_BYTE * its.reduce((sum, file) => sum + statSync(join(root, file)).size, 0);
  };
  const checks = tasks.filter(({ task }) => task === "typecheck");
  const loads = [
    ...(checks.length > 0 ? [{ tasks: checks, seconds: TYPE_CHECK * checks.length }] : []),
    ...tasks.flatMap((each) => (each.task === "typecheck" ? [] : [{ tasks: [each], seconds: secondsOf(each) }])),
  ].sort((a, b) => b.seconds - a.seconds);
  const all = loads.reduce((sum, { seconds }) => sum + seconds, 0);
  const machines = Math.max(1, Math.min(MACHINES, Math.floor(all / WORTH_A_MACHINE)));
  const shares = Array.from({ length: machines }, () => ({ tasks: [] as string[], seconds: 0 }));
  for (const load of loads) {
    const least = shares.reduce((a, b) => (b.seconds < a.seconds ? b : a));
    least.tasks.push(...load.tasks.map(({ taskId }) => taskId));
    least.seconds += load.seconds;
  }
  return shares.map((share) => share.tasks).filter((share) => share.length > 0);
}
