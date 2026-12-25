import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/openers.cases.ts", import.meta.url));
