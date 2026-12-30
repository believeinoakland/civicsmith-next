import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/adopted.cases.ts", import.meta.url));
