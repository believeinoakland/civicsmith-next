import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/reading.cases.ts", import.meta.url));
