// Runs, in workerd and by themselves, the cases of a due date whose way to a calendar isn't known to hold.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/doubtful-lines.cases.ts", import.meta.url));
