import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/hold.cases.ts", import.meta.url));
