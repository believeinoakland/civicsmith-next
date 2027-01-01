import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/not-told.cases.ts", import.meta.url));
