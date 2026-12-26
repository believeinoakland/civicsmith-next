import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/follows.cases.ts", import.meta.url));
