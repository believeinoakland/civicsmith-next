import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/workers.cases.ts", import.meta.url));
