import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/proposals.cases.ts", import.meta.url));
