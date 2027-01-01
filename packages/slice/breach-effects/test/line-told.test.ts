import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/line-told.cases.ts", import.meta.url));
