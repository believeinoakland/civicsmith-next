// Runs, in workerd and by itself, the cases of who is told that a date passed.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/history-told.cases.ts", import.meta.url));
