import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/reversals.cases.ts", import.meta.url));
