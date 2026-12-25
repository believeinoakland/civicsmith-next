import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/brought.cases.ts", import.meta.url));
workersSuite(new URL("./workers/unpack.cases.ts", import.meta.url));
