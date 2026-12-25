import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/grade.cases.ts", import.meta.url));
