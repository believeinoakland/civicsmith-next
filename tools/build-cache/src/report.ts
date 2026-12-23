// What a run says when it is over: its totals, and only the failures of its tests.

/** The part of Turborepo's own summary of a run that is read here. */
export type Summary = {
  readonly tasks: readonly {
    readonly taskId: string;
    readonly hash: string;
    readonly command: string;
    readonly logFile: string;
    readonly cache: { readonly status: string; readonly source?: string };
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
const isWork = ({ command }: Task): boolean => command !== "" && command !== "<NONEXISTENT>";
const failed = ({ cache, execution }: Task): boolean =>
  cache.status !== "HIT" && execution !== undefined && execution.exitCode !== 0;

export function totalsOf(summary: Summary, code: number): string[] {
  const tasks = summary.tasks.filter(isWork);
  const hits = tasks.filter(({ cache }) => cache.status === "HIT");
  const shared = hits.filter(({ cache }) => cache.source === "REMOTE").length;
  const ran = tasks.filter(({ cache, execution }) => cache.status !== "HIT" && execution !== undefined);
  const failures = ran.filter(failed);
  const notRun = tasks.length - hits.length - ran.length;
  const minutes = (summary.execution.endTime - summary.execution.startTime) / 60_000;
  const slowest = ran
    .filter((task) => seconds(task) >= 10)
    .sort((a, b) => seconds(b) - seconds(a))
    .slice(0, SLOWEST);
  return [
    `${code === 0 ? "Passed" : "FAILED"}: ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"} in ${minutes.toFixed(1)} minutes`,
    `  ${hits.length} had passed before (${shared} from the shared cache, ${hits.length - shared} from this machine's)`,
    `  ${ran.length} ran, ${failures.length} failed${notRun > 0 ? `, ${notRun} not reached` : ""}`,
    ...failures.map((task) => `  failed: ${task.taskId}`),
    ...(slowest.length > 0
      ? [`  slowest: ${slowest.map((task) => `${task.taskId} ${Math.round(seconds(task))} s`).join(", ")}`]
      : []),
  ];
}

/** Each failed task's own failures: what Node's test runner lists at its end, or else the end of the log. */
export function failuresOf(summary: Summary, read: (path: string) => string): string {
  return summary.tasks
    .filter((task) => isWork(task) && failed(task))
    .map((task) => {
      const log = read(task.logFile);
      const listed = log.lastIndexOf("✖ failing tests:");
      const lines = (listed < 0 ? log : log.slice(listed)).trimEnd().split("\n");
      const shown = listed < 0 ? lines.slice(-LINES) : lines.slice(0, LINES);
      const more =
        lines.length > shown.length ? `\n(${lines.length - shown.length} more lines in ${task.logFile})` : "";
      return `--- ${task.taskId}\n${shown.join("\n")}${more}\n\n`;
    })
    .join("");
}
