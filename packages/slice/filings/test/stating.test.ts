import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/stating.cases.ts", import.meta.url));
