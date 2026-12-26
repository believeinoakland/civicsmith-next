import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/standing.cases.ts", import.meta.url));
