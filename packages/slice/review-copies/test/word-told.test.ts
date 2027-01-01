import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/word-told.cases.ts", import.meta.url));
