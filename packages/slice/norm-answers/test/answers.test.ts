import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/answers.cases.ts", import.meta.url));
