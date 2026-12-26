import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/forgetting.cases.ts", import.meta.url));
