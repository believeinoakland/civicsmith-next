import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/sources-told.cases.ts", import.meta.url));
