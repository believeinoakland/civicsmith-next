import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/made.cases.ts", import.meta.url));
