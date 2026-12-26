import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/bearings.cases.ts", import.meta.url));
