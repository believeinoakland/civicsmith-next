import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/move-not-told.cases.ts", import.meta.url));
