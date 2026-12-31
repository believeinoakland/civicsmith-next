import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/left-words.cases.ts", import.meta.url));
