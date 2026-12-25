import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/brought.cases.ts", import.meta.url));
