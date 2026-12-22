// Runs the worker's cases inside workerd, the runtime it is deployed to.

import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/first-requests.cases.ts", import.meta.url));
workersSuite(new URL("./workers/worker.cases.ts", import.meta.url));
