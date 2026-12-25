import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/calibrating.cases.ts", import.meta.url));
