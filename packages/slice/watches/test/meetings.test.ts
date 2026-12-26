import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/meetings.cases.ts", import.meta.url));
