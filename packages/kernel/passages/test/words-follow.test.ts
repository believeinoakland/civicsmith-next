import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/words-follow.cases.ts", import.meta.url));
