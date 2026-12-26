import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/ops.cases.ts", import.meta.url));
