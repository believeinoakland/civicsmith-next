import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/ended.cases.ts", import.meta.url));
