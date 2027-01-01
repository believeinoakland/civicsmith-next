// Runs, in workerd and by itself, the case of the day on which a version is stated to begin.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/first-day.cases.ts", import.meta.url));
