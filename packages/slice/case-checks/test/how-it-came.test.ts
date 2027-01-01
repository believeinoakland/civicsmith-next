import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/how-it-came.cases.ts", import.meta.url));
