import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/end-before.cases.ts", import.meta.url));
