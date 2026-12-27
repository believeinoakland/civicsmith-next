import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/cures.cases.ts", import.meta.url));
