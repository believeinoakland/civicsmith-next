import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/policies.cases.ts", import.meta.url));
