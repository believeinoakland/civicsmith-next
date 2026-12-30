import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/part-taken.cases.ts", import.meta.url));
