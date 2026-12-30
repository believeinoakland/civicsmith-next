import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/reach-amounts.cases.ts", import.meta.url));
