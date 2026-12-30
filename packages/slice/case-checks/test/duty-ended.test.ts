import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/duty-ended.cases.ts", import.meta.url));
