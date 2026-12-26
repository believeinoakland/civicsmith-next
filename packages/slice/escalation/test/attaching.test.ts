import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/attaching.cases.ts", import.meta.url));
