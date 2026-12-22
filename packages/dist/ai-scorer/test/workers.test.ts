import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/results.cases.ts", import.meta.url));
workersSuite(new URL("./workers/runs.cases.ts", import.meta.url));
workersSuite(new URL("./workers/worker.cases.ts", import.meta.url));
