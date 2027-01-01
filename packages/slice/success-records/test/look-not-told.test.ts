import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/look-not-told.cases.ts", import.meta.url));
