import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/scenarios.cases.ts", import.meta.url));
