import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/beside.cases.ts", import.meta.url));
