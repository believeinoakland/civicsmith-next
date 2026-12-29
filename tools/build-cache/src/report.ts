// What a run says when it is over: its totals, and only the failures of its tests.

/** The part of Turborepo's own summary of a run that is read here. */
export type Summary = {
  readonly tasks: readonly {
    readonly taskId: string;
    readonly hash: string;
    readonly command: string;
    readonly logFile: string;
    readonly cache: { readonly status: string };
    readonly execution?: { readonly startTime: number; readonly endTime: number; readonly exitCode: number | null };
  }[];
  readonly execution: { readonly startTime: number; readonly endTime: number };
};
type Task = Summary["tasks"][number];

/** How many of the slowest tasks are named, and the most lines shown of one failure. */
const SLOWEST = 8;
const LINES = 150;

const seconds = ({ execution }: Task): number =>
  execution === undefined ? 0 : (execution.endTime - execution.startTime) / 1000;
/** Whether a task runs anything, unlike `code`. */
export const isWork = ({ command }: Pick<Task, "command">): boolean => command !== "" && command !== "<NONEXISTENT>";
const failed = ({ cache, execution }: Task): boolean =>
  cache.status !== "HIT" && execution !== undefined && execution.exitCode !== 0;

/** How a run ended: Turborepo's exit code, how many tasks it was to run, the hashes found among this machine's own
 *  passes, and the signal that stopped it, if one did. */
export type Ending = {
  readonly code: number;
  readonly planned: number;
  readonly fromMachine: ReadonlySet<string>;
  readonly signal: string | null;
  /** Whether something that was asked for failed, or was left out since it had failed, without Turborepo running it. */
  readonly hasFailedApart?: boolean;
};

/** The exit code of a run. Turborepo leaves the tasks it was made to stop out of its summary and exits 0. */
export function codeOf(summary: Summary | null, { code, planned, signal, hasFailedApart = false }: Ending): number {
  if (signal !== null) return signal === "SIGINT" ? 130 : 143;
  const reached = summary?.tasks.filter((task) => isWork(task) && (task.cache.status === "HIT" || task.execution));
  return code === 0 && (hasFailedApart || (reached?.length ?? 0) < planned) ? 1 : code;
}

export function totalsOf(summary: Summary, ending: Ending): string[] {
  const tasks = summary.tasks.filter(isWork);
  const hits = tasks.filter(({ cache }) => cache.status === "HIT");
  const shared = hits.filter(({ hash }) => !ending.fromMachine.has(hash)).length;
  const ran = tasks.filter(({ cache, execution }) => cache.status !== "HIT" && execution !== undefined);
  const failures = ran.filter(failed);
  const code = codeOf(summary, ending);
  const all = Math.max(ending.planned, tasks.length);
  const said = ending.signal !== null ? `CUT OFF by ${ending.signal}` : code === 0 ? "Passed" : "FAILED";
  const notRun = all - hits.length - ran.length;
  const minutes = (summary.execution.endTime - summary.execution.startTime) / 60_000;
  const slowest = ran
    .filter((task) => seconds(task) >= 10)
    .sort((a, b) => seconds(b) - seconds(a))
    .slice(0, SLOWEST);
  return [
    `${said}: ${all} ${all === 1 ? "task" : "tasks"} in ${minutes.toFixed(1)} minutes`,
    `  ${hits.length} had passed before (${shared} from the shared cache, ${hits.length - shared} from this machine's)`,
    `  ${ran.length} ran, ${failures.length} failed${notRun > 0 ? `, ${notRun} not reached or not finished` : ""}`,
    ...failures.map((task) => `  failed: ${task.taskId}`),
    ...(slowest.length > 0
      ? [`  slowest: ${slowest.map((task) => `${task.taskId} ${Math.round(seconds(task))} s`).join(", ")}`]
      : []),
  ];
}

/** Reads a run's output line by line, and gives one line of its own for each suite that ends: what Node's test runner
 *  says of it, in the lines it closes with. Null for every other line. */
export function endsOf(): (line: string) => string | null {
  const counts = new Map<string, number>();
  return (line) => {
    const [, name = "", task = "", what = "", said = ""] =
      line.match(/^@civicsmith\/([^\s:]+):(\S+): ℹ (tests|fail|cancelled|duration_ms) ([\d.]+)$/) ?? [];
    if (what === "") return null;
    const suite = `${name} ${task}`;
    if (what !== "duration_ms") {
      counts.set(`${suite} ${what}`, Number(said));
      return null;
    }
    // Node counts apart, as cancelled, a test that its time limit ended or that never settled.
    const failures = (counts.get(`${suite} fail`) ?? 0) + (counts.get(`${suite} cancelled`) ?? 0);
    const passed = failures === 0 ? "passed" : `FAILED (${failures})`;
    return `${passed}: ${suite}, ${counts.get(`${suite} tests`) ?? 0} tests, ${Math.round(Number(said) / 1000)} s`;
  };
}

/** Each failed task's own failures: what Node's test runner lists at its end, or else the end of the log. Of a long one
 *  it says that the rest is in `whole`, which holds the run's whole output. */
export function failuresOf(summary: Summary, read: (path: string) => string, whole: string): string {
  return summary.tasks
    .filter((task) => isWork(task) && failed(task))
    .map((task) => {
      const log = read(task.logFile);
      const listed = log.lastIndexOf("✖ failing tests:");
      const lines = (listed < 0 ? log : log.slice(listed)).trimEnd().split("\n");
      const shown = listed < 0 ? lines.slice(-LINES) : lines.slice(0, LINES);
      const more = lines.length > shown.length ? `\n(${lines.length - shown.length} more lines in ${whole})` : "";
      return `--- ${task.taskId}\n${shown.join("\n")}${more}\n\n`;
    })
    .join("");
}
