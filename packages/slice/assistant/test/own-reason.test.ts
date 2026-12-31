import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/own-reason.cases.ts", import.meta.url));
