import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/word-alone.cases.ts", import.meta.url));
