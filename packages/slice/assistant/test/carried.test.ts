import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/carried.cases.ts", import.meta.url));
