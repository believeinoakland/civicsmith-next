import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/second-answer.cases.ts", import.meta.url));
