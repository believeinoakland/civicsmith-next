import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/interests.cases.ts", import.meta.url));
