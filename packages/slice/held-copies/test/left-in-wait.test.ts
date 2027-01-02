import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/left-in-wait.cases.ts", import.meta.url));
