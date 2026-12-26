import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/after.cases.ts", import.meta.url));
