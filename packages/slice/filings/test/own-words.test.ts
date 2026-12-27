import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/own-words.cases.ts", import.meta.url));
