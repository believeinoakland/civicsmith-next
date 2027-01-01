import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/called-outside.cases.ts", import.meta.url));
