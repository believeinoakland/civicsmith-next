import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/words-ahead.cases.ts", import.meta.url));
