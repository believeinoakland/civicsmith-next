import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/handed-waits.cases.ts", import.meta.url));
