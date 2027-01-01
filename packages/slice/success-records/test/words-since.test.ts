import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/words-since.cases.ts", import.meta.url));
