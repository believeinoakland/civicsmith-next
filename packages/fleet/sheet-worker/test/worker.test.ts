// Runs the worker's cases inside workerd.

import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/worker.cases.ts", import.meta.url));
