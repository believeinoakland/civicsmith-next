import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/for-cases.cases.ts", import.meta.url));
