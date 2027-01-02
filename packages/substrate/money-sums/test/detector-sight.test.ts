// Runs, in workerd and by itself, the case of who is shown a detector's result over payments that events tell apart.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/detector-sight.cases.ts", import.meta.url));
