import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/evidence.cases.ts", import.meta.url));
