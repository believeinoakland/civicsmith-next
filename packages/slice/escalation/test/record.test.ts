import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/record.cases.ts", import.meta.url));
