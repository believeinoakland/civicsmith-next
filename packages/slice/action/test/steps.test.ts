import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/steps.cases.ts", import.meta.url));
