// Runs the Worker as it is deployed, its engine and an R2 bucket included, inside workerd.

import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/worker.cases.ts", import.meta.url), { data: [".traineddata", ".pdf", ".jpg"] });
