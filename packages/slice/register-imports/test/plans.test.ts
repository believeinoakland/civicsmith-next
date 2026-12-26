import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/plans.cases.ts", import.meta.url));
